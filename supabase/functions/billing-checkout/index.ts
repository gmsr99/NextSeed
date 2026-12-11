import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@17";
import { callerFromJwt, corsHeaders, json, mayUseBilling, MSG, siteUrl, stripeKey } from "../_shared/billingAccess.ts";
import { isInterval, lookupKey, PROGRAM_COUPON, programCouponApplies, tierFor } from "../_shared/billing.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";
import { withCors } from "../_shared/cors.ts";

// I-04 · Abre o Stripe Checkout para o plano Família.
// verify_jwt=true. A família e o utilizador vêm do JWT; só o responsável da
// conta; o escalão calcula-se aqui a partir das crianças (sem 5.º e 6.º ano);
// o preço escolhe-se por lookup_key; o cupão ARRANQUE50 entra só no mensal,
// com inscrição ativa no programa (I-51) e vaga. Devolve só a URL.

const limiter = createRateLimiter(10, 60_000);

Deno.serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: MSG.generic }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });

  const caller = await callerFromJwt(admin, userClient).catch(() => null);
  if (!caller) return json({ error: MSG.session }, 401);
  if (!limiter.take(caller.userId)) return json({ error: MSG.busy }, 429);
  if (!mayUseBilling(caller)) return json({ error: caller.isOwner ? MSG.unavailable : MSG.forbidden }, 403);

  let body: { interval?: unknown } = {};
  try { body = await req.json(); } catch { /* corpo vazio: mensal */ }
  const interval = body.interval ?? "mensal";
  if (!isInterval(interval)) return json({ error: MSG.generic }, 400);

  const key = stripeKey();
  if (!key) return json({ error: MSG.unavailable }, 503);
  const stripe = new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });

  try {
    // Escalão: só o ano de cada criança, nunca o nome
    const { data: kids } = await admin.from("children").select("school_year").eq("family_id", caller.familyId);
    const tier = tierFor((kids ?? []).map((k: { school_year: string }) => k.school_year));

    const prices = await stripe.prices.list({ lookup_keys: [lookupKey(tier, interval)], active: true, limit: 1 });
    const price = prices.data[0];
    if (!price) return json({ error: MSG.unavailable }, 503);

    // Cliente Stripe da família (um só)
    const { data: existing } = await admin.from("billing_customers").select("stripe_customer_id").eq("family_id", caller.familyId).maybeSingle();
    let customer = existing?.stripe_customer_id as string | undefined;
    if (!customer) {
      const created = await stripe.customers.create({
        email: caller.email ?? undefined,
        metadata: { family_id: caller.familyId },
      }, { idempotencyKey: `nexseed-customer-${caller.familyId}` });
      customer = created.id;
      await admin.from("billing_customers").upsert({ family_id: caller.familyId, stripe_customer_id: customer }, { onConflict: "family_id" });
    }

    // Programa de arranque (I-51). Sem a migração 051, não há cupão.
    let discounts: { coupon: string }[] | undefined;
    if (interval === "mensal") {
      const { data: enr, error: enrErr } = await admin.from("program_enrollments")
        .select("status").eq("family_id", caller.familyId).eq("status", "ativo").maybeSingle();
      if (!enrErr && enr) {
        const { count } = await admin.from("subscriptions").select("id", { count: "exact", head: true })
          .eq("coupon", PROGRAM_COUPON).in("status", ["active", "trialing", "past_due"]);
        const { count: mine } = await admin.from("subscriptions").select("id", { count: "exact", head: true })
          .eq("family_id", caller.familyId).eq("coupon", PROGRAM_COUPON);
        if (programCouponApplies({ interval, enrolled: true, usedSlots: count ?? 0, alreadyHasCoupon: (mine ?? 0) > 0 })) {
          discounts = [{ coupon: PROGRAM_COUPON }];
        }
      }
    }

    const site = siteUrl();
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer,
      client_reference_id: caller.familyId,
      line_items: [{ price: price.id, quantity: 1 }],
      discounts,
      allow_promotion_codes: discounts ? undefined : false,
      subscription_data: { metadata: { family_id: caller.familyId } },
      metadata: { family_id: caller.familyId },
      locale: "pt",
      success_url: `${site}/settings?pagamento=ok`,
      cancel_url: `${site}/planos?pagamento=cancelado`,
    });
    if (!session.url) return json({ error: MSG.generic }, 502);
    return json({ url: session.url }, 200);
  } catch (e) {
    console.error("billing-checkout:", (e as { type?: string })?.type ?? "erro");
    return json({ error: MSG.generic }, 502);
  }
}));
