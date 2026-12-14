// P-46 (5 dez 2026): o Rumo do ano num só separador, com duas vistas sobre a
// mesma lista de conteúdos: Calendário (períodos e semanas) e Áreas
// (disciplinas e estados). As vistas são sub-rotas, para o "voltar" do browser
// e os links funcionarem; a criança escolhida vai no endereço e mantém-se ao
// mudar de vista. Só a vista ativa é montada.
import { useEffect, useRef } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CalendarRange, LayoutList, Lightbulb, Map as MapIcon, Users } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { useChildren } from "@/hooks/useChildren";
import { useAnnualPlans } from "@/hooks/useAnnualPlan";
import CalendarView from "@/components/rumo/CalendarView";
import AreasView from "@/components/rumo/AreasView";
import RhythmBanner from "@/components/rumo/RhythmBanner";
import { ContentPanelProvider } from "@/components/rumo/ContentPanel";
import SchoolYearScopeNotice, { hasCurriculum } from "@/components/SchoolYearScopeNotice";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import CoverageBlock from "@/components/rumo/CoverageBlock";
import {
  FAMILY, isRumoView, lastRumoChild, lastRumoView, rememberRumoChild, selectRumoChild, toRumoOrigin, legacyAreasTarget, rememberRumoView, rumoPath,
  RUMO_VIEW_LABEL, RUMO_VIEWS, type RumoView,
} from "@/lib/rumo";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";

const VIEW_ICON: Record<RumoView, typeof CalendarRange> = { calendario: CalendarRange, areas: LayoutList };
const VIEW_HINT: Record<RumoView, string> = {
  calendario: "O ano por períodos e semanas: o que dar em cada altura.",
  areas: "Por disciplina: cada conteúdo e o seu estado (a aprender, em progresso, dominado).",
};

/** /roteiro-anual → a última vista usada neste dispositivo, com os parâmetros. */
export function RumoIndex() {
  const { search, state } = useLocation();
  return <Navigate to={rumoPath(lastRumoView(), search)} replace state={state} />;
}

/** /learning-areas e /curriculum (endereços antigos) → vista Áreas. */
export function LegacyAreasRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={legacyAreasTarget(search, hash)} replace />;
}

