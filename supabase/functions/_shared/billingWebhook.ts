// I-04 · O que o webhook do Stripe faz com cada evento, já com a assinatura
// verificada. Sem rede nem Deno: a BD entra por uma interface (BillingStore),
// para testar com o vitest. Nunca apaga nada: cancelar só muda o estado.
import {
  actionFor, customerId, isPaidStatus, isUuid, PROGRAM_COUPON, subscriptionRow,
  type StripeSubscriptionLike, type SubscriptionRow,
} from "./billing.ts";
import type { InvoiceRequest, InvoiceResult } from "./invoicing.ts";

export interface StripeEventLike {
  id: string;
  type: string;
  created?: number;
  data: { object: Record<string, unknown> };
}

export interface BillingStore {
  /** Regista o evento. "processed": já tratado antes (ignorar); "retry": falhou antes. */
  recordEvent(eventId: string, type: string): Promise<"new" | "processed" | "retry">;
  markEvent(eventId: string, error: string | null): Promise<void>;
  familyExists(familyId: string): Promise<boolean>;
  familyForCustomer(customerId: string): Promise<string | null>;
  linkCustomer(familyId: string, customerId: string): Promise<void>;
  upsertSubscription(familyId: string, row: SubscriptionRow): Promise<void>;
  setSubscriptionStatus(subscriptionId: string, status: string): Promise<void>;
  /** Programa de arranque (I-51): cria a inscrição se ainda não existir. */
  enrollInProgram(familyId: string, subscriptionId: string): Promise<void>;
}

export type WebhookOutcome = "processed" | "duplicate" | "ignored" | "error";

const str = (v: unknown): string | null => (typeof v === "string" && v ? v : null);
const idOf = (v: unknown): string | null =>
  typeof v === "string" ? v : (v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string") ? (v as { id: string }).id : null;

async function familyFor(store: BillingStore, metadata: unknown, customer: unknown): Promise<string | null> {
  const fromMeta = (metadata && typeof metadata === "object") ? (metadata as Record<string, unknown>).family_id : null;
  if (isUuid(fromMeta) && (await store.familyExists(fromMeta))) return fromMeta;
  const cus = idOf(customer);
  return cus ? store.familyForCustomer(cus) : null;
}

/** Id da subscrição numa fatura (API antiga e nova do Stripe). */
function invoiceSubscription(inv: Record<string, unknown>): string | null {
  const direct = idOf(inv.subscription);
  if (direct) return direct;
  const parent = inv.parent as { subscription_details?: { subscription?: unknown } } | undefined;
  return idOf(parent?.subscription_details?.subscription);
}

export async function handleStripeEvent(
  event: StripeEventLike,
  store: BillingStore,
  issueInvoice: (req: InvoiceRequest) => Promise<InvoiceResult>,
): Promise<WebhookOutcome> {
  if (!event?.id || !event?.type || !event?.data?.object) return "error";
  const seen = await store.recordEvent(event.id, event.type);
  if (seen === "processed") return "duplicate";

  const action = actionFor(event.type);
  if (action === "ignore") {
    await store.markEvent(event.id, null);
    return "ignored";
  }

  const obj = event.data.object;
  try {
    switch (action) {
      case "link_customer": {
        const family = await familyFor(store, obj.metadata, null)
          ?? (isUuid(obj.client_reference_id) && (await store.familyExists(obj.client_reference_id)) ? obj.client_reference_id : null);
        const cus = idOf(obj.customer);
        if (!family || !cus) throw new Error("sessão sem família ou cliente");
        await store.linkCustomer(family, cus);
        break;
      }
      case "upsert_subscription":
      case "subscription_deleted": {
        const sub = obj as unknown as StripeSubscriptionLike;
        const family = await familyFor(store, sub.metadata, sub.customer);
        if (!family) throw new Error("subscrição sem família conhecida");
        const cus = customerId(sub.customer);
        if (cus) await store.linkCustomer(family, cus);
        const row = subscriptionRow(sub);
        // Cancelada: a família volta ao Comunidade. Só muda o estado, não apaga nada.
        if (action === "subscription_deleted") row.status = "canceled";
        await store.upsertSubscription(family, row);
        if (action === "upsert_subscription" && row.coupon === PROGRAM_COUPON && isPaidStatus(row.status)) {
          await store.enrollInProgram(family, row.stripe_subscription_id);
        }
        break;
      }
      case "invoice_paid": {
        const family = await familyFor(store, (obj as { metadata?: unknown }).metadata, obj.customer);
        if (family) {
          const paidAt = (obj.status_transitions as { paid_at?: number } | undefined)?.paid_at;
          // A fatura certificada nunca faz falhar o webhook: o pagamento já aconteceu.
          await issueInvoice({
            familyId: family,
            stripeInvoiceId: str(obj.id) ?? "",
            amountPaid: typeof obj.amount_paid === "number" ? obj.amount_paid : 0,
            currency: str(obj.currency) ?? "eur",
            customerEmail: str(obj.customer_email),
            taxId: null,
            paidAt: new Date((paidAt ?? event.created ?? Date.now() / 1000) * 1000).toISOString(),
          }).catch(() => ({ issued: false }));
        }
        break;
      }
      case "invoice_failed": {
        // Dá tempo: past_due continua a contar como Família até o Stripe desistir.
        const sub = invoiceSubscription(obj);
        if (sub) await store.setSubscriptionStatus(sub, "past_due");
        break;
      }
    }
    await store.markEvent(event.id, null);
    return "processed";
  } catch (e) {
    // Mensagem curta e sem dados pessoais; fica em billing_events.error para a equipa
    await store.markEvent(event.id, ((e as Error)?.message ?? "erro").slice(0, 200));
    return "error";
  }
}
