// I-04 · Regras de faturação partilhadas pelas edge functions (sem Deno, sem
// rede: testadas com o vitest em src/lib/__tests__/billing*.test.ts).

export type Interval = "mensal" | "anual";
export type Tier = 1 | 2 | 3;

/** Anos que não contam para o escalão. Igual a src/lib/billing/plans.ts. */
export const TIER_EXCLUDED_YEARS = ["5º ano", "6º ano"];

export function tierFor(schoolYears: string[]): Tier {
  const n = schoolYears.filter((y) => !TIER_EXCLUDED_YEARS.includes(y)).length;
  return Math.min(Math.max(n, 1), 3) as Tier;
}

export const lookupKey = (tier: Tier, interval: Interval) => `familia_${tier}_${interval}`;

export const ALL_LOOKUP_KEYS: string[] = ([1, 2, 3] as Tier[]).flatMap((t) =>
  (["mensal", "anual"] as Interval[]).map((i) => lookupKey(t, i)),
);

export function parseLookupKey(key: string | null | undefined): { tier: Tier; interval: Interval } | null {
  const m = /^familia_([1-3])_(mensal|anual)$/.exec(key ?? "");
  if (!m) return null;
  return { tier: Number(m[1]) as Tier, interval: m[2] as Interval };
}

export const isInterval = (v: unknown): v is Interval => v === "mensal" || v === "anual";

// ─── Programa de arranque ────────────────────────────────────────────────────
export const PROGRAM_COUPON = "ARRANQUE50";
export const PROGRAM_SLOTS = 20;

/** O cupão do programa entra só no mensal, com inscrição ativa e vaga. */
export function programCouponApplies(input: {
  interval: Interval;
  enrolled: boolean;
  usedSlots: number;
  alreadyHasCoupon?: boolean;
}): boolean {
  if (input.interval !== "mensal") return false;
  if (!input.enrolled) return false;
  // quem já tem o cupão (ex.: volta a subscrever) não ocupa outra vaga
  if (input.alreadyHasCoupon) return true;
  return input.usedSlots < PROGRAM_SLOTS;
}

// ─── Estados da subscrição ───────────────────────────────────────────────────
export const PAID_STATUSES = ["active", "trialing", "past_due"] as const;
export const KNOWN_STATUSES = ["incomplete", "incomplete_expired", "trialing", "active", "past_due", "canceled", "unpaid", "paused"];

export const isPaidStatus = (s: string | null | undefined) =>
  !!s && (PAID_STATUSES as readonly string[]).includes(s);

// ─── Eventos do Stripe → linhas da BD ────────────────────────────────────────
// Tipos mínimos (só os campos que usamos), para não depender do SDK aqui.

export interface StripeSubscriptionLike {
  id: string;
  customer: string | { id: string };
  status: string;
  cancel_at_period_end?: boolean;
  current_period_end?: number | null;
  metadata?: Record<string, string> | null;
  discount?: { coupon?: { id?: string } | null } | null;
  discounts?: Array<string | { coupon?: { id?: string } | null }> | null;
  items?: {
    data?: Array<{
      current_period_end?: number | null;
      price?: { lookup_key?: string | null; recurring?: { interval?: string | null } | null } | null;
    }>;
  } | null;
}

export interface SubscriptionRow {
  stripe_subscription_id: string;
  status: string;
  price_lookup_key: string | null;
  tier: number | null;
  interval: "month" | "year" | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  coupon: string | null;
}

export const customerId = (c: string | { id: string } | null | undefined) =>
  typeof c === "string" ? c : c?.id ?? null;

function couponOf(sub: StripeSubscriptionLike): string | null {
  if (sub.discount?.coupon?.id) return sub.discount.coupon.id;
  for (const d of sub.discounts ?? []) {
    if (typeof d === "object" && d?.coupon?.id) return d.coupon.id;
  }
  return null;
}

export function subscriptionRow(sub: StripeSubscriptionLike): SubscriptionRow {
  const item = sub.items?.data?.[0];
  const key = item?.price?.lookup_key ?? null;
  const parsed = parseLookupKey(key);
  const rawInterval = item?.price?.recurring?.interval;
  const periodEnd = item?.current_period_end ?? sub.current_period_end ?? null;
  return {
    stripe_subscription_id: sub.id,
    status: KNOWN_STATUSES.includes(sub.status) ? sub.status : "incomplete",
    price_lookup_key: parsed ? key : null,
    tier: parsed?.tier ?? null,
    interval: rawInterval === "month" || rawInterval === "year" ? rawInterval : null,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    cancel_at_period_end: !!sub.cancel_at_period_end,
    coupon: couponOf(sub),
  };
}

/** O que fazer com cada tipo de evento (tudo o resto: registar e ignorar). */
export type EventAction =
  | "link_customer"
  | "upsert_subscription"
  | "subscription_deleted"
  | "invoice_paid"
  | "invoice_failed"
  | "ignore";

export function actionFor(type: string): EventAction {
  switch (type) {
    case "checkout.session.completed": return "link_customer";
    case "customer.subscription.created":
    case "customer.subscription.updated": return "upsert_subscription";
    case "customer.subscription.deleted": return "subscription_deleted";
    case "invoice.paid": return "invoice_paid";
    case "invoice.payment_failed": return "invoice_failed";
    default: return "ignore";
  }
}

export const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
