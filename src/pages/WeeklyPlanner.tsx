import { useState, useEffect, useMemo, useRef } from "react";
import { planItemCount } from "@/lib/planItems";
import FirstPlanInvites from "@/components/onboarding/FirstPlanInvites";
import { Link, useSearchParams } from "react-router-dom";
import { GeminiError } from "@/lib/geminiCall";
import ConversionCard from "@/components/billing/ConversionCard";
import IdeasForWeekLink from "@/components/nav/IdeasForWeekLink";
import { pdf } from "@react-pdf/renderer";
import { format, addDays } from "date-fns";
import { Loader2, Users } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import WeekCloseDialog from "@/components/WeekCloseDialog";
import {
  VersionBadge,
  PlannerForm,
  PlanActions,
  ExtracurricularsCard,
  PlanPreview,
  planItemKey,
} from "@/components/planner";
import { useChildren } from "@/hooks/useChildren";
import { useChildrenWithoutFocus } from "@/hooks/useChildrenFocus";
import { useFamilyMethodologies } from "@/hooks/useMethodologies";
import { useExtracurricular } from "@/hooks/useExtracurricular";
import { useAuth } from "@/contexts/AuthContext";
import { useFeedback } from "@/contexts/FeedbackContext";
import { useTour } from "@/contexts/TourContext";
import { track } from "@/lib/analytics";
import { daysSince, isoDayOfWeek } from "@/lib/feedback/time";
import { supabase } from "@/lib/supabase";
import {
  generateWeeklyPlan,
  getNextMonday,
  formatWeekRange,
  type GeneratedPlanItem,
  getFixedScheduleBlocks,
} from "@/lib/planGenerator";
import { Button } from "@/components/ui/button";
import { loadDraft, removeDraft, saveDraft, type PlanDraft } from "@/lib/planDraft";
import { joinWeeklyContent, manualWeekLines, splitWeeklyContent, type ManualWeek } from "@/lib/manualWeek";
import { isOptional, OPTIONAL_PREFIX } from "@/lib/essentialPlan";
import { outingsFromPlan, routineForPlan, showsHours, withWeekOutings, type OutingPart } from "@/lib/familyRoutine";
import { getLastJoinReport, getLastWeekTheme, generateWithGemini, regenerateActivity } from "@/lib/geminiPlanner";
import { joinHasIssues } from "@/lib/planJoin";
import { YEAR_MAP } from "@/lib/gcConstants";
import { fallbackPeriods, contextPeriods, inPeriods } from "@/lib/curriculumWindow";
import { buildAnnualPlan, planWeekFor, weekFocus, weeksFor, type AnnualContent } from "@/lib/annualPlan";
import { fetchFamilyCalendar } from "@/hooks/useFamilyCalendar";
import { fetchFamilyRoutine, useFamilyRoutine } from "@/hooks/useFamilyRoutine";
import type { WeekRoutine } from "@/lib/familyRoutine";
import { useFamilyTradition } from "@/hooks/useFamilyTradition";
import { weekLiturgy } from "@/lib/tradicao/week";
import { weekCatechism } from "@/lib/tradicao/catechism";
import { useFamilyCatechism } from "@/hooks/useFamilyCatechism";
import { mergeWeekContents } from "@/lib/weekClose";
import { useWeekFocus } from "@/hooks/useAnnualPlan";
import { fetchChildManuals } from "@/hooks/useChildManuals";
import { fetchReviewCounts } from "@/hooks/useReviewCounts";
import { isOnHold } from "@/lib/dashboard";
import { useFinancinhas } from "@/hooks/useFinancinhas";
import { useSpaces } from "@/contexts/SpacesContext";
import { weekSessions } from "@/lib/financinhas/weekSession";
import FinancinhasWeekCard from "@/components/financinhas/FinancinhasWeekCard";

type Step = "form" | "preview";

// ─── Persistência do campo "notes" (backward compat) ─────────────────────────
function parseNotesField(raw: string | null): { notes: string; readingTheme: string } {
  if (!raw) return { notes: "", readingTheme: "" };
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && "notes" in parsed) {
      return { notes: parsed.notes ?? "", readingTheme: parsed.readingTheme ?? "" };
    }
  } catch { /* string simples */ }
  return { notes: raw, readingTheme: "" };
}

function serializeNotesField(notes: string, readingTheme: string): string | null {
  if (!notes && !readingTheme) return null;
  if (!readingTheme) return notes;
  return JSON.stringify({ notes, readingTheme });
}

/** Os erros do Supabase são objetos simples, não Error: mostra a mensagem na mesma. */
function errorText(e: unknown, fallback: string): string {
  if (e instanceof Error) return e.message;
  const m = (e as { message?: unknown } | null)?.message;
  return typeof m === "string" && m ? `${fallback}: ${m}` : fallback;
}

// Keep serializeNotesField in scope — used indirectly for backward compat
void serializeNotesField;

