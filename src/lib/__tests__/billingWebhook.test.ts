import { describe, expect, it, vi } from "vitest";
import { signStripePayload, verifyStripeSignature } from "../../../supabase/functions/_shared/stripeSignature";
import { handleStripeEvent, type BillingStore, type StripeEventLike } from "../../../supabase/functions/_shared/billingWebhook";
import { actionFor, subscriptionRow } from "../../../supabase/functions/_shared/billing";
import { issueInvoice } from "../../../supabase/functions/_shared/invoicing";
import { createRateLimiter } from "../../../supabase/functions/_shared/rateLimit";

const SECRET = "whsec_teste_local_sem_valor";
const NOW = 1_765_000_000;
const FAM = "11111111-1111-4111-8111-111111111111";

/** BD em memória com o mesmo comportamento que o webhook espera. */
function memoryStore() {
  const events = new Map<string, { type: string; processed: boolean; error: string | null }>();
  const customers = new Map<string, string>(); // family → cus
  const subs = new Map<string, Record<string, unknown>>();
  const enrollments: string[] = [];
  const families = new Set([FAM]);
  const store: BillingStore = {
    async recordEvent(id, type) {
      const cur = events.get(id);
      if (!cur) { events.set(id, { type, processed: false, error: null }); return "new"; }
      return cur.processed && !cur.error ? "processed" : "retry";
    },
    async markEvent(id, error) { const e = events.get(id)!; e.processed = true; e.error = error; },
    async familyExists(id) { return families.has(id); },
    async familyForCustomer(cus) { for (const [f, c] of customers) if (c === cus) return f; return null; },
    async linkCustomer(f, cus) { customers.set(f, cus); },
    async upsertSubscription(f, row) { subs.set(row.stripe_subscription_id, { ...row, family_id: f }); },
    async setSubscriptionStatus(id, status) { const s = subs.get(id); if (s && s.status === "active") s.status = status; },
    async enrollInProgram(f) { if (!enrollments.includes(f)) enrollments.push(f); },
  };
  return { store, events, customers, subs, enrollments };
}

const subscription = (over: Record<string, unknown> = {}) => ({
  id: "sub_123",
  customer: "cus_123",
  status: "active",
  cancel_at_period_end: false,
  metadata: { family_id: FAM },
  items: { data: [{ current_period_end: NOW + 30 * 86400, price: { lookup_key: "familia_2_mensal", recurring: { interval: "month" } } }] },
  ...over,
});
const event = (type: string, object: Record<string, unknown>, id = `evt_${type}`): StripeEventLike => ({ id, type, created: NOW, data: { object } });

describe("assinatura Stripe-Signature", () => {
  it("aceita uma assinatura certa dentro de 5 minutos", async () => {
    const body = JSON.stringify(event("customer.subscription.created", subscription()));
    const header = await signStripePayload(body, SECRET, NOW);
    expect(await verifyStripeSignature(body, header, SECRET, NOW + 60)).toBe(true);
  });
  it("recusa segredo errado, corpo mexido, cabeçalho vazio ou mal formado", async () => {
    const body = '{"id":"evt_1"}';
    const header = await signStripePayload(body, SECRET, NOW);
    expect(await verifyStripeSignature(body, header, "whsec_outro", NOW)).toBe(false);
    expect(await verifyStripeSignature(body + " ", header, SECRET, NOW)).toBe(false);
    expect(await verifyStripeSignature(body, "", SECRET, NOW)).toBe(false);
    expect(await verifyStripeSignature(body, null, SECRET, NOW)).toBe(false);
    expect(await verifyStripeSignature(body, "t=abc,v1=xyz", SECRET, NOW)).toBe(false);
    expect(await verifyStripeSignature(body, header, "", NOW)).toBe(false);
  });
  it("recusa assinaturas antigas (repetição)", async () => {
    const body = '{"id":"evt_1"}';
    const header = await signStripePayload(body, SECRET, NOW);
    expect(await verifyStripeSignature(body, header, SECRET, NOW + 301)).toBe(false);
  });
  it("aceita quando uma de várias v1 está certa (rotação do segredo)", async () => {
    const body = '{"id":"evt_1"}';
    const good = (await signStripePayload(body, SECRET, NOW)).split("v1=")[1];
    const header = `t=${NOW},v1=${"0".repeat(64)},v1=${good}`;
    expect(await verifyStripeSignature(body, header, SECRET, NOW)).toBe(true);
  });
});

describe("eventos do Stripe → BD", () => {
  it("mapeia os seis tipos tratados e ignora os outros", () => {
    expect(actionFor("checkout.session.completed")).toBe("link_customer");
    expect(actionFor("customer.subscription.created")).toBe("upsert_subscription");
    expect(actionFor("customer.subscription.updated")).toBe("upsert_subscription");
    expect(actionFor("customer.subscription.deleted")).toBe("subscription_deleted");
    expect(actionFor("invoice.paid")).toBe("invoice_paid");
    expect(actionFor("invoice.payment_failed")).toBe("invoice_failed");
    expect(actionFor("charge.refunded")).toBe("ignore");
  });
  it("lê escalão, intervalo, fim do período e cupão da subscrição", () => {
    const row = subscriptionRow(subscription({ discounts: [{ coupon: { id: "ARRANQUE50" } }] }));
    expect(row).toMatchObject({ stripe_subscription_id: "sub_123", status: "active", price_lookup_key: "familia_2_mensal", tier: 2, interval: "month", coupon: "ARRANQUE50" });
    expect(row.current_period_end).toBe(new Date((NOW + 30 * 86400) * 1000).toISOString());
  });
  it("estado desconhecido não passa como pago; chave estranha fica sem escalão", () => {
    const row = subscriptionRow(subscription({ status: "inventado", items: { data: [{ price: { lookup_key: "outro" } }] } }));
    expect(row.status).toBe("incomplete");
    expect(row.tier).toBeNull();
    expect(row.price_lookup_key).toBeNull();
  });
});

