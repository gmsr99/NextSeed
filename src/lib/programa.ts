// I-51 / ARR-01 · Programa de arranque: rondas, prazos, respostas, resumo e
// CSV. Funções puras (sem rede nem relógio: recebem `now`), testadas em
// src/lib/__tests__/programa.test.ts. A mesma validação vive na BD
// (program_answers_valid, migração 051).
import type { AnswerMap } from "@/lib/feedback/engine";

export const PROGRAM_ROUNDS = [1, 2, 3] as const;
export type Round = (typeof PROGRAM_ROUNDS)[number];
/** O cartão aparece estes dias antes do fim de cada mês do programa. */
export const CARD_DAYS_BEFORE = 5;

export interface Enrollment {
  family_id: string;
  entered_at: string;
  status: "ativo" | "terminado" | "saiu";
  coupon_removed_at: string | null;
  stripe_subscription_id?: string | null;
}

export interface Feedback {
  family_id: string;
  round: Round;
  answers: ProgramAnswers;
  submitted_at: string;
}

// ─── Datas ───────────────────────────────────────────────────────────────────

/** Soma meses como o Postgres (31 jan + 1 mês = 28/29 fev). */
export function addMonthsClamped(d: Date, months: number): Date {
  const r = new Date(d.getTime());
  const day = r.getUTCDate();
  r.setUTCDate(1);
  r.setUTCMonth(r.getUTCMonth() + months);
  const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(day, last));
  return r;
}

/** Fim do mês `round` do programa. */
export const roundEnd = (enteredAt: string, round: Round) => addMonthsClamped(new Date(enteredAt), round);
/** A ronda abre 5 dias antes do fim do mês (igual a program_round_opens_at). */
export const roundOpens = (enteredAt: string, round: Round) =>
  new Date(roundEnd(enteredAt, round).getTime() - CARD_DAYS_BEFORE * 86_400_000);

export type RoundState = "futura" | "aberta" | "respondeu" | "passou";

export function roundState(enteredAt: string, round: Round, answered: ReadonlySet<number>, now: Date): RoundState {
  if (answered.has(round)) return "respondeu";
  if (now < roundOpens(enteredAt, round)) return "futura";
  if (now < roundEnd(enteredAt, round)) return "aberta";
  return "passou";
}

/** Mês do programa em que a família está (1 a 3), ou "terminado". */
export function currentMonth(enteredAt: string, now: Date): Round | "terminado" {
  for (const r of PROGRAM_ROUNDS) if (now < roundEnd(enteredAt, r)) return r;
  return "terminado";
}

export type ProgramCard = { kind: "aberta"; round: Round } | { kind: "prazo"; round: Round } | null;

/**
 * O que mostrar no Início. Ronda aberta e por responder → o pedido; senão, a
 * última ronda com o prazo passado e ainda não vista → a mensagem, uma vez.
 * Fora do programa (sem inscrição) ou se saiu → nada.
 */
export function programCard(enr: Enrollment | null, answered: ReadonlySet<number>, now: Date, seenLate: ReadonlySet<number>): ProgramCard {
  if (!enr || enr.status === "saiu") return null;
  for (const r of PROGRAM_ROUNDS) {
    if (roundState(enr.entered_at, r, answered, now) === "aberta") return { kind: "aberta", round: r };
  }
  for (const r of [...PROGRAM_ROUNDS].reverse()) {
    if (roundState(enr.entered_at, r, answered, now) === "passou" && !seenLate.has(r)) return { kind: "prazo", round: r };
  }
  return null;
}

/** Rondas cujo prazo passou sem resposta (para o aviso do cupão). */
export const missedRounds = (enr: Enrollment, answered: ReadonlySet<number>, now: Date): Round[] =>
  PROGRAM_ROUNDS.filter((r) => roundState(enr.entered_at, r, answered, now) === "passou");

/** "Retirar cupão no Stripe": prazo passou e a equipa ainda não marcou feito. */
export const needsCouponRemoval = (enr: Enrollment, answered: ReadonlySet<number>, now: Date) =>
  enr.status !== "saiu" && !enr.coupon_removed_at && missedRounds(enr, answered, now).length > 0;

// ─── Respostas ───────────────────────────────────────────────────────────────

export const Q1_OPTIONS = [
  { value: "nada", label: "Nada" },
  { value: "um_pouco", label: "Um pouco" },
  { value: "bastante", label: "Bastante" },
  { value: "muito", label: "Muito" },
] as const;
export const Q2_OPTIONS = [
  { value: "plano_semanal", label: "Plano semanal" },
  { value: "rumo_do_ano", label: "Rumo do ano" },
  { value: "diario", label: "Diário" },
  { value: "portefolio_relatorios", label: "Portefólio e relatórios" },
  { value: "financinhas", label: "Financinhas" },
  { value: "comunidade_agenda", label: "Comunidade e agenda" },
  { value: "outra", label: "Outra" },
] as const;
export const Q5_CONTINUAR_OPTIONS = [
  { value: "sim", label: "Sim" },
  { value: "ainda_nao_sei", label: "Ainda não sei" },
  { value: "nao", label: "Não" },
] as const;

export interface ProgramAnswers {
  q1: string;
  q2: string[];
  q3: number;
  q4: string;
  q5?: string;
  q5_continuar?: string;
  q5_porque?: string;
}

const has = (opts: readonly { value: string }[], v: unknown) => typeof v === "string" && opts.some((o) => o.value === v);

