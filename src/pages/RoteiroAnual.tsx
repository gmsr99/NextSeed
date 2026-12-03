// Rumo do ano (P-13 fase 1): o ano letivo semana a semana, calculado a partir
// do currículo. A família vê o ano inteiro de uma vez e o plano semanal segue
// este rumo, sem lhe perguntar o que quer ensinar (doc 10, INS-14).
import { createContext, useContext, useState } from "react";
import { Link } from "react-router-dom";
import { Map as MapIcon, CheckCircle2, Circle, Clock, CalendarDays, Sparkles, BookMarked, Download, Users } from "lucide-react";
import { motion } from "framer-motion";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { yearOverview } from "@/lib/yearOverview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useChildren } from "@/hooks/useChildren";
import { useAnnualPlans } from "@/hooks/useAnnualPlan";
import ManualsCard from "@/components/ManualsCard";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import WeekCloseDialog from "@/components/WeekCloseDialog";
import { paceUntil } from "@/lib/weekClose";
import FamilyCalendarCard from "@/components/FamilyCalendarCard";
import FamilyRoutineCard from "@/components/FamilyRoutineCard";
import { GC_DISCIPLINE_LABELS } from "@/lib/gcConstants";
import {
  planWeekFor, weekFocus, formatWeekShort, mondayOf, manualLabel,
  type AnnualContent, type AnnualPlan, type Period, type PlanWeek,
} from "@/lib/annualPlan";
import { familyYear, togetherWeeks, type FamilyWeekRow } from "@/lib/familyYear";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useReviewCounts } from "@/hooks/useReviewCounts";
import { isOnHold, REVIEW_HOLD_AFTER } from "@/lib/dashboard";

const PERIOD_LABELS: Record<Period, string> = { "1": "1.º período", "2": "2.º período", "3": "3.º período" };
const PERIODS: Period[] = ["1", "2", "3"];

type Status = Record<string, string>;

function StatusIcon({ status }: { status?: string }) {
  if (status === "dominado") return <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />;
  if (status === "em_progresso") return <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />;
  return <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />;
}

/**
 * Nota do Elton (29 nov): a mãe marca no Rumo do ano as matérias que já deu.
 * Só na vista de uma criança; tocar no círculo alterna entre "já demos"
 * (dominado) e "por dar". Os manuais marcam-se em "Já demos", no cartão dos manuais.
 */
const MarkContext = createContext<((c: AnnualContent, status?: string) => void) | null>(null);

