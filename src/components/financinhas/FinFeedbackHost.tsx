// I-53 · Mostra os inquéritos da Financinhas ao adulto, dentro do espaço
// Financinhas. É a app que hospeda o espaço que decide e mostra (D-030); os
// inquéritos são só dados em src/lib/financinhas/feedback/instruments.ts.
// Nada disto aparece na vista "Mostrar à criança" nem vai ao Gemini.
import { useCallback, useEffect, useRef, useState } from "react";
import SurveyDialog from "@/components/feedback/SurveyDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useTour } from "@/contexts/TourContext";
import { supabase } from "@/lib/supabase";
import {
  buildFinAnswers, finAnswersValid, finInstrument, pickAfterGiven, pickOnOpen, type FinLessonLite, type FinSurveyPick,
} from "@/lib/finFeedback";

/** Evento que a página dispara quando uma aula é marcada como dada. */
export const FIN_LESSON_GIVEN_EVENT = "nexseed:fin-lesson-given";
const OPEN_EVALUATED_KEY = "nexseed:fin-feedback-avaliado";
const OPEN_DELAY_MS = 1500;
const AFTER_GIVEN_DELAY_MS = 2500;

async function loadState(): Promise<{ shown: Set<string>; last: string | null } | null> {
  const [{ data: rows, error }, { data: last, error: e2 }] = await Promise.all([
    supabase.from("fin_feedback_state" as never).select("key"),
    supabase.rpc("my_last_survey_at" as never),
  ]);
  if (error || e2) return null; // sem a migração 053 ou sem rede: não pergunta nada
  return { shown: new Set(((rows ?? []) as { key: string }[]).map((r) => r.key)), last: (last as string | null) ?? null };
}

export default function FinFeedbackHost({ lessons }: { lessons: FinLessonLite[] }) {
  const { user, family } = useAuth();
  const { isTourActive } = useTour();
  const [active, setActive] = useState<FinSurveyPick | null>(null);
  const busy = useRef(false);
  const lessonsRef = useRef(lessons);
  lessonsRef.current = lessons;

  const show = useCallback(async (choose: (shown: Set<string>, last: string | null) => FinSurveyPick | null) => {
    if (busy.current || active || !family || !user || isTourActive()) return;
    busy.current = true;
    try {
      const state = await loadState();
      if (!state) return;
      const p = choose(state.shown, state.last);
      if (!p) return;
      // Fica registado ao mostrar: "Agora não" não o faz voltar
      const { error } = await supabase.from("fin_feedback_state" as never)
        .insert({ family_id: family.id, key: p.key } as never);
      if (error) return;
      setActive(p);
    } finally {
      busy.current = false;
    }
  }, [active, family, user, isTourActive]);

  // Ao abrir o espaço: I4, I3 ou I2 (uma avaliação por sessão)
  useEffect(() => {
    if (!lessons.length) return;
    let evaluated = false;
    try { evaluated = sessionStorage.getItem(OPEN_EVALUATED_KEY) === "1"; } catch { /* sem armazenamento */ }
    if (evaluated) return;
    const t = setTimeout(() => {
      try { sessionStorage.setItem(OPEN_EVALUATED_KEY, "1"); } catch { /* sem armazenamento */ }
      void show((shown, last) => pickOnOpen(lessonsRef.current, shown, last, new Date()));
    }, OPEN_DELAY_MS);
    return () => clearTimeout(t);
    // só na primeira vez que há aulas carregadas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessons.length > 0]);

  // Depois de marcar uma aula como dada: I1, em 1 de cada 2
  useEffect(() => {
    const onGiven = (e: Event) => {
      const id = (e as CustomEvent<{ lessonId: string }>).detail?.lessonId;
      if (!id) return;
      setTimeout(() => void show((shown, last) => pickAfterGiven(lessonsRef.current, id, shown, last, new Date())), AFTER_GIVEN_DELAY_MS);
    };
    window.addEventListener(FIN_LESSON_GIVEN_EVENT, onGiven);
    return () => window.removeEventListener(FIN_LESSON_GIVEN_EVENT, onGiven);
  }, [show]);

  if (!active || !family) return null;
  return (
    <SurveyDialog
      key={active.key}
      instrument={finInstrument(active.id)}
      activeFlags={new Set()}
      onSubmit={async (map) => {
        const answers = buildFinAnswers(active.id, map);
        if (!finAnswersValid(active.id, answers)) return "Falta responder a alguma pergunta.";
        const { error } = await supabase.from("fin_feedback_responses" as never).insert({
          family_id: family.id,
          instrument: active.id,
          tier: active.tier,
          track_session: active.trackSession,
          lesson_id: active.lessonId,
          answers,
        } as never);
        if (!error || error.code === "23505") return null;
        if (typeof navigator !== "undefined" && navigator.onLine === false) return "Sem ligação à internet. As respostas ficam aqui: tenta quando voltar a rede.";
        if (error.code === "PGRST301" || /jwt/i.test(error.message ?? "")) return "A sessão terminou. Entra outra vez, por favor.";
        return "Não foi possível enviar. Tenta outra vez daqui a pouco.";
      }}
      onComplete={() => setTimeout(() => setActive(null), 2000)}
      onDismiss={() => setActive(null)}
    />
  );
}
