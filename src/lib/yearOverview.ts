// P-35 (3 dez): ao abrir o Rumo do ano, ver logo a divisão do ano por
// disciplina e período. Um resumo do plano anual que a app já calcula.
import type { AnnualContent, AnnualPlan, Period } from "./annualPlan";

export interface OverviewCell {
  total: number;
  done: number;
  /** Primeiros temas do período, pela ordem do plano */
  first: string[];
}

export interface OverviewRow {
  discipline: string;
  manual: boolean;
  periods: Record<Period, OverviewCell>;
  yearRound: number;
}

const PERIODS: Period[] = ["1", "2", "3"];

/** Uma linha por disciplina, uma coluna por período; o mesmo tema conta uma vez. */
export function yearOverview(plan: AnnualPlan, status: Record<string, string>, firstN = 3): OverviewRow[] {
  const disciplines = [...new Set([
    ...plan.weeks.flatMap((w) => Object.keys(w.byDiscipline)),
    ...Object.keys(plan.yearRound),
  ])].sort();
  return disciplines.map((d) => {
    const periods = {} as Record<Period, OverviewCell>;
    let manual = false;
    for (const p of PERIODS) {
      const seen = new Map<string, AnnualContent>();
      for (const w of plan.weeks) {
        if (w.period !== p) continue;
        for (const c of w.byDiscipline[d] ?? []) if (!seen.has(c.id)) seen.set(c.id, c);
      }
      const items = [...seen.values()];
      if (items.some((c) => c.fromManual)) manual = true;
      periods[p] = {
        total: items.length,
        done: items.filter((c) => status[c.id] === "dominado").length,
        first: items.slice(0, firstN).map((c) => c.content),
      };
    }
    return { discipline: d, manual, periods, yearRound: plan.yearRound[d]?.length ?? 0 };
  });
}