describe("webhook: idempotência e cancelamento", () => {
  it("checkout liga a família ao cliente; subscrição criada fica ativa", async () => {
    const m = memoryStore();
    expect(await handleStripeEvent(event("checkout.session.completed", { client_reference_id: FAM, customer: "cus_123", metadata: { family_id: FAM } }), m.store, issueInvoice)).toBe("processed");
    expect(m.customers.get(FAM)).toBe("cus_123");
    expect(await handleStripeEvent(event("customer.subscription.created", subscription()), m.store, issueInvoice)).toBe("processed");
    expect(m.subs.get("sub_123")).toMatchObject({ family_id: FAM, status: "active", tier: 2 });
  });
  it("evento repetido é ignorado (não volta a escrever)", async () => {
    const m = memoryStore();
    const e = event("customer.subscription.created", subscription());
    await handleStripeEvent(e, m.store, issueInvoice);
    const spy = vi.spyOn(m.store, "upsertSubscription");
    expect(await handleStripeEvent(e, m.store, issueInvoice)).toBe("duplicate");
    expect(spy).not.toHaveBeenCalled();
  });
  it("evento que falhou antes volta a ser tratado", async () => {
    const m = memoryStore();
    const orphan = event("customer.subscription.created", subscription({ metadata: {}, customer: "cus_desconhecido" }), "evt_orfao");
    expect(await handleStripeEvent(orphan, m.store, issueInvoice)).toBe("error");
    expect(m.events.get("evt_orfao")?.error).toMatch(/sem família/);
    m.customers.set(FAM, "cus_desconhecido");
    expect(await handleStripeEvent(orphan, m.store, issueInvoice)).toBe("processed");
  });
  it("cancelamento: volta ao Comunidade (canceled) sem apagar nada", async () => {
    const m = memoryStore();
    await handleStripeEvent(event("customer.subscription.created", subscription()), m.store, issueInvoice);
    expect(await handleStripeEvent(event("customer.subscription.deleted", subscription({ status: "canceled" })), m.store, issueInvoice)).toBe("processed");
    const row = m.subs.get("sub_123")!;
    expect(row.status).toBe("canceled");
    expect(m.subs.size).toBe(1); // a linha continua lá
    expect(m.customers.get(FAM)).toBe("cus_123");
  });
  it("pagamento falhado: past_due (continua com tudo)", async () => {
    const m = memoryStore();
    await handleStripeEvent(event("customer.subscription.created", subscription()), m.store, issueInvoice);
    await handleStripeEvent(event("invoice.payment_failed", { id: "in_1", customer: "cus_123", subscription: "sub_123" }), m.store, issueInvoice);
    expect(m.subs.get("sub_123")!.status).toBe("past_due");
    // API nova: a subscrição vem em parent.subscription_details
    m.subs.get("sub_123")!.status = "active";
    await handleStripeEvent(event("invoice.payment_failed", { id: "in_2", customer: "cus_123", parent: { subscription_details: { subscription: "sub_123" } } }, "evt_f2"), m.store, issueInvoice);
    expect(m.subs.get("sub_123")!.status).toBe("past_due");
  });
  it("fatura paga chama issueInvoice (hoje não faz nada) e não falha", async () => {
    const m = memoryStore();
    m.customers.set(FAM, "cus_123");
    const inv = vi.fn(issueInvoice);
    expect(await handleStripeEvent(event("invoice.paid", { id: "in_1", customer: "cus_123", amount_paid: 100, currency: "eur" }), m.store, inv)).toBe("processed");
    expect(inv).toHaveBeenCalledOnce();
    expect(await issueInvoice({ familyId: FAM, stripeInvoiceId: "in_1", amountPaid: 1, currency: "eur", customerEmail: null, taxId: null, paidAt: "" })).toMatchObject({ issued: false });
  });
  it("cupão do programa numa subscrição paga cria a inscrição (I-51)", async () => {
    const m = memoryStore();
    await handleStripeEvent(event("customer.subscription.created", subscription({ discounts: [{ coupon: { id: "ARRANQUE50" } }] })), m.store, issueInvoice);
    expect(m.enrollments).toEqual([FAM]);
    const m2 = memoryStore();
    await handleStripeEvent(event("customer.subscription.created", subscription({ status: "incomplete", discount: { coupon: { id: "ARRANQUE50" } } })), m2.store, issueInvoice);
    expect(m2.enrollments).toEqual([]);
  });
  it("family_id inventado nos metadados não chega à BD", async () => {
    const m = memoryStore();
    const e = event("customer.subscription.created", subscription({ metadata: { family_id: "22222222-2222-4222-8222-222222222222" }, customer: "cus_x" }));
    expect(await handleStripeEvent(e, m.store, issueInvoice)).toBe("error");
    expect(m.subs.size).toBe(0);
  });
  it("tipos não tratados ficam registados e ignorados", async () => {
    const m = memoryStore();
    expect(await handleStripeEvent(event("charge.refunded", { id: "ch_1" }), m.store, issueInvoice)).toBe("ignored");
    expect(m.events.get("evt_charge.refunded")?.processed).toBe(true);
  });
});

describe("limite de pedidos", () => {
  it("deixa passar até ao limite e volta a abrir na janela seguinte", () => {
    const rl = createRateLimiter(2, 1000);
    expect(rl.take("a", 0)).toBe(true);
    expect(rl.take("a", 10)).toBe(true);
    expect(rl.take("a", 20)).toBe(false);
    expect(rl.take("b", 20)).toBe(true);
    expect(rl.take("a", 1000)).toBe(true);
  });
});