function ContentList({ items, status }: { items: AnnualContent[]; status: Status }) {
  const mark = useContext(MarkContext);
  return (
    <ul className="space-y-1">
      {items.map((c) => (
        <li key={c.id} className="flex gap-2 text-sm">
          {c.fromManual
            ? <BookMarked className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/60" />
            : mark
              ? (
                <button
                  type="button"
                  onClick={() => mark(c, status[c.id])}
                  className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={status[c.id] === "dominado" ? `Voltar a pôr por dar: ${c.content}` : `Já demos: ${c.content}`}
                  title={status[c.id] === "dominado" ? "Já demos (toca para desfazer)" : "Toca para marcar que já deram"}
                >
                  <StatusIcon status={status[c.id]} />
                </button>
              )
              : <StatusIcon status={status[c.id]} />}
          <span className={cn(status[c.id] === "dominado" && "text-muted-foreground line-through decoration-muted-foreground/40")}>
            {c.content}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Disciplines({ byDiscipline, status }: { byDiscipline: Record<string, AnnualContent[]>; status: Status }) {
  return (
    <div className="space-y-3">
      {Object.entries(byDiscipline).map(([d, items]) => (
        <div key={d}>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {GC_DISCIPLINE_LABELS[d] ?? d}
            {items[0]?.fromManual && <span className="font-normal normal-case tracking-normal"> · {manualLabel(items)}</span>}
          </p>
          <ContentList items={items} status={status} />
        </div>
      ))}
    </div>
  );
}

function WeekRow({ week, isCurrent, isPast, status }: { week: PlanWeek; isCurrent: boolean; isPast: boolean; status: Status }) {
  const hasContents = Object.keys(week.byDiscipline).length > 0;
  return (
    <div
      id={isCurrent ? "semana-atual" : undefined}
      className={cn(
        "rounded-xl border p-4 sm:flex sm:gap-5",
        isCurrent ? "border-primary/50 bg-primary/5 ring-1 ring-primary/30" : "border-border/60 bg-card",
        isPast && "opacity-70",
      )}
    >
      <div className="mb-2 flex items-baseline gap-2 sm:mb-0 sm:w-28 sm:shrink-0 sm:flex-col sm:gap-0.5">
        <p className="font-heading font-semibold text-foreground">Semana {week.number}</p>
        <p className="text-xs text-muted-foreground">{formatWeekShort(week.monday)}</p>
        {isCurrent && <Badge className="sm:mt-1">Esta semana</Badge>}
      </div>
      <div className="min-w-0 flex-1">
        {week.isReview ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Semana de balanço.</span> Sem conteúdos novos: rever o que
            ficou menos seguro e escolher o que entra no portefólio.
          </p>
        ) : hasContents ? (
          <Disciplines byDiscipline={week.byDiscipline} status={status} />
        ) : (
          <p className="text-sm text-muted-foreground">Semana para consolidar o que já foi trabalhado.</p>
        )}
      </div>
    </div>
  );
}

/** P-35: o ano de relance, por disciplina e período. Um toque abre a lista completa. */
function YearOverview({ plan, status, onOpen }: { plan: AnnualPlan; status: Status; onOpen: () => void }) {
  const rows = yearOverview(plan, status);
  return (
    <div className="overflow-x-auto rounded-xl border border-border/60 bg-card">
      <table className="w-full min-w-[36rem] text-sm">
        <thead>
          <tr className="border-b border-border/60 text-left">
            <th className="p-3 font-medium text-muted-foreground">Disciplina</th>
            {PERIODS.map((p) => <th key={p} className="p-3 font-medium text-muted-foreground">{PERIOD_LABELS[p]}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.discipline} className="border-b border-border/40 align-top last:border-0">
              <th scope="row" className="p-3 text-left font-semibold text-foreground">
                {GC_DISCIPLINE_LABELS[r.discipline] ?? r.discipline}
                {r.manual && <span className="block text-xs font-normal text-muted-foreground">pelo manual</span>}
                {r.yearRound > 0 && <span className="block text-xs font-normal text-muted-foreground">+{r.yearRound} ao longo do ano</span>}
              </th>
              {PERIODS.map((p) => {
                const cell = r.periods[p];
                return (
                  <td key={p} className="p-3">
                    {cell.total === 0 ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <button type="button" onClick={onOpen} className="w-full rounded-lg p-1 text-left hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <span className="font-medium">{cell.total} {cell.total === 1 ? "tema" : "temas"}</span>
                        {cell.done > 0 && <span className="text-emerald-600"> · {cell.done} {cell.done === 1 ? "dado" : "dados"}</span>}
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {cell.first.join(" · ")}{cell.total > cell.first.length ? " …" : ""}
                        </span>
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ByDiscipline({ plan, status }: { plan: AnnualPlan; status: Status }) {
  const disciplines = [...new Set([
    ...plan.weeks.flatMap((w) => Object.keys(w.byDiscipline)),
    ...Object.keys(plan.yearRound),
  ])].sort();
  return (
    <div className="space-y-4">
      {disciplines.map((d) => (
        <Card key={d} className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-base">{GC_DISCIPLINE_LABELS[d] ?? d}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {PERIODS.map((p) => {
              const items = plan.weeks.filter((w) => w.period === p).flatMap((w) => w.byDiscipline[d] ?? []);
              if (items.length === 0) return null;
              return (
                <div key={p}>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{PERIOD_LABELS[p]}</p>
                  <ContentList items={items} status={status} />
                </div>
              );
            })}
            {plan.yearRound[d]?.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ao longo do ano</p>
                <ContentList items={plan.yearRound[d]} status={status} />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

const FAMILY = "__familia__";

/** P-24: as crianças lado a lado, semana a semana, com o que podem fazer juntas. */
function FamilyWeekCard({ row, isCurrent, isPast, progress }: {
  row: FamilyWeekRow; isCurrent: boolean; isPast: boolean; progress: Record<string, Status>;
}) {
  return (
    <div
      id={isCurrent ? "semana-atual" : undefined}
      className={cn(
        "rounded-xl border p-4",
        isCurrent ? "border-primary/50 bg-primary/5 ring-1 ring-primary/30" : "border-border/60 bg-card",
        isPast && "opacity-70",
      )}
    >
      <div className="mb-3 flex flex-wrap items-baseline gap-2">
        <p className="font-heading font-semibold text-foreground">Semana {row.number}</p>
        <p className="text-xs text-muted-foreground">{formatWeekShort(row.monday)}</p>
        {isCurrent && <Badge>Esta semana</Badge>}
      </div>
      {row.isReview ? (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Semana de balanço.</span> Sem conteúdos novos para ninguém: rever
          em conjunto e escolher o que entra no portefólio de cada um.
        </p>
      ) : (
        <>
          {row.together.length > 0 && (
            <div className="mb-3 rounded-lg bg-primary/10 px-3 py-2 text-sm">
              <span className="font-medium text-foreground">Para fazerem juntos: </span>
              {row.together.map((t, i) => (
                <span key={t.discipline}>
                  {i > 0 && " · "}
                  {GC_DISCIPLINE_LABELS[t.discipline] ?? t.discipline}
                  {t.sharedDomains.length > 0 && <span className="text-muted-foreground"> ({t.sharedDomains.join(", ")})</span>}
                </span>
              ))}
              <p className="mt-0.5 text-xs text-muted-foreground">Um tema para todos; cada um faz a parte do seu ano.</p>
            </div>
          )}
          <div className={cn("grid gap-4", row.perChild.length > 1 && "sm:grid-cols-2")}>
            {row.perChild.map((c) => (
              <div key={c.id} className="min-w-0">
                <p className="mb-1.5 text-sm font-semibold text-foreground">{c.name}</p>
                {Object.keys(c.byDiscipline).length > 0
                  ? <Disciplines byDiscipline={c.byDiscipline} status={progress[c.id] ?? {}} />
                  : <p className="text-sm text-muted-foreground">Semana para consolidar.</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FamilyYearView({ rows, progress, currentMonday }: {
  rows: FamilyWeekRow[]; progress: Record<string, Status>; currentMonday: number;
}) {
  const n = togetherWeeks(rows);
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        {n > 0
          ? `Em ${n} das ${rows.length} semanas há uma disciplina que podem trabalhar juntos (Estudo do Meio, Artes ou Formação Pessoal e Social). Português e Matemática ficam no nível de cada um.`
          : "As crianças têm rumos diferentes este ano: cada uma segue o seu. Português e Matemática ficam sempre no nível de cada um."}
      </p>
      {PERIODS.map((p) => {
        const weeks = rows.filter((w) => w.period === p);
        if (weeks.length === 0) return null;
        return (
          <section key={p} className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              {PERIOD_LABELS[p]}{" "}
              <span className="text-sm font-normal text-muted-foreground">{weeks.length} semanas</span>
            </h2>
            {weeks.map((w) => (
              <FamilyWeekCard
                key={w.monday.getTime()}
                row={w}
                progress={progress}
                isCurrent={w.monday.getTime() === currentMonday}
                isPast={w.monday.getTime() < currentMonday}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}

/** DASH fase 3: temas que voltaram 3 vezes e ainda precisam de mais (migração 037). */
function OnHoldLine({ childId, plan, status, counts }: {
  childId: string; plan: AnnualPlan; status: Status; counts: Record<string, { status: string; count: number }>;
}) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const all = [...plan.weeks.flatMap((w) => Object.values(w.byDiscipline).flat()), ...Object.values(plan.yearRound).flat()];
  const held = all.filter((c, i, arr) => arr.findIndex((x) => x.id === c.id) === i && isOnHold(status[c.id], counts[c.id]?.count));
  if (held.length === 0) return null;
  const again = async (contentId: string) => {
    setBusy(contentId);
    try {
      await supabase.from("child_content_progress").update({ review_count: 0 }).eq("child_id", childId).eq("content_id", contentId);
      await qc.invalidateQueries({ queryKey: ["review-counts"] });
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="mb-2 rounded-md bg-muted/50 px-2.5 py-2 text-xs">
      <p className="text-foreground"><span className="font-medium">Com atenção</span><InfoTip label="Com atenção">"Voltar a propor" recomeça a contagem: o tema pode voltar às revisões curtas do plano.</InfoTip>: voltaram {REVIEW_HOLD_AFTER} vezes e ainda pedem mais. Deixaram de voltar sozinhos; experimentem outra abordagem (material concreto, outra explicação, ou uma pausa de umas semanas).</p>
      <ul className="mt-1 space-y-0.5">
        {held.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-2">
            <span className="flex-1 text-muted-foreground">{GC_DISCIPLINE_LABELS[c.discipline] ?? c.discipline} · {c.content}</span>
            <button type="button" className="text-primary hover:underline disabled:opacity-50" disabled={busy === c.id} onClick={() => again(c.id)}>
              Voltar a propor
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** P-14: "estou no ritmo certo?" — só conta o currículo das semanas que já passaram. */
function PaceLine({ plan, status }: { plan?: AnnualPlan; status: Status }) {
  if (!plan) return null;
  const pace = paceUntil(plan, new Date(), status);
  if (pace.planned === 0) return null;
  const marked = pace.mastered + pace.inProgress;
  return (
    <p className="mb-2 text-xs text-muted-foreground">
      {marked === 0
        ? `Até aqui, o rumo previa ${pace.planned} conteúdos. Usa "Fechar a semana" para marcar o que já ficou aprendido.`
        : `Até aqui: ${pace.mastered} de ${pace.planned} conteúdos aprendidos${pace.inProgress ? `, ${pace.inProgress} a retomar` : ""}. O que falta volta nas próximas semanas, sem pressa.`}
    </p>
  );
}

export default function RoteiroAnual() {
  const { children } = useChildren();
  const today = new Date();
  const { plans, progress, isLoading } = useAnnualPlans(children, today);
  const [selectedId, setSelectedId] = useState<string>("");
  const [tab, setTab] = useState<string>("ano");
  const [closing, setClosing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { family } = useAuth();
  const { toast } = useToast();

  // P-24: PDF do ano da criança escolhida (o módulo de PDF só é carregado aqui)
  const downloadYear = async () => {
    if (!plan || !selected) return;
    setDownloading(true);
    try {
      const [{ pdf }, { default: AnnualPlanPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/pdf/AnnualPlanPDF"),
      ]);
      const blob = await pdf(
        <AnnualPlanPDF plan={plan} childName={selected.name} schoolYear={selected.school_year} familyName={family?.name ?? ""} />,
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "nexseed-rumo-do-ano.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const withPlan = children.filter((c) => plans[c.id]);
  const familyView = selectedId === FAMILY && withPlan.length > 1;
  const familyRows = familyView ? familyYear(withPlan.map((c) => ({ id: c.id, name: c.name, plan: plans[c.id] }))) : [];
  const { data: reviewData } = useReviewCounts(withPlan.map((c) => c.id));
  const selected = familyView ? undefined : children.find((c) => c.id === selectedId) ?? withPlan[0] ?? children[0];
  const plan = selected ? plans[selected.id] : undefined;
  const status: Status = selected ? progress[selected.id] ?? {} : {};
  const qc = useQueryClient();
  const markContent = async (c: AnnualContent, current?: string) => {
    if (!selected) return;
    const next = current === "dominado" ? "a_aprender" : "dominado";
    const { error } = await supabase.from("child_content_progress").upsert(
      { child_id: selected.id, content_id: c.id, status: next, updated_at: new Date().toISOString() },
      { onConflict: "child_id,content_id" },
    );
    if (error) {
      toast({ title: "Não foi possível marcar", description: "Tenta outra vez daqui a pouco.", variant: "destructive" });
      return;
    }
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["children-progress"] }),
      qc.invalidateQueries({ queryKey: ["child_content_progress", selected.id] }),
    ]);
  };
  const currentMonday = mondayOf(today).getTime();
  const anyPlan = plan ?? (withPlan[0] ? plans[withPlan[0].id] : undefined);
  const currentWeek = anyPlan ? planWeekFor(anyPlan, today) : null;
  const yearRoundCount = plan ? Object.values(plan.yearRound).flat().length : 0;

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <h1 className="flex items-center gap-2 font-heading text-3xl font-bold text-foreground">
              <MapIcon className="h-7 w-7 text-primary" /> Rumo do ano
            </h1>
            <p className="mt-1 text-muted-foreground">
              O ano inteiro, semana a semana. A NexSeed distribui o currículo pelas semanas e o plano semanal segue este rumo.
            </p>
          </div>
          {children.length > 1 && (selected || familyView) && (
            <Select value={familyView ? FAMILY : selected!.id} onValueChange={setSelectedId}>
              <SelectTrigger className="w-[180px]" aria-label="Criança">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {withPlan.length > 1 && (
                  <SelectItem value={FAMILY}>
                    <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> A família</span>
                  </SelectItem>
                )}
                {children.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="border-border/60">
                <CardContent className="space-y-3 p-5">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!isLoading && children.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center text-muted-foreground">
              <MapIcon className="mx-auto mb-3 h-10 w-10 opacity-20" />
              <p className="font-semibold">Ainda não há rumo para mostrar</p>
              <p className="mt-1 text-sm">Adiciona uma criança para ver aqui o ano dela, semana a semana.</p>
            </CardContent>
          </Card>
        )}

        {/* Esta semana, para todas as crianças de uma vez */}
        {!isLoading && withPlan.length > 0 && (
          <Card className="border-primary/30 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="flex flex-wrap items-center gap-2 font-heading text-base">
                <CalendarDays className="h-4 w-4 text-primary" />
                Esta semana
                {currentWeek && (
                  <span className="text-sm font-normal text-muted-foreground">
                    semana {currentWeek.number} de {anyPlan!.weeks.length} · {formatWeekShort(currentWeek.monday)}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!currentWeek && (
                <p className="text-sm text-muted-foreground">
                  Esta semana fica fora das vossas semanas com aulas. O rumo continua aqui quando quiserem retomar.
                </p>
              )}
              {currentWeek?.isReview && (
                <p className="text-sm text-muted-foreground">
                  Semana de balanço: sem conteúdos novos. É uma boa altura para rever e escolher o que entra no portefólio.
                </p>
              )}
              {currentWeek && !currentWeek.isReview && (
                <div className={cn("grid gap-4", withPlan.length > 1 && "sm:grid-cols-2")}>
                  {withPlan.map((c) => {
                    const focus = weekFocus(plans[c.id], today, (id) => progress[c.id]?.[id] === "dominado");
                    return (
                      <div key={c.id} className="rounded-lg border border-border/60 bg-card p-3">
                        <p className="mb-2 font-semibold text-foreground">
                          {c.name} <span className="text-xs font-normal text-muted-foreground">{c.school_year}</span>
                        </p>
                        <PaceLine plan={plans[c.id]} status={progress[c.id] ?? {}} />
                        {reviewData?.available && (
                          <OnHoldLine childId={c.id} plan={plans[c.id]} status={progress[c.id] ?? {}} counts={reviewData.byChild[c.id] ?? {}} />
                        )}
                        {focus ? (
                          <Disciplines byDiscipline={focus} status={progress[c.id] ?? {}} />
                        ) : (
                          <p className="text-sm text-muted-foreground">Tudo dominado por aqui. Semana para consolidar.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm">
                  <Link to="/weekly-planner"><Sparkles className="mr-1.5 h-4 w-4" /> Gerar o plano desta semana</Link>
                </Button>
                <Button size="sm" variant="outline" onClick={() => setClosing(true)}>
                  <CheckCircle2 className="mr-1.5 h-4 w-4" /> Fechar a semana
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!isLoading && children.length > 0 && <FamilyCalendarCard />}

        {!isLoading && children.length > 0 && <FamilyRoutineCard />}

        {!isLoading && selected && <ManualsCard child={selected} />}

        {!isLoading && familyView && (
          <FamilyYearView rows={familyRows} progress={progress} currentMonday={currentMonday} />
        )}

        {!isLoading && selected && !plan && (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              <p className="font-semibold text-foreground">{selected.name} ainda não tem rumo</p>
              <p className="mt-1">
                O currículo da app vai do 1.º ao 4.º ano. Para os outros anos, o rumo nasce do índice dos manuais que usam.
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && plan && (
          <MarkContext.Provider value={markContent}>
          <p className="text-xs text-muted-foreground">
            Já deram alguma destas matérias? Toquem no círculo ao lado para a marcar: deixa de voltar ao plano semanal.
          </p>
          <Tabs value={tab} onValueChange={setTab}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TabsList>
                <TabsTrigger value="ano">O ano</TabsTrigger>
                <TabsTrigger value="semanas">Semana a semana</TabsTrigger>
                <TabsTrigger value="disciplinas">Por disciplina</TabsTrigger>
              </TabsList>
              <Button size="sm" variant="outline" onClick={downloadYear} disabled={downloading}>
                <Download className="mr-1.5 h-4 w-4" /> {downloading ? "A preparar…" : "Descarregar o ano (PDF)"}
              </Button>
            </div>

            <TabsContent value="ano" className="space-y-2">
              <p className="flex items-center gap-1 text-sm text-muted-foreground">
                O que vão dar em cada período, de relance. Toquem numa célula para ver a lista e marcar o que já deram.
                <InfoTip label="Rumo do ano">
                  O Rumo do ano reparte o currículo (ou o índice dos vossos manuais) pelas semanas do ano letivo. O plano
                  semanal parte daqui; o que marcam como dado deixa de voltar.
                </InfoTip>
              </p>
              <YearOverview plan={plan} status={status} onOpen={() => setTab("disciplinas")} />
            </TabsContent>

            <TabsContent value="semanas" className="space-y-6">
              {PERIODS.map((p) => {
                const weeks = plan.weeks.filter((w) => w.period === p);
                return (
                  <section key={p} className="space-y-2">
                    <h2 className="font-heading text-lg font-semibold text-foreground">
                      {PERIOD_LABELS[p]}{" "}
                      <span className="text-sm font-normal text-muted-foreground">{weeks.length} semanas</span>
                    </h2>
                    {weeks.map((w) => (
                      <WeekRow
                        key={w.number}
                        week={w}
                        status={status}
                        isCurrent={w.monday.getTime() === currentMonday}
                        isPast={w.monday.getTime() < currentMonday}
                      />
                    ))}
                  </section>
                );
              })}
              {yearRoundCount > 0 && (
                <section className="space-y-2">
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Ao longo do ano{" "}
                    <span className="text-sm font-normal text-muted-foreground">sem semana marcada</span>
                  </h2>
                  <div className="rounded-xl border border-border/60 bg-card p-4">
                    <Disciplines byDiscipline={plan.yearRound} status={status} />
                  </div>
                </section>
              )}
            </TabsContent>

            <TabsContent value="disciplinas">
              <ByDiscipline plan={plan} status={status} />
            </TabsContent>
          </Tabs>
          </MarkContext.Provider>
        )}

        <WeekCloseDialog open={closing} onClose={() => setClosing(false)} familyChildren={children} date={today} />

        {!isLoading && plan && (
          <p className="text-xs text-muted-foreground">
            As semanas seguem o vosso calendário ou, se não o ajustaram, o calendário escolar. Nas disciplinas com manual, o
            rumo segue o índice que escreveram; nas outras, o currículo. O rumo é uma orientação, não uma
            dívida: se uma semana correr de outra maneira, ele continua aqui e o plano semanal ajusta-se ao que já está dominado.
          </p>
        )}
      </motion.div>
    </AppLayout>
  );
}
