import { describe, it, expect } from "vitest";
import { yearOverview } from "../yearOverview";
import type { AnnualContent, AnnualPlan } from "../annualPlan";

const c = (id: string, discipline: string, period: string, content: string, fromManual = false): AnnualContent =>
  ({ id, discipline, period, domain: null, content, sort_order: null, fromManual });
const week = (n: number, period: "1" | "2" | "3", byDiscipline: Record<string, AnnualContent[]>) =>
  ({ number: n, monday: new Date(2026, 8, n), period, isReview: false, byDiscipline });

describe("Rumo do ano: o ano de relance (P-35)", () => {
  const plan: AnnualPlan = {
    weeks: [
      week(1, "1", { math: [c("m1", "math", "1", "Números até 100")], pt: [c("p1", "pt", "1", "Ditongos", true)] }),
      week(2, "1", { math: [c("m1", "math", "1", "Números até 100"), c("m2", "math", "1", "Dezenas")] }),
      week(14, "2", { math: [c("m3", "math", "2", "Adição")] }),
    ],
    yearRound: { math: [c("y1", "math", "all", "Cálculo mental")] },
  };
  it("conta cada tema uma vez por período, com os dados e os primeiros temas", () => {
    const rows = yearOverview(plan, { m1: "dominado" });
    const math = rows.find((r) => r.discipline === "math")!;
    expect(math.periods["1"]).toEqual({ total: 2, done: 1, first: ["Números até 100", "Dezenas"] });
    expect(math.periods["2"]).toMatchObject({ total: 1, done: 0 });
    expect(math.periods["3"].total).toBe(0);
    expect(math.yearRound).toBe(1);
  });
  it("assinala as disciplinas que seguem um manual", () => {
    expect(yearOverview(plan, {}).find((r) => r.discipline === "pt")!.manual).toBe(true);
  });
});