export default function RumoDoAno() {
  const { vista } = useParams<{ vista: string }>();
  const [params, setParams] = useSearchParams();
  const { children } = useChildren();
  const { plans, progress, isLoading } = useAnnualPlans(children, new Date());
  const view: RumoView | null = isRumoView(vista) ? vista : null;

  useEffect(() => { if (view) rememberRumoView(view); }, [view]);

  // Analytics (P-46): uma contagem por abertura de vista, com a origem
  // (menu, inicio, email, redirect, link). Só a vista e a origem; nada das crianças.
  const location = useLocation();
  const navigate = useNavigate();
  const counted = useRef<string | null>(null);
  useEffect(() => {
    if (!view || counted.current === view) return;
    const switched = counted.current !== null; // trocou de separador dentro da página
    counted.current = view;
    const fromMenu = (location.state as { from?: string } | null)?.from === "menu";
    const origem = switched ? "vista" : params.get("origem") ? toRumoOrigin(params.get("origem")) : fromMenu ? "menu" : "link";
    track("rumo_opened", { vista: view, origem });
    if (params.get("origem")) {
      // Tira a origem (conta-se uma vez) sem perder a âncora dos links antigos
      const next = new URLSearchParams(params);
      next.delete("origem");
      const q = next.toString();
      navigate({ search: q ? `?${q}` : "", hash: location.hash }, { replace: true, state: location.state });
    }
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!view) return <Navigate to={rumoPath("calendario", params.toString())} replace />;

  const withPlan = children.filter((c) => plans[c.id]);
  const chosen = params.get("crianca") ?? "";
  const familyAllowed = view === "calendario" && withPlan.length > 1;
  // Sem escolha: a primeira criança com rumo; "A família" só no Calendário e,
  // nas Áreas, a última criança individual escolhida aqui (P-46 fase 4)
  const selectedId = selectRumoChild({
    chosen, view, childIds: children.map((c) => c.id), withPlanIds: withPlan.map((c) => c.id), lastChild: lastRumoChild(),
  });
  const setChild = (id: string) => {
    rememberRumoChild(id);
    const next = new URLSearchParams(params);
    next.set("crianca", id);
    next.delete("disciplina");
    setParams(next, { replace: true });
  };
  const child = selectedId !== FAMILY ? children.find((c) => c.id === selectedId) : undefined;
  const nothingMarked = !!child && !Object.values(progress[child.id] ?? {}).some((st) => st !== "a_aprender");
  // Os separadores levam a criança e o resto, menos a origem (conta-se uma vez)
  const carry = new URLSearchParams(params);
  carry.delete("origem");

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <h1 className="flex items-center gap-2 font-heading text-3xl font-bold text-foreground">
              <MapIcon className="h-7 w-7 text-primary" aria-hidden /> Rumo do ano
            </h1>
            <p className="mt-1 text-muted-foreground">
              O que dar ao longo do ano e o que já ficou aprendido, para cada criança. O plano semanal segue este rumo.
            </p>
          </div>
        </div>

        {/* Nota do Elton (P-52): para quem é este rumo, em destaque, no computador e no telemóvel */}
        {selectedId && (
          <section aria-label="Para quem" className="rounded-2xl border-2 border-primary/40 bg-primary/5 p-3 sm:p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-semibold text-foreground">Para quem:</span>
              {children.length > 1 ? (
                <div role="group" aria-label="Escolher a criança" className="flex flex-wrap gap-2">
                  {familyAllowed && (
                    <button type="button" aria-pressed={selectedId === FAMILY} onClick={() => setChild(FAMILY)}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-base font-semibold transition-colors ${selectedId === FAMILY ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"}`}>
                      <Users className="h-4 w-4" aria-hidden /> A família
                    </button>
                  )}
                  {children.map((c) => (
                    <button key={c.id} type="button" aria-pressed={selectedId === c.id} onClick={() => setChild(c.id)}
                      className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 py-2 text-base font-semibold transition-colors ${selectedId === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-accent"}`}>
                      {c.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-foreground" data-testid="rumo-para-quem">
              {selectedId === FAMILY ? "A família" : children.find((c) => c.id === selectedId)?.name}
              {selectedId !== FAMILY && children.find((c) => c.id === selectedId)?.school_year && (
                <span className="ml-2 text-base font-medium text-muted-foreground">· {children.find((c) => c.id === selectedId)!.school_year}</span>
              )}
            </p>
          </section>
        )}

        <RhythmBanner />

        <div className="flex items-center gap-1">
        <nav aria-label="Vistas do Rumo do ano" className="flex flex-1 gap-1 rounded-xl bg-muted/60 p-1" data-tour="rumo-vistas">
          {RUMO_VIEWS.map((v) => {
            const Icon = VIEW_ICON[v];
            const active = v === view;
            return (
              <Link
                key={v} to={rumoPath(v, carry.toString())} aria-current={active ? "page" : undefined}
                title={VIEW_HINT[v]}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden /> {RUMO_VIEW_LABEL[v]}
              </Link>
            );
          })}
        </nav>
        <InfoTip label="Vistas do Rumo do ano">
          Duas formas de ver a mesma lista: o Calendário mostra o ano por períodos e semanas; as Áreas, cada disciplina com o estado de cada conteúdo. Marcar numa vista vê-se logo na outra.
        </InfoTip>
        </div>

        {/* Estados vazios, sem culpa (P-46 fase 2) */}
        {!isLoading && child && !child.school_year && (
          <div className="rounded-xl border border-dashed p-5 text-center">
            <p className="font-semibold text-foreground">{child.name} ainda não tem rumo</p>
            <p className="mt-1 text-sm text-muted-foreground">O rumo nasce do ano escolar. Indiquem-no na ficha da criança e a NexSeed reparte o ano por semanas.</p>
            <Button asChild size="sm" className="mt-3"><Link to="/children">Abrir a ficha da criança</Link></Button>
          </div>
        )}
        {!isLoading && child && <SchoolYearScopeNotice schoolYear={child.school_year} />}
        {!isLoading && child && plans[child.id] && nothingMarked && (
          <p className="flex items-start gap-2 rounded-xl bg-primary/5 px-4 py-3 text-sm text-foreground/80">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>
              Ainda não marcaram nada. Marcar o que já deram faz o plano semanal acertar melhor: toquem numa matéria, no
              Calendário ou nas Áreas, ou usem "Fechar a semana" à sexta.
            </span>
          </p>
        )}

        {/* P-46 fase 4: cobertura na vista Áreas (fora do âmbito: só o aviso acima) */}
        {view === "areas" && !isLoading && child && hasCurriculum(child.school_year) && (
          <CoverageBlock child={child} statuses={progress[child.id]} />
        )}

        <ContentPanelProvider childId={selectedId && selectedId !== FAMILY ? selectedId : null}>
          {view === "calendario"
            ? <CalendarView selectedId={selectedId} />
            : <AreasView selectedId={selectedId} />}
        </ContentPanelProvider>
      </div>
    </AppLayout>
  );
}
