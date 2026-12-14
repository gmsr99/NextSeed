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
    expect(planDisciplineForChild("language", pre)).toBe("ec_oral");
    expect(planDisciplineForChild("math", pre)).toBe("ec_math");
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

import { planLabelForChild, PRESCHOOL_CONTENT_FIELDS } from "../childDisciplines";

describe("P-49 · Planeador no pré-escolar", () => {
  const labels = { language: "Português", math: "Matemática", world: "Estudo do Meio", lunch: "Almoço", ec_oral: "Expressão e Comunicação · Linguagem Oral e Abordagem à Escrita", ec_math: "Expressão e Comunicação · Matemática", world_knowledge: "Conhecimento do Mundo" };
  it("as atividades do pré-escolar mostram a área das OCEPE", () => {
    const pre = { school_year: "Pré-escolar" };
    expect(planLabelForChild("language", pre, labels)).toBe("Expressão e Comunicação · Linguagem Oral e Abordagem à Escrita");
    expect(planLabelForChild("math", pre, labels)).toBe("Expressão e Comunicação · Matemática");
    expect(planLabelForChild("world", pre, labels)).toBe("Conhecimento do Mundo");
    expect(planLabelForChild("lunch", pre, labels)).toBe("Almoço");
  });
  it("no 1.º ciclo fica tudo igual", () => {
    expect(planLabelForChild("language", { school_year: "2º ano" }, labels)).toBe("Português");
  });
  it("P-53: os campos de ajustar conteúdos do pré-escolar são as áreas e os domínios das OCEPE", () => {
    expect(PRESCHOOL_CONTENT_FIELDS.map((f) => f.label)).toEqual(["Formação Pessoal e Social",
      "Expressão e Comunicação · Linguagem Oral e Abordagem à Escrita", "Expressão e Comunicação · Matemática",
      "Expressão e Comunicação · Educação Artística", "Expressão e Comunicação · Educação Física", "Conhecimento do Mundo"]);
  });
});
