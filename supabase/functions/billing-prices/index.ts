import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@17";
import { corsHeaders, json, MSG, stripeKey } from "../_shared/billingAccess.ts";
import { ALL_LOOKUP_KEYS, parseLookupKey } from "../_shared/billing.ts";
import { withCors } from "../_shared/cors.ts";

// I-04 · Preços ativos do plano Família, lidos do Stripe (os valores não estão
// no repositório). verify_jwt=true; cache curta em memória (5 min).

interface PriceOut {
  lookup_key: string;
  tier: number;
  interval: "mensal" | "anual";
  unit_amount: number;
  currency: string;
}

const TTL_MS = 5 * 60_000;
let cache: { at: number; prices: PriceOut[] } | null = null;

Deno.serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST" && req.method !== "GET") return json({ error: MSG.generic }, 405);

  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: MSG.session }, 401);

  const key = stripeKey();
  if (!key) return json({ configured: false, prices: [] }, 200);

  if (cache && Date.now() - cache.at < TTL_MS) return json({ configured: true, prices: cache.prices }, 200);

  try {
    const stripe = new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });
    const list = await stripe.prices.list({ lookup_keys: ALL_LOOKUP_KEYS, active: true, limit: 20 });
    const prices: PriceOut[] = [];
    for (const p of list.data) {
      const parsed = parseLookupKey(p.lookup_key);
      if (!parsed || typeof p.unit_amount !== "number") continue;
      prices.push({ lookup_key: p.lookup_key!, tier: parsed.tier, interval: parsed.interval, unit_amount: p.unit_amount, currency: p.currency });
    }
    cache = { at: Date.now(), prices };
    return json({ configured: true, prices }, 200);
  } catch (e) {
    console.error("billing-prices:", (e as { type?: string })?.type ?? "erro");
    return json({ configured: true, prices: [], error: MSG.generic }, 200);
  }
}));
