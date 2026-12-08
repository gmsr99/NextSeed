// I-53 · Quando mostrar os inquéritos da Financinhas, do lado da app que
// hospeda o espaço (D-030: o núcleo da Financinhas não chama a NexSeed; aqui
// é a NexSeed que lê os dados dela). Funções puras, testadas em
// src/lib/__tests__/finFeedback.test.ts.
import type { AnswerMap } from "@/lib/feedback/engine";
import type { Instrument } from "@/lib/feedback/instruments";
import { FIN_SURVEY_NOTE, FIN_SURVEY_THANKS, FIN_SURVEYS, type FinSurvey, type FinSurveyId } from "@/lib/financinhas/feedback/instruments";

const DAY = 86_400_000;
/** No máximo um inquérito por semana por adulto (NexSeed, programa e Financinhas). */
export const SURVEY_GAP_DAYS = 7;
/** I2: dias depois de gerada sem ser dada. */
export const I2_AFTER_DAYS = 7;
/** I3: depois desta sessão do Trilho de Iniciação. */
export const I3_AFTER_SESSION = 4;
/** I4: fim do Trilho, ou estas semanas de uso. */
export const I4_TRACK_SESSION = 12;
export const I4_AFTER_DAYS = 8 * 7;

export interface FinLessonLite {
  id: string;
  status: "por_dar" | "dada";
  source: "app" | "importada";
  tier: string | null;
  track_session: number | null;
  created_at: string;
}

export interface FinSurveyPick {
  id: FinSurveyId;
  /** Chave em fin_feedback_state */
  key: string;
  lessonId: string | null;
  tier: string | null;
  trackSession: number | null;
}

/** Já se mostrou um inquérito a este adulto há menos de uma semana? */
export const weeklyCapReached = (lastSurveyAt: string | null | undefined, now: Date) =>
  !!lastSurveyAt && now.getTime() - new Date(lastSurveyAt).getTime() < SURVEY_GAP_DAYS * DAY;

/** I1 em 1 de cada 2 aulas dadas: na 1.ª, 3.ª, 5.ª… (contando as dadas na app). */
export const asksAfterGiven = (givenCount: number) => givenCount > 0 && givenCount % 2 === 1;

const pick = (id: FinSurveyId, l: FinLessonLite | null, key = id as string): FinSurveyPick => ({
  id, key, lessonId: l?.id ?? null, tier: l?.tier ?? null, trackSession: l?.track_session ?? null,
});

/** I1 ao marcar uma aula como dada (null = não perguntar desta vez). */
export function pickAfterGiven(lessons: FinLessonLite[], lessonId: string, shown: ReadonlySet<string>, lastSurveyAt: string | null, now: Date): FinSurveyPick | null {
  const lesson = lessons.find((l) => l.id === lessonId);
  if (!lesson) return null;
  const key = `I1:${lesson.id}`;
  if (shown.has(key) || weeklyCapReached(lastSurveyAt, now)) return null;
  const given = lessons.filter((l) => l.source === "app" && (l.status === "dada" || l.id === lessonId)).length;
  return asksAfterGiven(given) ? pick("I1", lesson, key) : null;
}

/** Ao abrir a Financinhas: I4, depois I3, depois I2 (no máximo um). */
export function pickOnOpen(lessons: FinLessonLite[], shown: ReadonlySet<string>, lastSurveyAt: string | null, now: Date): FinSurveyPick | null {
  if (weeklyCapReached(lastSurveyAt, now)) return null;
  const app = lessons.filter((l) => l.source === "app");
  const given = app.filter((l) => l.status === "dada");
  const byLatest = [...given].sort((a, b) => (b.track_session ?? 0) - (a.track_session ?? 0) || b.created_at.localeCompare(a.created_at));

  if (!shown.has("I4")) {
    const end = given.find((l) => l.track_session === I4_TRACK_SESSION);
    const first = [...app].sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
    const longUse = !!first && now.getTime() - new Date(first.created_at).getTime() >= I4_AFTER_DAYS * DAY;
    if (end || (longUse && given.length > 0)) return pick("I4", end ?? byLatest[0] ?? null);
  }
  if (!shown.has("I3")) {
    const fourth = byLatest.find((l) => (l.track_session ?? 0) >= I3_AFTER_SESSION);
    if (fourth) return pick("I3", fourth);
  }
  const stale = app
    .filter((l) => l.status === "por_dar" && now.getTime() - new Date(l.created_at).getTime() >= I2_AFTER_DAYS * DAY && !shown.has(`I2:${l.id}`))
    .sort((a, b) => a.created_at.localeCompare(b.created_at))[0];
  return stale ? pick("I2", stale, `I2:${stale.id}`) : null;
}

/** Para o SurveyDialog (motor de src/lib/feedback). */
export function toInstrument(s: FinSurvey): Instrument {
  return {
    id: "FIN",
    title: s.title,
    presentation: s.presentation,
    textNote: FIN_SURVEY_NOTE,
    doneText: FIN_SURVEY_THANKS,
    questions: s.questions.map((q) => ({ ...q })),
  };
}

export const finInstrument = (id: FinSurveyId) => toInstrument(FIN_SURVEYS[id]);

/** Do mapa do formulário para o JSON guardado: só as chaves do inquérito, só texto, sem vazios. */
export function buildFinAnswers(id: FinSurveyId, map: AnswerMap): Record<string, string> {
  const out: Record<string, string> = {};
  for (const q of FIN_SURVEYS[id].questions) {
    const v = map[q.key];
    if (typeof v === "string" && v.trim()) out[q.key] = v.trim();
  }
  return out;
}

/** Mesmas regras que fin_feedback_answers_valid (BD), para não mandar respostas que seriam recusadas. */
export function finAnswersValid(id: FinSurveyId, a: Record<string, string>): boolean {
  const s = FIN_SURVEYS[id];
  const keys = new Set(s.questions.map((q) => q.key));
  if (Object.keys(a).some((k) => !keys.has(k))) return false;
  for (const q of s.questions) {
    const v = a[q.key];
    if (v === undefined) { if (q.required) return false; continue; }
    if (q.options && !q.options.some((o) => o.value === v)) return false;
    const n = [...v].length;
    if (q.maxLength && n > q.maxLength) return false;
    if (q.minLength && n < q.minLength) return false;
  }
  return true;
}
