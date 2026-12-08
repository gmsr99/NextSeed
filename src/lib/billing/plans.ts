// I-04 · Matriz de funcionalidades por plano. FONTE ÚNICA no cliente.
//
// MATRIZ FINAL (decisão do Elton, 8 dez 2026; noite 3). Substitui a provisória.
// Muda só este ficheiro e a lista app_config.free_features no servidor
// (migração 055); o teste billingPlans.test.ts compara as duas listas.
//
// Comunidade (grátis, para sempre): Fórum; Agenda (Perto de nós e Minha
// família); Para ti; Diário (com até 30 fotos por mês); exportar todos os
// dados; Financinhas: a 1.ª sessão do Trilho; Rumo do ano em pré-visualização
// (o ano com o currículo oficial, sem manuais nem marcações).
// Família (pago): plano semanal; Rumo do ano completo; portefólio; relatórios;
// Financinhas completa; agenda na Google Calendar; fotos acima de 30 por mês.
// Semana de experiência (plano_experiencia): 7 dias com o Família completo,
// sem cartão, para uma semana de plano (I-58).
//
// Enquanto app_config.billing_enabled = false, nada disto esconde nada:
// useEntitlements() deixa tudo aberto.

export type PlanId = "comunidade" | "familia";

export const FEATURES = [
  "plano_semanal",
  "plano_experiencia",
  "rumo_do_ano",
  "rumo_previsualizacao",
  "diario",
  "diario_fotos",
  "portefolio",
  "relatorios",
  "financinhas",
  "financinhas_trilho_1",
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
  rumo_previsualizacao: "comunidade",
  financinhas_trilho_1: "comunidade",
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
  /** Fotos carregadas no Diário por mês (contam as que a pessoa carrega, não as
   *  cópias guardadas para cada criança quando a atividade é de várias) */
  diario_fotos_por_mes: 30,
  /** Sessões do Trilho de Iniciação da Financinhas no Comunidade */
  financinhas_sessoes_trilho: 1,
} as const;

/** Semana de experiência (I-58): 7 dias de Família completo, sem cartão. */
export const TRIAL = {
  dias: 7,
  /** Teto técnico de gerações do plano na semana de experiência (só contra abuso) */
  maxGeracoes: 20,
} as const;

/** Nunca atrás de pagamento, aconteça o que acontecer à matriz (decisão de negócio). */
export const ALWAYS_FREE: readonly Feature[] = ["forum", "agenda_comunidade", "agenda_familia", "para_ti", "diario", "exportar_dados"];

export const FEATURE_LABEL: Record<Feature, string> = {
  plano_semanal: "Plano semanal",
  plano_experiencia: "Semana de experiência: 7 dias com tudo, sem cartão",
  rumo_previsualizacao: "Rumo do ano em pré-visualização (currículo oficial)",
  financinhas_trilho_1: "Financinhas: a 1.ª sessão do Trilho",
  rumo_do_ano: "Rumo do ano completo (manuais e marcações)",
  diario: "Diário, com até 30 fotos por mês",
  diario_fotos: "Fotos no Diário acima de 30 por mês",
  portefolio: "Portefólio",
  relatorios: "Relatórios para a escola",
  financinhas: "Financinhas completa",
  agenda_familia: "Agenda: Minha família",
  agenda_comunidade: "Agenda: Perto de nós",
  agenda_sync_google: "Agenda na Google Calendar",
  forum: "Fórum",
  para_ti: "Para ti",
  exportar_dados: "Exportar todos os vossos dados",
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
