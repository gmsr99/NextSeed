// I-04 (noite 3) · Pontos de conversão: quando, com a faturação ligada, a app
// lembra com calma o que o plano Família traz. Hoje não aparecem (a faturação
// está desligada). Sempre com "Agora não"; nunca escondem o que a família já
// registou. Funções puras (testadas em billingConversion.test.ts).
import { TRIAL } from "@/lib/billing/plans";
import type { PlanId } from "@/lib/billing/plans";

export type ConversionTrigger = "trial_dia_6" | "outra_semana" | "portefolio" | "relatorios" | "fim_periodo";
export type ConversionWhere = "inicio" | "planeador" | "portefolio" | "relatorios";

export interface SchoolWeekLite { monday: Date; period: string }

export interface ConversionContext {
  billingEnabled: boolean;
  /** Plano pago (subscrição) — não inclui a semana de experiência */
  paidPlan: PlanId;
  /** Início da semana de experiência (null: sem experiência registada) */
  trialStart: Date | null;
  now: Date;
  where: ConversionWhere;
  /** Planeador: a segunda-feira da semana pedida e a da semana de experiência */
  requestedWeek?: string | null;
  trialWeek?: string | null;
  /** Semanas do ano da família (para o fim de cada período) */
  weeks?: SchoolWeekLite[];
  /** Já dispensados com "Agora não" (chaves de dismissKey) */
  dismissed: ReadonlySet<string>;
}

const DAY = 86_400_000;

/** Dia da semana de experiência (1 a 7) ou null fora dela. */
export function trialDay(trialStart: Date | null, now: Date): number | null {
  if (!trialStart) return null;
  const d = Math.floor((now.getTime() - trialStart.getTime()) / DAY) + 1;
  return d >= 1 && d <= TRIAL.dias ? d : null;
}

export const inTrial = (trialStart: Date | null, now: Date) => trialDay(trialStart, now) !== null;

/** Nas 3 semanas antes do fim de um período escolar? Devolve o período. */
export function periodEndingSoon(weeks: SchoolWeekLite[], now: Date): string | null {
  if (!weeks.length) return null;
  const t = now.getTime();
  const idx = weeks.findIndex((w, i) => t >= w.monday.getTime() && (i === weeks.length - 1 || t < weeks[i + 1].monday.getTime()));
  if (idx < 0) return null;
  const period = weeks[idx].period;
  let last = idx;
  while (last + 1 < weeks.length && weeks[last + 1].period === period) last++;
  return last - idx <= 2 ? period : null;
}

/** Chave do "Agora não": cada lembrete dispensa-se uma vez por semana ou período. */
export function dismissKey(trigger: ConversionTrigger, ctx: Pick<ConversionContext, "now" | "weeks" | "requestedWeek">): string {
  if (trigger === "fim_periodo") return `fim_periodo:${ctx.now.getFullYear()}:${periodEndingSoon(ctx.weeks ?? [], ctx.now) ?? "?"}`;
  if (trigger === "outra_semana") return `outra_semana:${ctx.requestedWeek ?? "?"}`;
  const d = ctx.now;
  return `${trigger}:${d.getFullYear()}-${d.getMonth() + 1}`;
}

export function conversionFor(ctx: ConversionContext): ConversionTrigger | null {
  if (!ctx.billingEnabled || ctx.paidPlan === "familia") return null;
  const day = trialDay(ctx.trialStart, ctx.now);
  const pick = (t: ConversionTrigger) => (ctx.dismissed.has(dismissKey(t, ctx)) ? null : t);
  if (day !== null) {
    // Durante a experiência, só o lembrete do 6.º dia, no Início
    return ctx.where === "inicio" && day === 6 ? pick("trial_dia_6") : null;
  }
  switch (ctx.where) {
    case "planeador":
      return ctx.requestedWeek && ctx.requestedWeek !== ctx.trialWeek ? pick("outra_semana") : null;
    case "portefolio":
      return pick("portefolio");
    case "relatorios":
      return pick("relatorios");
    case "inicio":
      return periodEndingSoon(ctx.weeks ?? [], ctx.now) ? pick("fim_periodo") : null;
  }
}

/** Textos na voz NexSeed: calmos, sem urgência, sem esconder nada. */
export const CONVERSION_TEXT: Record<ConversionTrigger, { title: string; body: string }> = {
  trial_dia_6: {
    title: "Amanhã termina a vossa semana de experiência",
    body: "Com o plano Família continuam a ter o plano de cada semana, o Rumo do ano, o portefólio e os relatórios para a escola. O plano desta semana e tudo o que registaram ficam sempre convosco.",
  },
  outra_semana: {
    title: "O plano de outra semana faz parte do plano Família",
    body: "O plano da vossa semana de experiência continua aqui, para ver, imprimir e exportar.",
  },
  portefolio: {
    title: "O portefólio completo faz parte do plano Família",
    body: "Tudo o que registaram no Diário continua aqui e pode ser exportado quando quiserem.",
  },
  relatorios: {
    title: "Os relatórios para a escola fazem parte do plano Família",
    body: "Os vossos registos ficam sempre convosco; com o Família, o relatório sai deles em poucos minutos.",
  },
  fim_periodo: {
    title: "O período está a chegar ao fim",
    body: "Com o plano Família, o relatório para a escola sai do que já registaram. Sem pressa: os registos ficam convosco.",
  },
};

/** I-58 · Linha discreta do Início durante a experiência. */
export const trialLineText = (day: number) => {
  const left = TRIAL.dias - day + 1;
  return left <= 1 ? "Semana de experiência: hoje é o último dia" : `Semana de experiência: faltam ${left} dias`;
};
