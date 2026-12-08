import { describe, it, expect } from "vitest";
import {
  disciplinesForChild, disciplinesForChildren, planDisciplineForChild, manualsApply, isPreschool,
  PRESCHOOL_AREAS, PRIMARY_AREAS,
} from "../childDisciplines";

describe("P-49 · áreas pela etapa da criança", () => {
  it("pré-escolar: só as três áreas das OCEPE", () => {
    for (const y of ["Pré-escolar", "Pré-escolar 3 anos", "Pré-escolar 5/6 anos"]) {
      expect(disciplinesForChild({ school_year: y })).toEqual([...PRESCHOOL_AREAS]);
    }
  });

  it("1.º ciclo: as do 1.º ciclo, sem os blocos fixos do dia", () => {
    const d = disciplinesForChild({ school_year: "2º ano" });
    expect(d).toEqual([...PRIMARY_AREAS]);
    for (const fixed of ["lunch", "break", "ritual", "meditation", "transition", "practical_life"]) expect(d).not.toContain(fixed);
    expect(d).not.toContain("personal_social");
  });

  it("sem ano escolar: as do 1.º ciclo", () => {
    expect(disciplinesForChild({ school_year: null })).toEqual([...PRIMARY_AREAS]);
    expect(disciplinesForChild(null)).toEqual([...PRIMARY_AREAS]);
  });

  it("várias crianças de etapas diferentes: as das duas, sem repetidas", () => {
    expect(disciplinesForChildren([{ school_year: "2º ano" }, { school_year: "Pré-escolar" }])).toEqual([...PRIMARY_AREAS, ...PRESCHOOL_AREAS]);
    expect(disciplinesForChildren([{ school_year: "Pré-escolar" }, { school_year: "Pré-escolar 4 anos" }])).toEqual([...PRESCHOOL_AREAS]);
    expect(disciplinesForChildren([])).toEqual([...PRIMARY_AREAS]);
  });

  it("atividade do plano numa criança do pré-escolar passa para a área das OCEPE", () => {
    const pre = { school_year: "Pré-escolar" };
    expect(planDisciplineForChild("language", pre)).toBe("expression_communication");
    expect(planDisciplineForChild("math", pre)).toBe("expression_communication");
    expect(planDisciplineForChild("world", pre)).toBe("world_knowledge");
    expect(planDisciplineForChild("practical_life", pre)).toBe("personal_social");
    expect(planDisciplineForChild("lunch", pre)).toBeNull();
    expect(planDisciplineForChild(null, pre)).toBeNull();
  });

  it("atividade do plano no 1.º ciclo fica igual (e um bloco fixo não é área)", () => {
    const p = { school_year: "3º ano" };
    expect(planDisciplineForChild("math", p)).toBe("math");
    expect(planDisciplineForChild("lunch", p)).toBeNull();
  });

  it("manuais só a partir do 1.º ano", () => {
    expect(manualsApply({ school_year: "Pré-escolar" })).toBe(false);
    expect(manualsApply({ school_year: "1º ano" })).toBe(true);
    expect(isPreschool("pré-escolar")).toBe(true);
  });
});
