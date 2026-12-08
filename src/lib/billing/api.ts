// I-04 · Chamadas às edge functions de pagamento. Sem biblioteca do Stripe no
// browser: o Checkout e o Portal são páginas do Stripe para onde se redireciona.
import { supabase } from "@/lib/supabase";
import type { Interval, Tier } from "@/lib/billing/plans";

export interface Price {
  lookup_key: string;
  tier: Tier;
  interval: Interval;
  /** Em cêntimos */
  unit_amount: number;
  currency: string;
}

const GENERIC = "Não foi possível abrir o pagamento agora. Tenta daqui a pouco.";

/** A mensagem do servidor (já genérica e em português), ou uma nossa. */
async function messageOf(error: unknown, data: unknown): Promise<string> {
  const fromData = (data as { error?: unknown } | null)?.error;
  if (typeof fromData === "string") return fromData;
  const ctx = (error as { context?: Response } | null)?.context;
  if (ctx && typeof ctx.json === "function") {
    try {
      const body = await ctx.clone().json();
      if (typeof body?.error === "string") return body.error;
    } catch { /* corpo sem JSON */ }
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "Sem ligação à internet. Tenta quando voltar a rede.";
  return GENERIC;
}

async function urlFrom(fn: string, body?: Record<string, unknown>): Promise<{ url: string } | { error: string }> {
  const { data, error } = await supabase.functions.invoke(fn, { body: body ?? {} });
  const url = (data as { url?: unknown } | null)?.url;
  if (!error && typeof url === "string" && url.startsWith("https://")) return { url };
  return { error: await messageOf(error, data) };
}

export const openCheckout = (interval: Interval) => urlFrom("billing-checkout", { interval });
export const openPortal = () => urlFrom("billing-portal");

export async function fetchPrices(): Promise<{ configured: boolean; prices: Price[] }> {
  const { data, error } = await supabase.functions.invoke("billing-prices", { body: {} });
  if (error || !data) return { configured: false, prices: [] };
  const d = data as { configured?: boolean; prices?: Price[] };
  return { configured: !!d.configured, prices: Array.isArray(d.prices) ? d.prices : [] };
}

export function formatPrice(cents: number, currency = "eur"): string {
  return new Intl.NumberFormat("pt-PT", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

export function priceFor(prices: Price[], tier: Tier, interval: Interval): Price | null {
  return prices.find((p) => p.tier === tier && p.interval === interval) ?? null;
}