export default function WeeklyPlanner() {
  const { children, isLoading: childrenLoading } = useChildren();
  const childrenWithoutFocus = useChildrenWithoutFocus(children);
  const { data: familyMethodologies = [] } = useFamilyMethodologies();
  const { family, registeredAt } = useAuth();
  // P-18: a semana da família (dias de estudo, dias curtos, Ver Mundo)
  const { routine } = useFamilyRoutine();
  // P-31: a Ver Mundo desta semana, escolhida no Planeador (null = a de "A vossa semana")
  const [weekOutings, setWeekOutings] = useState<OutingPart[] | null>(null);
  // I-08: tempo litúrgico da semana (só com a Tradição da família ligada; não vai para a IA)
  const { tradition } = useFamilyTradition();
  // I-08 fase 2: a pergunta do catecismo da semana (só com a tradição ligada)
  const { catechism: familyCatechism } = useFamilyCatechism(!!tradition);
  const weekCat = tradition ? weekCatechism(familyCatechism) : null;
  // I-21: a sessão Financinhas da semana, para quem tem o módulo e perfis criados
  // I-45: só para quem usa a Financinhas e com a família ligada
  const { financinhas: finOn } = useSpaces();
  const { data: finData } = useFinancinhas();
  const finSessions = finOn && finData.available
    ? weekSessions(children.map((c) => c.id), finData.profiles, finData.lessons)
    : [];
  const { notifyEvent } = useFeedback();
  const { startTourIfUnseen } = useTour();
  const { activities: extracurriculars } = useExtracurricular();

  // ?semana=proxima (vem do fecho da semana no Início): abre a semana seguinte
  const [weekStart, setWeekStart] = useState<Date>(() => {
    const m = getNextMonday();
    const next = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("semana") === "proxima";
    return next && new Date().getDay() >= 1 && new Date().getDay() <= 5 ? addDays(m, 7) : m;
  });
  const [weekStartReady, setWeekStartReady] = useState(false);
  const weekFocusByChild = useWeekFocus(children, weekStart);
  const [childInterests, setChildInterests] = useState<Record<string, string[]>>({});
  const [weeklyContent, setWeeklyContent] = useState<Record<string, Record<string, string>>>({});
  // P-47: "📖 manual: tema (pp. …)" de cada criança, feito pela app e guardado com o plano
  const [manualWeek, setManualWeek] = useState<ManualWeek>({});
  const [fridayActivity, setFridayActivity] = useState("");
  const [notes, setNotes] = useState("");
  const [weeklyReadingTheme, setWeeklyReadingTheme] = useState("");
  // P-16: fio condutor escolhido pela IA. Guarda-se em reading_theme quando a
  // família não escreveu um tema de leitura (sem coluna nova na BD).
  const [weekTheme, setWeekTheme] = useState("");

  const [step, setStep] = useState<Step>("form");
  const [planItems, setPlanItems] = useState<GeneratedPlanItem[]>([]);
  // P-31: a semana que o plano seguiu (as Ver Mundo vêm do próprio plano)
  const planRoutine = useMemo(() => routineForPlan(routine, planItems), [routine, planItems]);
  const [planId, setPlanId] = useState<string | null>(null);
  const [planVersion, setPlanVersion] = useState<number>(1);
  const [isNewGeneration, setIsNewGeneration] = useState(false);
  const [planHistory, setPlanHistory] = useState<Array<{ id: string; version: number; generated_at: string | null }>>([]);

  const [generating, setGenerating] = useState(false);
  const [generatingStep, setGeneratingStep] = useState("");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [showProgressDialog, setShowProgressDialog] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** M2: aviso calmo (não é um erro): plano feito sem a IA */
  const [notice, setNotice] = useState<string | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const loadedWeekRef = useRef<string | null>(null);
  const baselineRef = useRef<string | null>(null);
  const [restoredDraft, setRestoredDraft] = useState(false);

  // Semana inicial é sempre a semana atual/próxima — o plano existente (se houver)
  // é carregado no efeito seguinte. Navegar para outra semana é feito manualmente
  // com as setas (goToPrevWeek/goToNextWeek).
  useEffect(() => {
    if (!family || childrenLoading) return;
    setWeekStartReady(true);
  }, [family, childrenLoading]);

  // Visitas guiadas do planeador — dependem do estado do ecrã (form vs preview),
  // por isso arrancam aqui e não no auto-start por rota do TourProvider.
  useEffect(() => {
    if (loadingExisting || childrenLoading || generating) return;
    if (children.length === 0) return; // M2: sem crianças mostra-se o estado vazio, sem visita
    const timer = setTimeout(
      () => startTourIfUnseen(step === "form" ? "planeador" : "plano-gerado"),
      600,
    );
    return () => clearTimeout(timer);
  }, [step, loadingExisting, childrenLoading, generating, children.length, startTourIfUnseen]);

  // Carrega (ou limpa) o plano sempre que a semana selecionada muda
  useEffect(() => {
    if (!family || !weekStartReady) return;

    loadedWeekRef.current = null;
    baselineRef.current = null;
    setRestoredDraft(false);
    setPlanId(null);
    setPlanItems([]);
    setPlanVersion(1);
    setIsNewGeneration(false);
    setPlanHistory([]);
    setSent(false);
    setError(null);
    setNotice(null);
    setStep("form");
    setWeeklyReadingTheme("");
    setWeeklyContent({});
    setManualWeek({});
    setLoadingExisting(true);

    const loadExisting = async () => {
      try {
        const { data: allPlans } = await supabase
          .from("weekly_plans")
          .select("id, version, generated_at, child_interests, friday_activity, notes, reading_theme, status, weekly_content, weekly_plan_items(count)")
          .eq("family_id", family.id)
          .eq("week_start", format(weekStart, "yyyy-MM-dd"))
          .order("version", { ascending: false });
        // T-31: uma versão sem atividades (gravação interrompida) não esconde as outras
        const plans = (allPlans ?? []).filter((p) => planItemCount(p) > 0);

        if (!plans?.length) {
          const defaultInterests: Record<string, string[]> = {};
          children.forEach((c) => {
            if (c.interests?.length) defaultInterests[c.id] = c.interests;
          });
          setChildInterests(defaultInterests);
          setFridayActivity("");
          setWeekOutings(null);
          setNotes("");
          setWeeklyReadingTheme("");
          setWeeklyContent({});
          setManualWeek({});
          return;
        }

        setPlanHistory(plans.map((p) => ({
          id: p.id,
          version: p.version ?? 1,
          generated_at: p.generated_at ?? null,
        })));

        const plan = plans[0];

        const { data: items } = await supabase
          .from("weekly_plan_items")
          .select("child_id, day_of_week, time_slot, discipline, title, description, materials, is_friday_world, sort_order")
          .eq("plan_id", plan.id)
          .order("day_of_week")
          .order("sort_order");

        if (!items?.length) return;

        setPlanId(plan.id);
        setPlanVersion(plan.version ?? 1);
        setIsNewGeneration(false);
        setPlanItems(items as GeneratedPlanItem[]);
        setFridayActivity(plan.friday_activity ?? "");
        // P-31: o formulário mostra as Ver Mundo que este plano tem
        setWeekOutings(outingsFromPlan(items as GeneratedPlanItem[]));

        if (plan.reading_theme != null) {
          setWeeklyReadingTheme(plan.reading_theme);
          setWeekTheme(plan.reading_theme);
          setNotes(plan.notes ?? "");
        } else {
          const parsedNotes = parseNotesField(plan.notes);
          setNotes(parsedNotes.notes);
          setWeeklyReadingTheme(parsedNotes.readingTheme);
        }

        const interests = plan.child_interests as Record<string, string[]> | null;
        if (interests) setChildInterests(interests);
        // P-47: as linhas dos manuais vêm no mesmo JSON, numa chave à parte
        const wc = splitWeeklyContent(plan.weekly_content as Record<string, unknown> | null);
        setWeeklyContent(wc.content);
        setManualWeek(wc.manuals);
        if (plan.status === "sent") setSent(true);
        setStep("preview");

        // plan_viewed — 1× por plano e por sessão (guard contra StrictMode / re-mount).
        try {
          const viewKey = `plan_viewed_${plan.id}`;
          if (!sessionStorage.getItem(viewKey)) {
            sessionStorage.setItem(viewKey, "1");
            track("plan_viewed", { plan_id: plan.id, day_of_week: isoDayOfWeek() });
          }
        } catch { /* sessionStorage indisponível — ignora */ }
      } finally {
        loadedWeekRef.current = format(weekStart, "yyyy-MM-dd");
        setLoadingExisting(false);
      }
    };

    loadExisting();
    // family?.id e não family: o objeto pode ser recriado sem a família mudar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [family?.id, weekStart, weekStartReady]);

  // ─── Rascunho neste dispositivo: nada se perde ao sair da página ────────────
  const weekKeyNow = format(weekStart, "yyyy-MM-dd");
  const draftState: PlanDraft = useMemo(
    () => ({ childInterests, weeklyContent, manualWeek, fridayActivity, weekOutings, notes, weeklyReadingTheme, weekTheme, step, planItems, planId, isNewGeneration }),
    [childInterests, weeklyContent, manualWeek, fridayActivity, weekOutings, notes, weeklyReadingTheme, weekTheme, step, planItems, planId, isNewGeneration],
  );
  useEffect(() => {
    if (!family || loadingExisting || generating || loadedWeekRef.current !== weekKeyNow) return;
    const snapshot = JSON.stringify(draftState);
    if (baselineRef.current === null) {
      // Acabou de carregar: o que veio da base de dados é a referência
      baselineRef.current = snapshot;
      const draft = loadDraft(family.id, weekKeyNow);
      if (draft && JSON.stringify(draft) !== snapshot) {
        setChildInterests(draft.childInterests ?? {});
        setWeeklyContent(draft.weeklyContent ?? {});
        setManualWeek(draft.manualWeek ?? {});
        setFridayActivity(draft.fridayActivity ?? "");
        setWeekOutings(draft.weekOutings ?? null);
        setNotes(draft.notes ?? "");
        setWeeklyReadingTheme(draft.weeklyReadingTheme ?? "");
        setWeekTheme(draft.weekTheme ?? "");
        if (draft.planItems.length > 0) {
          setPlanItems(draft.planItems);
          setIsNewGeneration(draft.isNewGeneration);
          // Edições a um plano guardado só se repõem sobre esse mesmo plano
          setPlanId(draft.isNewGeneration ? null : draft.planId);
          setStep(draft.step);
        } else {
          setStep("form");
        }
        setRestoredDraft(true);
      }
      return;
    }
    if (snapshot === baselineRef.current) removeDraft(family.id, weekKeyNow);
    else saveDraft(family.id, weekKeyNow, draftState);
  }, [family, loadingExisting, generating, weekKeyNow, draftState]);

  // M2: há alterações por guardar? (o mesmo critério do rascunho neste dispositivo)
  const draftSnapshot = useMemo(() => JSON.stringify(draftState), [draftState]);
  const unsaved = !planId || isNewGeneration || (baselineRef.current !== null && draftSnapshot !== baselineRef.current);

  const discardDraft = () => {
    if (family) removeDraft(family.id, weekKeyNow);
    setRestoredDraft(false);
    // volta a carregar a semana a partir da base de dados
    setWeekStart((d) => new Date(d));
  };

  // I-58: vindo do arranque curto (?primeiro=1), o 1.º plano gera-se logo,
  // sem mais perguntas (uma vez; o parâmetro sai do endereço)
  const firstPlanStarted = useRef(false);
  const [firstPlanParams, setFirstPlanParams] = useSearchParams();
  const firstPlan = firstPlanParams.get("primeiro") === "1";
  useEffect(() => {
    if (!firstPlan || firstPlanStarted.current) return;
    if (childrenLoading || loadingExisting || generating || step !== "form" || children.length === 0) return;
    firstPlanStarted.current = true;
    setFirstPlanParams({}, { replace: true });
    void handleGeneratePlan();
    // handleGeneratePlan muda a cada render; só interessa o momento em que tudo carregou
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstPlan, childrenLoading, loadingExisting, generating, step, children.length]);

  const goToPrevWeek = () => setWeekStart((d) => addDays(d, -7));
  const goToNextWeek = () => setWeekStart((d) => addDays(d, 7));

  const handleGeneratePlan = async () => {
    let weekRoutine: WeekRoutine | null = routine;
    // P-47: linhas dos manuais desta semana, feitas pela app (também se a IA falhar)
    const manualWeekByChild: ManualWeek = {};
    setGenerating(true);
    setError(null);
    setNotice(null);
    setPlanId(null);
    setIsNewGeneration(true);
    setRestoredDraft(false);
    try {
      setGeneratingStep("A consultar o currículo NexSeed...");
      const schoolYears = [...new Set(children.map((c) => c.school_year))];
      const { data: nexseedRows } = await supabase
        .from("nexseed_curriculum")
        .select("school_year, discipline_key, objective")
        .in("school_year", schoolYears);

      const nexseedByYear: Record<string, Record<string, string[]>> = {};
      for (const row of nexseedRows ?? []) {
        if (!nexseedByYear[row.school_year]) nexseedByYear[row.school_year] = {};
        if (!nexseedByYear[row.school_year][row.discipline_key]) nexseedByYear[row.school_year][row.discipline_key] = [];
        nexseedByYear[row.school_year][row.discipline_key].push(row.objective);
      }

      setGeneratingStep("A consultar o progresso curricular...");
      const gcProgressByChild: Record<string, Record<string, string[]>> = {};
      const gcAllByChild: Record<string, Record<string, string[]>> = {};
      const manuals = (family ? await fetchChildManuals(family.id) : null) ?? [];
      const manualFocusByChild: Record<string, Record<string, string[]>> = {};
      // P-24: semanas do calendário da família, ou do escolar se não houver
      const planWeeks = weeksFor(weekStart, family ? await fetchFamilyCalendar(family.id) : null);
      // P-18: lida na hora, para o plano seguir a semana acabada de guardar
      weekRoutine = family ? await fetchFamilyRoutine(family.id) : null;
      // P-31: com a Ver Mundo escolhida só para esta semana no Planeador
      weekRoutine = withWeekOutings(weekRoutine, weekOutings);
      // Crianças com currículo carregado ou com um manual (ex.: 5.º ano só com manuais)
      const gcChildren = children.filter(
        (c) => YEAR_MAP[c.school_year] || manuals.some((m) => m.child_id === c.id),
      );
      const ctxPeriods = contextPeriods(weekStart);
      const fbPeriods = fallbackPeriods(weekStart);
      // Conteúdos por dominar do período atual, por criança (para o caso sem marcações)
      const gcCurrentByChild: Record<string, Record<string, string[]>> = {};
      // P-14: conteúdos "em progresso" (por consolidar) e se a semana tem foco no rumo
      const inProgressByChild: Record<string, Record<string, string[]>> = {};
      const hasFocus = new Set<string>();
      // P-09: o que a criança já domina, para a IA ajustar o nível (vem do Fechar a semana)
      const masteredByChild: Record<string, Record<string, string[]>> = {};
      // DASH: temas da semana anterior que não foram dados
      const leftoverByChild: Record<string, Record<string, string[]>> = {};
      // DASH fase 3 (migração 037): temas "com atenção" (3 revisões seguidas) não voltam sozinhos
      const reviewCounts = await fetchReviewCounts(gcChildren.map((c) => c.id));
      await Promise.all(
        gcChildren.map(async (child) => {
          const dbYear = YEAR_MAP[child.school_year];

          const { data: allContents } = dbYear
            ? await supabase
                .from("curriculum_contents")
                .select("id, discipline, content, period, domain, sort_order")
                .eq("school_year", dbYear)
            : { data: [] };

          const { data: progressRows } = await supabase
            .from("child_content_progress")
            .select("content_id, status, updated_at")
            .eq("child_id", child.id);

          const childManuals = manuals.filter((m) => m.child_id === child.id && m.entries.length > 0);
          if (!allContents?.length && childManuals.length === 0) return;

          const progressMap = new Map((progressRows ?? []).map((p) => [p.content_id, p.status]));

          // P-12: sem marcações, o plano parte dos conteúdos desta semana no rumo
          // do ano. Em pausas e semanas de balanço não há foco: usa o período.
          // A "lição seguinte" reparte-se a partir da semana que se está a planear
          const childPlan = buildAnnualPlan((allContents ?? []) as AnnualContent[], planWeeks, childManuals, weekStart);
          const focus = weekFocus(childPlan, weekStart, (id) => progressMap.get(id) === "dominado");
          const manualLines = manualWeekLines(focus);
          if (manualLines.length > 0) manualWeekByChild[child.id] = manualLines;

          // DASH §4: o que não foi dado na semana anterior passa para esta, ao
          // lado do que está a consolidar (mesmo limite de dois por disciplina).
          // Só para quem fecha as semanas (marcou algum tema nos últimos 14 dias).
          const closesWeeks = (progressRows ?? []).some(
            (p) => p.updated_at && Date.now() - new Date(p.updated_at).getTime() < 14 * 24 * 3600 * 1000,
          );
          if (closesWeeks) {
            const prevWeek = planWeekFor(childPlan, new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() - 7));
            for (const c of Object.values(prevWeek?.byDiscipline ?? {}).flat()) {
              if (c.fromManual || progressMap.get(c.id) === "dominado" || progressMap.get(c.id) === "em_progresso") continue;
              const list = ((leftoverByChild[child.id] ??= {})[c.discipline] ??= []);
              if (!list.includes(c.content)) list.push(c.content);
            }
          }
          if (focus) {
            hasFocus.add(child.id);
            gcCurrentByChild[child.id] = Object.fromEntries(
              Object.entries(focus).map(([d, list]) => [d, list.map((c) => c.content)]),
            );
          }

          // I-01: nas disciplinas com manual, a semana segue sempre o manual,
          // mesmo que haja conteúdos do currículo marcados como "em progresso"
          for (const d of new Set(childManuals.map((m) => m.discipline))) {
            const list = focus?.[d]?.filter((c) => c.fromManual);
            if (!list?.length) continue;
            (manualFocusByChild[child.id] ??= {})[d] = list.map((c) => `[manual «${c.domain}»] ${c.content}`);
          }
          const manualDisciplines = new Set(childManuals.map((m) => m.discipline));

          for (const c of allContents ?? []) {
            if (manualDisciplines.has(c.discipline)) continue;
            const status = progressMap.get(c.id) ?? "a_aprender";
            if (status === "dominado") {
              ((masteredByChild[child.id] ??= {})[c.discipline] ??= []).push(c.content);
              continue;
            }
            // P-01: o contexto "por dominar" leva só o período atual e o seguinte
            if (status !== "em_progresso" && !inPeriods(c.period, ctxPeriods)) continue;

            if (!gcAllByChild[child.id]) gcAllByChild[child.id] = {};
            if (!gcAllByChild[child.id][c.discipline]) gcAllByChild[child.id][c.discipline] = [];
            gcAllByChild[child.id][c.discipline].push(c.content);

            if (!focus && inPeriods(c.period, fbPeriods)) {
              if (!gcCurrentByChild[child.id]) gcCurrentByChild[child.id] = {};
              if (!gcCurrentByChild[child.id][c.discipline]) gcCurrentByChild[child.id][c.discipline] = [];
              gcCurrentByChild[child.id][c.discipline].push(c.content);
            }

            if (status === "em_progresso" && isOnHold(status, reviewCounts.byChild[child.id]?.[c.id]?.count)) {
              // com atenção: fica no Rumo do ano, fora do plano
            } else if (status === "em_progresso") {
              ((inProgressByChild[child.id] ??= {})[c.discipline] ??= []).push(c.content);
              if (!gcProgressByChild[child.id]) gcProgressByChild[child.id] = {};
              if (!gcProgressByChild[child.id][c.discipline]) gcProgressByChild[child.id][c.discipline] = [];
              gcProgressByChild[child.id][c.discipline].push(`[em progresso] ${c.content}`);
            }
          }
        })
      );

      // Sem nada marcado como "em progresso": conteúdos desta semana no rumo do
      // ano (P-12) ou, fora das semanas com aulas, o período atual (P-01)
      for (const child of gcChildren) {
        // P-14: semana com foco no rumo → os conteúdos da semana e, por cima, até
        // dois por disciplina que ficaram por consolidar (atraso sem culpa)
        if (hasFocus.has(child.id)) {
          const manualDisciplines = new Set(Object.keys(manualFocusByChild[child.id] ?? {}));
          const focusNoManual = Object.fromEntries(
            Object.entries(gcCurrentByChild[child.id] ?? {}).filter(([d]) => !manualDisciplines.has(d)),
          );
          // DASH fase 3: o que não foi dado volta como [retomar]; o que ficou
          // "precisa de mais" volta como revisão curta [rever] (até 2 por criança)
          const noManual = (src: Record<string, string[]>) =>
            Object.fromEntries(Object.entries(src).filter(([d]) => !manualDisciplines.has(d)));
          gcProgressByChild[child.id] = mergeWeekContents(
            focusNoManual,
            noManual(leftoverByChild[child.id] ?? {}),
            undefined,
            noManual(inProgressByChild[child.id] ?? {}),
          );
          continue;
        }
        if (!gcProgressByChild[child.id] && gcCurrentByChild[child.id]) {
          gcProgressByChild[child.id] = {};
          for (const [discipline, contents] of Object.entries(gcCurrentByChild[child.id])) {
            gcProgressByChild[child.id][discipline] = contents.map((c) => `[a aprender] ${c}`);
          }
        }
      }

      for (const [childId, byDiscipline] of Object.entries(manualFocusByChild)) {
        gcProgressByChild[childId] = { ...(gcProgressByChild[childId] ?? {}), ...byDiscipline };
      }

      for (const [childId, byDiscipline] of Object.entries(masteredByChild)) {
        for (const [d, list] of Object.entries(byDiscipline)) {
          // só onde há conteúdos em foco: o nível serve para calibrar, não para abrir disciplinas
          const target = gcProgressByChild[childId]?.[d];
          if (target?.length) target.push(...list.slice(-3).map((c) => `[já domina] ${c}`));
        }
      }

      setGeneratingStep("A gerar atividades com IA... (pode demorar até um minuto)");
      const items = await generateWithGemini(children, childInterests, fridayActivity, weeklyReadingTheme, nexseedByYear, gcProgressByChild, gcAllByChild, weeklyContent, familyMethodologies, weekRoutine, format(weekStart, "yyyy-MM-dd"));

      setGeneratingStep("A montar o horário...");
      // T-26: se a resposta da IA teve de ser corrigida ao juntar ao horário, fica registado (só contagens)
      const join = getLastJoinReport();
      if (join && (joinHasIssues(join) || (join.manual_fora_do_tema ?? 0) > 0)) track("plan_join_repaired", { ...join });
      setWeekTheme(getLastWeekTheme());
      setPlanItems(items);
      setManualWeek(manualWeekByChild);
      setStep("preview");
      track("plan_generated", {
        source: "ai",
        days_since_registration: registeredAt ? daysSince(registeredAt) : null,
        children_count: children.length,
      });
      notifyEvent("plan_generated");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      // I-58: limite da semana de experiência ou outra semana sem o Família:
      // não se gera com templates; mostra-se a mensagem calma e o plano que já há fica
      if (e instanceof GeminiError && (e.kind === "trial_limit" || e.kind === "familia")) {
        setError(msg);
        setStep("form");
        return;
      }
      console.warn("AI falhou:", msg);
      setGeneratingStep("A usar templates locais...");
      const items = generateWeeklyPlan(children, childInterests, fridayActivity, weeklyReadingTheme, weekRoutine, format(weekStart, "yyyy-MM-dd"));
      setPlanItems(items);
      setManualWeek(manualWeekByChild);
      setStep("preview");
      setNotice("A IA não respondeu desta vez. Preparámos o plano com as atividades-base da NexSeed. Podem usá-lo assim ou gerar de novo daqui a pouco.");
      track("plan_generated", {
        source: "fallback",
        days_since_registration: registeredAt ? daysSince(registeredAt) : null,
        children_count: children.length,
      });
      notifyEvent("plan_generated");
    } finally {
      setGenerating(false);
      setGeneratingStep("");
    }
  };

  // ─── Regeneração inline de UMA atividade (FASE 3.2.1) ───────────────────────
  const [regeneratingKey, setRegeneratingKey] = useState<string | null>(null);

  const handleRegenerateItem = async (item: GeneratedPlanItem) => {
    const child = children.find((c) => c.id === item.child_id);
    if (!child) return;
    const key = planItemKey(item);
    setRegeneratingKey(key);
    setError(null);
    try {
      const patch = await regenerateActivity(child, item, childInterests[item.child_id] ?? [], familyMethodologies);
      // P-27: uma atividade "se houver tempo" continua opcional depois de regenerada
      const keepOptional = isOptional(item) && patch.title && !isOptional({ title: patch.title });
      setPlanItems((prev) =>
        prev.map((i) => (planItemKey(i) === key ? { ...i, ...patch, ...(keepOptional ? { title: OPTIONAL_PREFIX + patch.title } : {}) } : i))
      );
    } catch (e: unknown) {
      setError(errorText(e, "Erro ao regenerar a atividade"));
    } finally {
      setRegeneratingKey(null);
    }
  };

  /** V-31: erro da regra antiga "um plano por semana" (antes da migração 040). */
  const isOldWeekUniqueError = (e: { code?: string; message?: string }) =>
    e.code === "23505" && /weekly_plans_family_id_week_start_key/.test(e.message ?? "");

  const persistPlan = async (): Promise<string> => {
    if (!family) throw new Error("Família não encontrada");

    const weekKey = format(weekStart, "yyyy-MM-dd");
    const planPayload = {
      family_id: family.id,
      week_start: weekKey,
      child_interests: childInterests,
      weekly_content: joinWeeklyContent(weeklyContent, manualWeek),
      friday_activity: fridayActivity || null,
      notes: notes || null,
      reading_theme: weeklyReadingTheme || weekTheme || null,
      status: "generated",
      generated_at: new Date().toISOString(),
    };

    let savedPlanId: string;
    let savedVersion: number;

    if (!isNewGeneration && planId) {
      const { data: plan, error: planErr } = await supabase
        .from("weekly_plans")
        .update(planPayload)
        .eq("id", planId)
        .select("id, version")
        .single();
      if (planErr) throw planErr;
      savedPlanId = plan.id;
      savedVersion = plan.version ?? planVersion;
      track("plan_edited", { items_count: planItems.length });
    } else {
      const { data: versionRows } = await supabase
        .from("weekly_plans")
        .select("version")
        .eq("family_id", family.id)
        .eq("week_start", weekKey)
        .order("version", { ascending: false })
        .limit(1);

      const nextVersion = (versionRows?.[0]?.version ?? 0) + 1;

      const inserted = await supabase
        .from("weekly_plans")
        .insert({ ...planPayload, version: nextVersion })
        .select("id, version")
        .single();
      if (inserted.error && isOldWeekUniqueError(inserted.error)) {
        // V-31: na produção ainda existe a regra antiga "um plano por semana"
        // (a migração 040 tira-a). Até lá, a versão nova substitui a última.
        const { data: latest } = await supabase
          .from("weekly_plans")
          .select("id")
          .eq("family_id", family.id)
          .eq("week_start", weekKey)
          .order("version", { ascending: false })
          .limit(1)
          .single();
        if (!latest) throw inserted.error;
        const { data: plan, error: upErr } = await supabase
          .from("weekly_plans")
          .update(planPayload)
          .eq("id", latest.id)
          .select("id, version")
          .single();
        if (upErr) throw upErr;
        savedPlanId = plan.id;
        savedVersion = plan.version ?? nextVersion - 1;
      } else {
        if (inserted.error) throw inserted.error;
        const plan = inserted.data;
        savedPlanId = plan.id;
        savedVersion = plan.version ?? nextVersion;
        const newEntry = { id: savedPlanId, version: savedVersion, generated_at: planPayload.generated_at };
        setPlanHistory((prev) => [newEntry, ...prev]);
      }
    }

    await supabase.from("weekly_plan_items").delete().eq("plan_id", savedPlanId);
    const itemsToInsert = planItems.map((item) => ({ ...item, plan_id: savedPlanId }));
    const { error: itemsErr } = await supabase.from("weekly_plan_items").insert(itemsToInsert);
    if (itemsErr) throw itemsErr;

    // T-31: só depois de as atividades estarem gravadas é que o plano passa a
    // "guardado" (antes, fechar a app nesse segundo deixava uma versão vazia)
    setPlanId(savedPlanId);
    setPlanVersion(savedVersion);
    setIsNewGeneration(false);
    // Guardado: deixa de haver rascunho e o estado atual passa a ser a referência
    removeDraft(family.id, weekKey);
    baselineRef.current = JSON.stringify({ ...draftState, planId: savedPlanId, isNewGeneration: false });
    setRestoredDraft(false);

    await Promise.all(
      Object.entries(childInterests).map(([childId, interests]) =>
        interests.length > 0
          ? supabase.from("children").update({ interests, updated_at: new Date().toISOString() }).eq("id", childId)
          : Promise.resolve()
      )
    );

    return savedPlanId;
  };

  const handleRestoreVersion = async (targetId: string) => {
    const { data: items } = await supabase
      .from("weekly_plan_items")
      .select("child_id, day_of_week, time_slot, discipline, title, description, materials, is_friday_world, sort_order")
      .eq("plan_id", targetId)
      .order("day_of_week")
      .order("sort_order");

    if (!items?.length) return;

    const targetEntry = planHistory.find((h) => h.id === targetId);
    setPlanId(targetId);
    setPlanVersion(targetEntry?.version ?? 1);
    setIsNewGeneration(false);
    setPlanItems(items as GeneratedPlanItem[]);
  };

  const handleSavePlan = async () => {
    const wasNewGeneration = isNewGeneration;
    setSaving(true);
    setError(null);
    try {
      await persistPlan();
      if (wasNewGeneration) setShowProgressDialog(true);
    } catch (e: unknown) {
      setError(errorText(e, "Erro ao guardar"));
    } finally {
      setSaving(false);
    }
  };

  // P-42 (3 dez): os mesmos PDF para descarregar e para o email. Tudo o que se
  // imprime da semana: horário, guia, mapa das crianças, folha da semana,
  // Financinhas (se houver aulas preparadas) e guia de leitura (se houver episódios).
  type WeekPdf = { kind: "horario" | "guia" | "mapa" | "folha" | "financinhas" | "leitura"; name: string; blob: Blob };
  const buildWeekPDFs = async (include: { folha: boolean }): Promise<WeekPdf[]> => {
    const familyName = family?.name ?? "Família";
    const day = format(weekStart, "yyyy-MM-dd");
    const out: WeekPdf[] = [];

    const { default: SchedulePDFComp } = await import("@/components/pdf/SchedulePDF");
    out.push({ kind: "horario", name: `nexseed-horario-${day}.pdf`, blob: await pdf(
      <SchedulePDFComp children={children} planItems={planItems} weekStart={weekStart} familyName={familyName} extracurriculars={extracurriculars} routine={planRoutine} liturgyOn={!!tradition} />
    ).toBlob() });

    const { default: ActivityGuidePDFComp } = await import("@/components/pdf/ActivityGuidePDF");
    out.push({ kind: "guia", name: `nexseed-guia-${day}.pdf`, blob: await pdf(
      <ActivityGuidePDFComp children={children} planItems={planItems} weekStart={weekStart} familyName={familyName} weekFocus={weekFocusByChild} manualWeek={manualWeek} weekTheme={weeklyReadingTheme || weekTheme} routine={planRoutine} liturgy={weekLiturgy(weekStart, tradition)} catechism={weekCat} />
    ).toBlob() });

    // R-11: o mapa da semana de cada criança
    const { default: ChildWeekMapPDFComp } = await import("@/components/pdf/ChildWeekMapPDF");
    out.push({ kind: "mapa", name: `nexseed-mapa-criancas-${day}.pdf`, blob: await pdf(
      <ChildWeekMapPDFComp children={children} planItems={planItems} weekStart={weekStart} interestsByChild={childInterests} weekTheme={weekTheme || weeklyReadingTheme} />
    ).toBlob() });

    // R-07: a folha compacta da semana
    if (include.folha) {
      const { default: WeekSheetPDFComp } = await import("@/components/pdf/WeekSheetPDF");
      out.push({ kind: "folha", name: `nexseed-folha-${day}.pdf`, blob: await pdf(
        <WeekSheetPDFComp children={children} planItems={planItems} weekStart={weekStart} familyName={familyName} hours={showsHours(routine)} routine={planRoutine} />
      ).toBlob() });
    }

    // I-21: Financinhas da semana, só com aulas preparadas
    const finEntries = finSessions.filter((s) => s.lesson).map((s) => {
      const l = finData.lessons.find((x) => x.id === s.lesson!.id)!;
      return {
        childName: children.find((c) => c.id === s.childId)?.name ?? "",
        weekdayLabel: s.weekdayLabel,
        title: l.title ?? "Sessão da semana",
        adultGuide: l.adult_guide_md, quiz: l.quiz_md, activities: l.activities_md, challenge: l.challenge_md,
      };
    });
    if (finEntries.length > 0) {
      const { default: FinPDF } = await import("@/components/pdf/FinancinhasWeekPDF");
      out.push({ kind: "financinhas", name: `nexseed-financinhas-${day}.pdf`, blob: await pdf(<FinPDF entries={finEntries} weekStart={weekStart} />).toBlob() });
    }

    // Guia de Leitura — só se existirem episódios
    if (planItems.some((i) => i.discipline === "reading")) {
      const { default: ReadingGuidePDFComp } = await import("@/components/pdf/ReadingGuidePDF");
      out.push({ kind: "leitura", name: `nexseed-leitura-${day}.pdf`, blob: await pdf(
        <ReadingGuidePDFComp children={children} planItems={planItems} weekStart={weekStart} familyName={familyName} />
      ).toBlob() });
    }
    return out;
  };

  const handleDownloadPDFs = async () => {
    for (const f of await buildWeekPDFs({ folha: false })) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(f.blob);
      a.download = f.name;
      a.click();
    }
  };

  // R-07: uma folha compacta para imprimir; o detalhe fica no Guia, em digital
  const handleDownloadCompact = async () => {
    const { default: WeekSheetPDFComp } = await import("@/components/pdf/WeekSheetPDF");
    const blob = await pdf(
      <WeekSheetPDFComp children={children} planItems={planItems} weekStart={weekStart} familyName={family?.name ?? ""} hours={showsHours(routine)} routine={planRoutine} />
    ).toBlob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `nexseed-folha-${format(weekStart, "yyyy-MM-dd")}.pdf`;
    a.click();
  };

  const handleSendEmail = async () => {
    if (!family) return;
    setSending(true);
    setError(null);
    try {
      const { error: sessionErr } = await supabase.auth.refreshSession();
      if (sessionErr) throw new Error("Sessão expirada. Por favor recarrega a página.");

      const savedPlanId = planId ?? await persistPlan();
      const toBase64 = (blob: Blob): Promise<string> =>
        new Promise((res) => {
          const reader = new FileReader();
          reader.onload = () => res((reader.result as string).split(",")[1]);
          reader.readAsDataURL(blob);
        });
      // P-42: todos os PDF da semana. A família e os destinatários vêm do login, no servidor.
      const files = await buildWeekPDFs({ folha: true });
      const attachments = await Promise.all(files.map(async (f) => ({ kind: f.kind, filename: f.name, content: await toBase64(f.blob) })));

      const { error: fnErr } = await supabase.functions.invoke("send-weekly-plan", {
        body: { weekLabel: formatWeekRange(weekStart), attachments },
      });

      if (fnErr) {
        let detail = fnErr.message;
        try {
          const body = await (fnErr as unknown as { context: Response }).context.json();
          detail = body?.error ?? JSON.stringify(body);
        } catch {
          try {
            detail = await (fnErr as unknown as { context: Response }).context.text();
          } catch { /* usa mensagem original */ }
        }
        throw new Error(detail);
      }

      await supabase
        .from("weekly_plans")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", savedPlanId);

      track("plan_emailed", {});
      setSent(true);
    } catch (e: unknown) {
      setError(errorText(e, "Erro ao enviar email"));
    } finally {
      setSending(false);
    }
  };

  if (childrenLoading || loadingExisting) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Planeador Semanal</h1>
          <p className="text-muted-foreground mt-1">
            {children.length === 0
              ? "O plano da semana, feito para cada criança."
              : step === "form"
              ? (planId
                ? "Esta semana já tem plano. Ajustem o que quiserem e gerem uma versão nova; a anterior fica guardada."
                : "Ainda não há plano para esta semana. Escolham os interesses e gerem-no: demora cerca de um minuto.")
              : `${unsaved ? "Plano por guardar" : "Plano guardado"} · ${formatWeekRange(weekStart)}`}
          </p>
        </div>

        {/* I-55: ideias para a semana (navegação nova) */}
        <IdeasForWeekLink />
        {/* I-04: o plano de outra semana (fora da semana de experiência) faz parte do Família */}
        <ConversionCard where="planeador" requestedWeek={format(weekStart, "yyyy-MM-dd")} />
        {/* I-58: convites curtos depois do 1.º plano (arranque curto) */}
        {step === "preview" && <FirstPlanInvites onAdjust={() => setStep("form")} />}

        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 border border-destructive/30 p-3 text-sm text-destructive">
            {error}
          </div>
        )}
        {notice && (
          <div role="status" className="rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
            {notice}
          </div>
        )}

        {children.length === 0 ? (
          // M2: sem crianças não há plano; diz-se porquê e o que fazer
          <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center space-y-3">
            <Users className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
            <h2 className="font-heading text-lg font-semibold text-foreground">Ainda não há crianças</h2>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              O plano da semana faz-se a partir de cada criança: o ano, os interesses e o ritmo. Acrescentem a primeira e voltem aqui.
            </p>
            <Button asChild>
              <Link to="/children">Acrescentar uma criança</Link>
            </Button>
          </div>
        ) : step === "form" ? (
          <PlannerForm
            children={children}
            childInterests={childInterests}
            onChildInterestsChange={(childId, tags) =>
              setChildInterests((prev) => ({ ...prev, [childId]: tags }))
            }
            weeklyContent={weeklyContent}
            onWeeklyContentChange={(childId, discipline, value) =>
              setWeeklyContent((prev) => ({
                ...prev,
                [childId]: { ...(prev[childId] ?? {}), [discipline]: value },
              }))
            }
            fridayActivity={fridayActivity}
            onFridayActivityChange={setFridayActivity}
            weekOutings={weekOutings}
            onWeekOutingsChange={setWeekOutings}
            weeklyReadingTheme={weeklyReadingTheme}
            onWeeklyReadingThemeChange={setWeeklyReadingTheme}
            notes={notes}
            onNotesChange={setNotes}
            weekStart={weekStart}
            onPrevWeek={goToPrevWeek}
            onNextWeek={goToNextWeek}
            generating={generating}
            generatingStep={generatingStep}
            childrenWithoutFocus={childrenWithoutFocus}
            weekFocusByChild={weekFocusByChild}
            routine={routine}
            liturgy={weekLiturgy(weekStart, tradition)}
            catechism={weekCat}
            onGenerate={handleGeneratePlan}
          />
        ) : (
          <div className="space-y-6">
            <PlanActions
              financinhas={finOn}
              planId={planId}
              unsaved={unsaved}
              saving={saving}
              sending={sending}
              sent={sent}
              onBack={() => setStep("form")}
              onSave={handleSavePlan}
              onDownload={handleDownloadPDFs}
              onDownloadCompact={handleDownloadCompact}
              onSendEmail={handleSendEmail}
            />


            {(isNewGeneration || restoredDraft) && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
                <span className="flex-1 text-foreground">
                  {restoredDraft
                    ? "Recuperámos o plano que estavam a preparar. Ainda não está guardado."
                    : "Este plano ainda não está guardado. Se saírem da página, fica à vossa espera neste dispositivo."}
                </span>
                {restoredDraft && (
                  <Button size="sm" variant="ghost" onClick={discardDraft}>Descartar</Button>
                )}
              </div>
            )}

            <div data-tour="plano-versoes">
              <VersionBadge
                version={planVersion}
                history={planHistory}
                isUnsaved={isNewGeneration && !planId}
                onRestore={handleRestoreVersion}
              />
            </div>

            <ExtracurricularsCard
              extracurriculars={extracurriculars}
              children={children}
            />

            <FinancinhasWeekCard
              sessions={finSessions}
              names={Object.fromEntries(children.map((c) => [c.id, c.name]))}
            />

            <PlanPreview
              children={children}
              planItems={planItems}
              weekTheme={weeklyReadingTheme || weekTheme}
              onRegenerateItem={handleRegenerateItem}
              regeneratingKey={regeneratingKey}
              hours={showsHours(routine)}
              manualWeek={manualWeek}
              routine={planRoutine}
              fixedItems={getFixedScheduleBlocks(children, planRoutine).map((b) =>
                tradition && b.title === "Ritual de Chegada" ? { ...b, title: "Orações e liturgia" } : b)}
            />
          </div>
        )}
      </div>

      {/* P-19/P-20: antes da semana nova, como correu a anterior (tema a tema) */}
      <WeekCloseDialog
        open={showProgressDialog}
        onClose={() => setShowProgressDialog(false)}
        familyChildren={children}
        date={new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() - 7)}
        title="Antes da semana nova: como correu a anterior?"
      />
    </AppLayout>
  );
}
