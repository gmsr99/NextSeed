// I-53 · Leitura das respostas da Financinhas para a equipa: contagens por
// escalão e CSV sem nomes nem emails. Funções puras (testadas).
import { FIN_SURVEYS, type FinSurveyId } from "@/lib/financinhas/feedback/instruments";

export interface FinResponse {
  instrument: FinSurveyId;
  tier: string | null;
  track_session: number | null;
  answers: Record<string, string>;
  created_at: string;
}

export const TIERS = ["5-6", "7-8", "9-12"] as const;

/** Para cada pergunta de escolha: contagem de cada opção, por escalão (e "todos"). */
export function choiceCounts(rows: FinResponse[], id: FinSurveyId) {
  const survey = FIN_SURVEYS[id];
  const groups = ["todos", ...TIERS, "sem escalão"];
  return survey.questions.filter((q) => q.options).map((q) => ({
    key: q.key,
    text: q.text,
    options: q.options!.map((o) => ({
      value: o.value,
      label: o.label,
      byTier: Object.fromEntries(groups.map((g) => [g, rows.filter((r) =>
        r.instrument === id && r.answers[q.key] === o.value
        && (g === "todos" || (g === "sem escalão" ? !r.tier : r.tier === g))).length])),
    })),
    totalByTier: Object.fromEntries(groups.map((g) => [g, rows.filter((r) =>
      r.instrument === id && r.answers[q.key] !== undefined
      && (g === "todos" || (g === "sem escalão" ? !r.tier : r.tier === g))).length])),
  }));
}

/** Percentagem só com amostra suficiente (a spec: menos de 5, ler uma a uma). */
export const share = (n: number, total: number) => (total >= 5 ? `${Math.round((n / total) * 100)} %` : `${n} de ${total}`);

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",;\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** CSV: instrumento, escalão, sessão, data e as respostas. Sem família, nome nem email. */
export function finResponsesCsv(rows: FinResponse[]): string {
  const keys = [...new Set((Object.keys(FIN_SURVEYS) as FinSurveyId[]).flatMap((id) => FIN_SURVEYS[id].questions.map((q) => q.key)))];
  const header = ["instrumento", "escalao", "sessao", "data", ...keys];
  const lines = rows.map((r) => [r.instrument, r.tier ?? "", r.track_session ?? "", r.created_at.slice(0, 10), ...keys.map((k) => r.answers[k] ?? "")].map(csvCell).join(","));
  return "﻿" + [header.join(","), ...lines].join("\r\n");
}