/** Do mapa do SurveyDialog para o JSON guardado (sem chaves vazias). */
export function buildAnswers(round: Round, map: AnswerMap): ProgramAnswers {
  const text = (k: string) => (typeof map[k] === "string" ? (map[k] as string).trim() : "");
  const a: ProgramAnswers = {
    q1: typeof map.q1 === "string" ? map.q1 : "",
    q2: Array.isArray(map.q2) ? [...new Set(map.q2)] : [],
    q3: typeof map.q3 === "number" ? map.q3 : NaN,
    q4: text("q4"),
  };
  if (round === 3) {
    if (typeof map.q5_continuar === "string") a.q5_continuar = map.q5_continuar;
    if (text("q5_porque")) a.q5_porque = text("q5_porque");
  } else if (text("q5")) {
    a.q5 = text("q5");
  }
  return a;
}

/** Mesmas regras que program_answers_valid (BD). */
export function validateAnswers(round: number, a: ProgramAnswers): boolean {
  if (![1, 2, 3].includes(round)) return false;
  const allowed = round === 3 ? ["q1", "q2", "q3", "q4", "q5_continuar", "q5_porque"] : ["q1", "q2", "q3", "q4", "q5"];
  if (Object.keys(a).some((k) => !allowed.includes(k))) return false;
  if (!has(Q1_OPTIONS, a.q1)) return false;
  if (!Array.isArray(a.q2) || a.q2.length < 1 || a.q2.length > 2 || new Set(a.q2).size !== a.q2.length) return false;
  if (!a.q2.every((v) => has(Q2_OPTIONS, v))) return false;
  if (!Number.isInteger(a.q3) || a.q3 < 0 || a.q3 > 10) return false;
  if (typeof a.q4 !== "string" || [...a.q4.trim()].length < 10 || [...a.q4.trim()].length > 1000) return false;
  if (round === 3) {
    if (!has(Q5_CONTINUAR_OPTIONS, a.q5_continuar)) return false;
    if (a.q5_porque !== undefined && (typeof a.q5_porque !== "string" || [...a.q5_porque].length > 1000)) return false;
  } else if (a.q5 !== undefined && (typeof a.q5 !== "string" || [...a.q5].length > 2000)) {
    return false;
  }
  return true;
}

// ─── Resumo e CSV (página da equipa) ─────────────────────────────────────────

const Q1_SCORE: Record<string, number> = { nada: 0, um_pouco: 1, bastante: 2, muito: 3 };

export interface RoundSummary {
  round: Round;
  responses: number;
  /** Média da pergunta 1, de 0 (Nada) a 3 (Muito) */
  q1Avg: number | null;
  q3Avg: number | null;
  q2Counts: Record<string, number>;
  continuar: Record<string, number>;
  open: { q4: string; extra: string | null }[];
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((s, x) => s + x, 0) / xs.length) * 10) / 10 : null);

export function summarize(feedback: Feedback[]): RoundSummary[] {
  return PROGRAM_ROUNDS.map((round) => {
    const rows = feedback.filter((f) => f.round === round);
    const q2Counts: Record<string, number> = Object.fromEntries(Q2_OPTIONS.map((o) => [o.value, 0]));
    const continuar: Record<string, number> = Object.fromEntries(Q5_CONTINUAR_OPTIONS.map((o) => [o.value, 0]));
    for (const r of rows) {
      for (const v of r.answers.q2 ?? []) if (v in q2Counts) q2Counts[v]++;
      if (r.answers.q5_continuar && r.answers.q5_continuar in continuar) continuar[r.answers.q5_continuar]++;
    }
    return {
      round,
      responses: rows.length,
      q1Avg: avg(rows.map((r) => Q1_SCORE[r.answers.q1]).filter((n) => n !== undefined)),
      q3Avg: avg(rows.map((r) => r.answers.q3).filter((n) => typeof n === "number")),
      q2Counts,
      continuar,
      open: rows.map((r) => ({ q4: r.answers.q4, extra: r.answers.q5 ?? r.answers.q5_porque ?? null })),
    };
  });
}

/** Código curto da família: "P-" + 6 primeiros hex do SHA-256 do id (igual a program_family_code). */
export async function familyCode(familyId: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(familyId));
  const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return `P-${hex.slice(0, 6).toUpperCase()}`;
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Evita fórmulas ao abrir no Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",;\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** CSV das respostas: só o código da família, nunca nome nem email. */
export function feedbackCsv(rows: (Feedback & { code: string })[]): string {
  const header = ["familia", "ronda", "data", "q1_poupou_tempo", "q2_mais_util", "q3_recomendacao", "q4_mudar", "q5_mais", "q5_continuar", "q5_porque"];
  const lines = rows.map((r) => [
    r.code, r.round, r.submitted_at.slice(0, 10), r.answers.q1, (r.answers.q2 ?? []).join("|"), r.answers.q3,
    r.answers.q4, r.answers.q5 ?? "", r.answers.q5_continuar ?? "", r.answers.q5_porque ?? "",
  ].map(csvCell).join(","));
  return "﻿" + [header.join(","), ...lines].join("\r\n");
}

// ─── Textos (exatos, do pedido) ──────────────────────────────────────────────
export const PROGRAM_TEXT = {
  title: "Como correu este mês?",
  body: "São 3 minutos. É com as tuas respostas que decidimos o que melhorar a seguir, e é isto que mantém o teu preço do programa no próximo mês.",
  button: "Responder agora",
  thanks: "Obrigado. Lemos tudo. O preço do programa mantém-se no próximo mês.",
  late: "Este mês não recebemos as tuas respostas, por isso o próximo mês já vai ao preço normal. Continuas com tudo: o teu plano, o teu portefólio e os teus registos. Se quiseres, responde na mesma; ajuda-nos muito.",
  note: "Não escrevas nomes nem dados das crianças; basta dizeres o que aconteceu.",
};
