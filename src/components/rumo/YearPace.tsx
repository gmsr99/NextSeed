// O ritmo do ano (P-14, DASH §7): o detalhe por criança e disciplina, partilhado
// pelo Início e pela faixa "Ritmo do ano" do Rumo do ano (P-46). Mesmo cálculo
// (dashboard.ts), sem outra forma de contar.
import { GC_DISCIPLINE_LABELS } from "@/lib/gcConstants";
import { PACE_LABEL, paceSentence, paceState, type PaceState, type YearClock } from "@/lib/dashboard";
import { BAR_TONE } from "@/lib/paceTones";
import type { ChildYear } from "@/hooks/useDashboardYear";
import { cn } from "@/lib/utils";

const labelOf = (d: string) => GC_DISCIPLINE_LABELS[d] ?? d;

/** O detalhe do ritmo: frase do ano e uma barra por disciplina (o dado e o previsto até hoje). */
export function YearPaceDetail({ rows, clock, total, yearState }: {
  rows: ChildYear[];
  clock: YearClock | null;
  total: ChildYear["steps"];
  yearState: PaceState | null;
}) {
  if (!clock || rows.length === 0) {
    return <p className="text-sm text-muted-foreground">O ritmo do ano aparece quando a criança tem o ano escolar definido ou um manual com índice.</p>;
  }
  return (
    <div className="space-y-5">
      {yearState === "sem_marcas" ? (
        <p className="text-sm text-muted-foreground">Ainda não há temas marcados como dados. Ao fechar a semana, o ritmo do ano aparece aqui.</p>
      ) : yearState && <p className="text-sm text-foreground">{paceSentence(total, clock)}</p>}
      {rows.map((r) => (
        <div key={r.child.id} className="space-y-2">
          {rows.length > 1 && <p className="font-semibold text-foreground">{r.child.name}</p>}
          {r.disciplines.map((d) => {
            const st = paceState(d, clock);
            const pct = Math.round((d.given / d.total) * 100);
            const mark = Math.min(100, Math.round((d.plannedByNow / d.total) * 100));
            return (
              <div key={d.discipline} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium">{labelOf(d.discipline)}{d.manual ? <span className="font-normal text-muted-foreground"> · {d.manual}</span> : null}</span>
                  <span className="text-xs text-muted-foreground">{d.given} de {d.total} · {PACE_LABEL[st]}</span>
                </div>
                <div className="relative h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div className={cn("h-full rounded-full", BAR_TONE[st])} style={{ width: `${pct}%` }} />
                  <div className="absolute top-0 h-full w-0.5 bg-foreground/40" style={{ left: `${mark}%` }} title="previsto até hoje" />
                </div>
              </div>
            );
          })}
          {r.steps.consolidating > 0 && (
            <p className="text-xs text-muted-foreground">a consolidar: {r.steps.consolidating} {r.steps.consolidating === 1 ? "tema" : "temas"}</p>
          )}
        </div>
      ))}
      <p className="text-xs text-muted-foreground">A barra é o que foi dado; o traço, o que o rumo previa até hoje.</p>
    </div>
  );
}
