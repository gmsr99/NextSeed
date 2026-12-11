import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@17";
import { callerFromJwt, corsHeaders, json, mayUseBilling, MSG, siteUrl, stripeKey } from "../_shared/billingAccess.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";
import { withCors } from "../_shared/cors.ts";

// I-04 · Devolve a URL do Customer Portal do Stripe da família (mudar cartão,
// ver recibos, cancelar). verify_jwt=true; só o responsável da conta.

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

  const key = stripeKey();
  if (!key) return json({ error: MSG.unavailable }, 503);

  const { data: cus } = await admin.from("billing_customers").select("stripe_customer_id").eq("family_id", caller.familyId).maybeSingle();
  if (!cus?.stripe_customer_id) return json({ error: "Ainda não há pagamentos nesta conta." }, 404);

  try {
    const stripe = new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });
    const session = await stripe.billingPortal.sessions.create({
      customer: cus.stripe_customer_id,
      return_url: `${siteUrl()}/settings`,
      locale: "pt",
    });
    return json({ url: session.url }, 200);
  } catch (e) {
    console.error("billing-portal:", (e as { type?: string })?.type ?? "erro");
    return json({ error: MSG.generic }, 502);
  }
}));
