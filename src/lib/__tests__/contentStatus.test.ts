import { describe, expect, it, vi } from "vitest";
// O teste não fala com o servidor; sem isto, o cliente Supabase falha no CI (sem variáveis VITE_).
vi.mock("../supabase", () => ({ supabase: {} }));
import { CONTENT_STATUSES, STATUS_CHOICE, STATUS_QUERY_KEYS, whereInPlan } from "../contentStatus";
import { closeStatus } from "../dashboard";
import type { AnnualPlan } from "../annualPlan";

const c = (id: string) => ({ id, discipline: "MAT", period: "1", domain: null, content: id, sort_order: null });
const week = (number: number, period: string, ids: string[]) => ({
  number, period, monday: new Date(2026, 8, number * 7), isReview: false, byDiscipline: { MAT: ids.map(c) },
});

describe("estado dos conteúdos num só sítio (P-46 fase 2)", () => {
  it("os estados e o seu significado não mudam", () => {
    expect(CONTENT_STATUSES).toEqual(["a_aprender", "em_progresso", "dominado"]);
    // o fecho da semana grava o mesmo: dado → dominado; dado + precisa de mais → em_progresso
    expect(closeStatus(true, false, undefined)).toBe("dominado");
    expect(closeStatus(true, true, undefined)).toBe("em_progresso");
    expect(closeStatus(false, false, "dominado")).toBeNull();
    expect(STATUS_CHOICE.em_progresso.hint).toMatch(/precisa de mais/);
  });
  it("gravar invalida as consultas das duas vistas, do Início e do painel", () => {
    const keys = STATUS_QUERY_KEYS.map((k) => k[0]);
    // Calendário (children-progress), Áreas (child_content_progress), Início (progress-dates), revisões, foco, painel
    expect(keys).toEqual(expect.arrayContaining(["children-progress", "child_content_progress", "progress-dates", "review-counts", "children-focus", "content-detail"]));
  });
  it("onde está no rumo: período e semanas; ao longo do ano; fora", () => {
    const plan = {
      weeks: [week(1, "1", ["a"]), week(2, "1", ["a", "b"]), week(14, "2", ["c"])],
      yearRound: { MAT: [c("y")] },
    } as unknown as AnnualPlan;
    expect(whereInPlan(plan, "a")).toEqual({ period: "1", from: 1, to: 2 });
    expect(whereInPlan(plan, "c")).toEqual({ period: "2", from: 14, to: 14 });
    expect(whereInPlan(plan, "y")).toEqual({ period: "all", from: 0, to: 0 });
    expect(whereInPlan(plan, "z")).toBeNull();
    expect(whereInPlan(undefined, "a")).toBeNull();
  });
  it("textos sem culpa", () => {
    for (const s of CONTENT_STATUSES) expect(`${STATUS_CHOICE[s].label} ${STATUS_CHOICE[s].hint}`).not.toMatch(/atrasad|em falta|deve/i);
  });
});
