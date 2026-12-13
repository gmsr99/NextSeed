import { describe, it, expect } from "vitest";
import { ageOn, suggestedTasks } from "../childTasks";

const on = new Date("2026-12-03T12:00:00");

describe("tarefas da casa pela idade (R-16)", () => {
  it("calcula a idade em anos completos", () => {
    expect(ageOn("2021-12-04", on)).toBe(4);
    expect(ageOn("2021-12-03", on)).toBe(5);
    expect(ageOn(null, on)).toBeNull();
  });
  it("sugere três tarefas da faixa da idade", () => {
    expect(suggestedTasks("2023-01-01", on).map((t) => t.label)).toContain("Arrumar os brinquedos"); // 3 anos
    expect(suggestedTasks("2021-05-20", on).map((t) => t.label)).toContain("Fazer a cama"); // 5 anos
    expect(suggestedTasks("2019-03-10", on).map((t) => t.label)).toContain("Dobrar a roupa"); // 7 anos
    expect(suggestedTasks("2015-01-01", on).map((t) => t.label)).toContain("Levar o lixo"); // 11 anos
    for (const b of ["2023-01-01", "2021-05-20", "2019-03-10", "2015-01-01"]) expect(suggestedTasks(b, on)).toHaveLength(3);
  });
  it("sem data de nascimento, as de 5–6 anos", () => {
    expect(suggestedTasks(undefined, on)[0].label).toBe("Fazer a cama");
  });
});
