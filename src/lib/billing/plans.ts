// I-04 · Matriz de funcionalidades por plano. FONTE ÚNICA no cliente.
//
// ⚠️ MATRIZ PROVISÓRIA (noite 1, 8 dez 2026). A final chega na noite 3 e muda
// só este ficheiro e a lista app_config.free_features no servidor (ver
// docs/STRIPE_LIGAR.md). O teste billingPlans.test.ts compara as duas listas.
//
// Enquanto app_config.billing_enabled = false, nada disto esconde nada:
// useEntitlements() deixa tudo aberto.

export type PlanId = "comunidade" | "familia";

export const FEATURES = [
  "plano_semanal",
  "plano_experiencia",
  "rumo_do_ano",
  "diario",
  "diario_fotos",
  "portefolio",
  "relatorios",
  "financinhas",
  "agenda_familia",
  "agenda_comunidade",
  "agenda_sync_google",
  "forum",
  "para_ti",
  "exportar_dados",
] as const;

export type Feature = (typeof FEATURES)[number];

/** Em que plano entra cada funcionalidade. "comunidade" = grátis. */
export const FEATURE_PLAN: Record<Feature, PlanId> = {
  forum: "comunidade",
  agenda_comunidade: "comunidade",
  agenda_familia: "comunidade",
  para_ti: "comunidade",
  diario: "comunidade",
  exportar_dados: "comunidade",
  plano_experiencia: "comunidade",
  plano_semanal: "familia",
  rumo_do_ano: "familia",
  portefolio: "familia",
  relatorios: "familia",
  financinhas: "familia",
  agenda_sync_google: "familia",
  diario_fotos: "familia",
};

/** Limites do plano Comunidade (configuráveis aqui). */
export const COMMUNITY_LIMITS = {
  /** Planos de experiência no plano Comunidade */
  plano_experiencia: 1,
  /** Fotos no Diário por mês, acima das quais passa a ser do Família */
  diario_fotos_por_mes: 10,
} as const;

/** Nunca atrás de pagamento, aconteça o que acontecer à matriz (decisão de negócio). */
export const ALWAYS_FREE: readonly Feature[] = ["forum", "agenda_comunidade", "exportar_dados"];

export const FEATURE_LABEL: Record<Feature, string> = {
  plano_semanal: "Plano semanal",
  plano_experiencia: "Um plano semanal para experimentar",
  rumo_do_ano: "Rumo do ano",
  diario: "Diário",
  diario_fotos: "Fotos no Diário",
  portefolio: "Portefólio",
  relatorios: "Relatórios para a escola",
  financinhas: "Financinhas",
  agenda_familia: "Agenda da família",
  agenda_comunidade: "Agenda da comunidade",
  agenda_sync_google: "Agenda na Google Calendar",
  forum: "Fórum",
  para_ti: "Para ti",
  exportar_dados: "Exportar os vossos dados",
};

export const PLAN_LABEL: Record<PlanId, string> = {
  comunidade: "Comunidade",
  familia: "Família",
};

export function featuresOf(plan: PlanId): Feature[] {
  if (plan === "familia") return [...FEATURES];
  return FEATURES.filter((f) => FEATURE_PLAN[f] === "comunidade");
}

/** Só o que o Família acrescenta ao Comunidade (para a página /planos). */
export function familiaExtras(): Feature[] {
  return FEATURES.filter((f) => FEATURE_PLAN[f] === "familia");
}

export function planHas(plan: PlanId, feature: Feature): boolean {
  return plan === "familia" || FEATURE_PLAN[feature] === "comunidade";
}

/** Lista grátis para o servidor (app_config.free_features). */
export const FREE_FEATURES: Feature[] = featuresOf("comunidade");

// ─── Escalões e preços ───────────────────────────────────────────────────────
// A mesma regra vive em supabase/functions/_shared/billing.ts (o servidor é que
// decide no Checkout); o teste garante que as duas dão o mesmo.

export type Interval = "mensal" | "anual";
export type Tier = 1 | 2 | 3;

/** Anos que não contam para o escalão (decisão de negócio). */
export const TIER_EXCLUDED_YEARS = ["5º ano", "6º ano"];

export function tierFor(schoolYears: string[]): Tier {
  const n = schoolYears.filter((y) => !TIER_EXCLUDED_YEARS.includes(y)).length;
  return Math.min(Math.max(n, 1), 3) as Tier;
}

export const lookupKey = (tier: Tier, interval: Interval) => `familia_${tier}_${interval}`;

export const TIER_LABEL: Record<Tier, string> = {
  1: "1 criança",
  2: "2 crianças",
  3: "3 ou mais crianças",
};
