// P-46 (5 dez 2026): o Rumo do ano num só separador, com duas vistas sobre a
// mesma lista de conteúdos: Calendário (períodos e semanas) e Áreas
// (disciplinas e estados). As vistas são sub-rotas, para o "voltar" do browser
// e os links funcionarem; a criança escolhida vai no endereço e mantém-se ao
// mudar de vista. Só a vista ativa é montada.
import { useEffect } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import { CalendarRange, LayoutList, Map as MapIcon, Users } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useChildren } from "@/hooks/useChildren";
import { useAnnualPlans } from "@/hooks/useAnnualPlan";
import CalendarView from "@/components/rumo/CalendarView";
import AreasView from "@/components/rumo/AreasView";
import RhythmBanner from "@/components/rumo/RhythmBanner";
import {
  FAMILY, isRumoView, lastRumoView, legacyAreasTarget, rememberRumoView, rumoPath,
  RUMO_VIEW_LABEL, RUMO_VIEWS, type RumoView,
} from "@/lib/rumo";
import { cn } from "@/lib/utils";

const VIEW_ICON: Record<RumoView, typeof CalendarRange> = { calendario: CalendarRange, areas: LayoutList };
const VIEW_HINT: Record<RumoView, string> = {
  calendario: "O ano por períodos e semanas: o que dar em cada altura.",
  areas: "Por disciplina: cada conteúdo e o seu estado (a aprender, em progresso, dominado).",
};

/** /roteiro-anual → a última vista usada neste dispositivo, com os parâmetros. */
export function RumoIndex() {
  const { search } = useLocation();
  return <Navigate to={rumoPath(lastRumoView(), search)} replace />;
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
  const { plans } = useAnnualPlans(children, new Date());
  const view: RumoView | null = isRumoView(vista) ? vista : null;

  useEffect(() => { if (view) rememberRumoView(view); }, [view]);

  if (!view) return <Navigate to={rumoPath("calendario", params.toString())} replace />;

  const withPlan = children.filter((c) => plans[c.id]);
  const chosen = params.get("crianca") ?? "";
  const familyAllowed = view === "calendario" && withPlan.length > 1;
  // Sem escolha: a primeira criança com rumo (como antes); "A família" só no Calendário
  const selectedId = chosen === FAMILY
    ? (familyAllowed ? FAMILY : (withPlan[0] ?? children[0])?.id ?? "")
    : (children.find((c) => c.id === chosen) ?? withPlan[0] ?? children[0])?.id ?? "";
  const setChild = (id: string) => {
    const next = new URLSearchParams(params);
    next.set("crianca", id);
    next.delete("disciplina");
    setParams(next, { replace: true });
  };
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
          {children.length > 1 && selectedId && (
            <Select value={selectedId} onValueChange={setChild}>
              <SelectTrigger className="w-full sm:w-[200px]" aria-label="Criança">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {familyAllowed && (
                  <SelectItem value={FAMILY}>
                    <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" aria-hidden /> A família</span>
                  </SelectItem>
                )}
                {children.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
        </div>

        <RhythmBanner />

        <nav aria-label="Vistas do Rumo do ano" className="flex gap-1 rounded-xl bg-muted/60 p-1" data-tour="rumo-vistas">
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

        {view === "calendario"
          ? <CalendarView selectedId={selectedId} />
          : <AreasView selectedId={selectedId} />}
      </div>
    </AppLayout>
  );
}
