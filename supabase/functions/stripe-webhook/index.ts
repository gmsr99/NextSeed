import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { verifyStripeSignature } from "../_shared/stripeSignature.ts";
import { handleStripeEvent, type BillingStore, type StripeEventLike } from "../_shared/billingWebhook.ts";
import { issueInvoice } from "../_shared/invoicing.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";

// I-04 · Webhook do Stripe.
//
// ⚠️ EXCEÇÃO CONSCIENTE ao verify_jwt (CLAUDE.md › Convenções › Edge functions):
// publica-se com --no-verify-jwt porque o Stripe não envia login. A proteção é
// a assinatura Stripe-Signature (STRIPE_WEBHOOK_SECRET), verificada antes de
// tudo, sobre o corpo cru. O resto recebe 400 com corpo genérico.
// Idempotente por stripe_event_id. Só escreve nas tabelas de faturação; nunca
// apaga dados da família (cancelar → Comunidade).

const GENERIC_400 = () => new Response("bad request", { status: 400, headers: { "Content-Type": "text/plain" } });
const OK = () => new Response(JSON.stringify({ received: true }), { status: 200, headers: { "Content-Type": "application/json" } });
const MAX_BODY = 256 * 1024;
const limiter = createRateLimiter(300, 60_000);

function store(): BillingStore {
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  return {
    async recordEvent(eventId, type) {
      const { error } = await admin.from("billing_events").insert({ stripe_event_id: eventId, type });
      if (!error) return "new";
      if (error.code !== "23505") throw new Error("registo do evento");
      const { data } = await admin.from("billing_events").select("processed_at, error").eq("stripe_event_id", eventId).maybeSingle();
      return data?.processed_at && !data?.error ? "processed" : "retry";
    },
    async markEvent(eventId, error) {
      await admin.from("billing_events")
        .update({ processed_at: new Date().toISOString(), error })
        .eq("stripe_event_id", eventId);
    },
    async familyExists(familyId) {
      const { data } = await admin.from("families").select("id").eq("id", familyId).maybeSingle();
      return !!data;
    },
    async familyForCustomer(cus) {
      const { data } = await admin.from("billing_customers").select("family_id").eq("stripe_customer_id", cus).maybeSingle();
      return data?.family_id ?? null;
    },
    async linkCustomer(familyId, cus) {
      const { error } = await admin.from("billing_customers")
        .upsert({ family_id: familyId, stripe_customer_id: cus }, { onConflict: "family_id" });
      if (error) throw new Error("ligar cliente");
    },
    async upsertSubscription(familyId, row) {
      const { error } = await admin.from("subscriptions")
        .upsert({ ...row, family_id: familyId, updated_at: new Date().toISOString() }, { onConflict: "stripe_subscription_id" });
      if (error) throw new Error("guardar subscrição");
    },
    async setSubscriptionStatus(subId, status) {
      await admin.from("subscriptions")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("stripe_subscription_id", subId)
        .eq("status", "active");
    },
    async enrollInProgram(familyId, subId) {
      // I-51: a inscrição nasce aqui quando a subscrição traz o cupão do programa.
      // Antes da migração 051 a tabela não existe: ignora-se sem falhar.
      const { data } = await admin.from("program_enrollments").select("id").eq("family_id", familyId).maybeSingle();
      if (data) {
        await admin.from("program_enrollments").update({ stripe_subscription_id: subId }).eq("id", data.id).is("stripe_subscription_id", null);
        return;
      }
      await admin.from("program_enrollments").insert({ family_id: familyId, stripe_subscription_id: subId, status: "ativo" });
    },
  };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return GENERIC_400();
  if (!limiter.take(req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "stripe")) {
    return new Response("too many requests", { status: 429 });
  }
  const length = Number(req.headers.get("content-length") ?? "0");
  if (length > MAX_BODY) return GENERIC_400();

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return GENERIC_400();
  }
  if (raw.length > MAX_BODY) return GENERIC_400();

  // 1. Assinatura, antes de tudo
  const ok = await verifyStripeSignature(raw, req.headers.get("stripe-signature"), Deno.env.get("STRIPE_WEBHOOK_SECRET"));
  if (!ok) return GENERIC_400();

  // 2. Só depois se lê o JSON
  let event: StripeEventLike;
  try {
    event = JSON.parse(raw);
  } catch {
    return GENERIC_400();
  }
  if (typeof event?.id !== "string" || typeof event?.type !== "string" || !event?.data?.object) return GENERIC_400();

  const outcome = await handleStripeEvent(event, store(), issueInvoice).catch(() => "error" as const);
  // Só o tipo e o resultado vão para os logs: nada de emails, ids de família ou valores
  console.log(`stripe-webhook ${event.type ?? "?"} → ${outcome}`);
  // Erro: 500 para o Stripe voltar a tentar; o detalhe fica em billing_events.error
  if (outcome === "error") return new Response("error", { status: 500 });
  return OK();
});
