import { describe, expect, it } from "vitest";
import {
  MAX_SCREENS_TO_FIRST_PLAN, ONBOARDING_V2_FAMILIAS, ONBOARDING_V2_STEPS, REQUIRED_FIELDS_PER_CHILD,
  approxBirthDate, buildRoutine, canContinueChildren, isTestAccount, onboardingV2Enabled,
} from "../onboardingV2";
import { trialLineText } from "../billing/conversion";
import { SCHOOL_YEARS } from "../planGenerator";

describe("I-58 · flag onboarding_v2", () => {
  it("hoje: só a equipa e as contas de teste", () => {
    expect(ONBOARDING_V2_FAMILIAS).toBe(false);
    expect(onboardingV2Enabled(false, "familia@example.com")).toBe(false);
    expect(onboardingV2Enabled(true, "alguem@example.com")).toBe(true);
    expect(onboardingV2Enabled(false, "teste.arranque@nexseed.pt")).toBe(false); // testa o arranque de sempre
    expect(onboardingV2Enabled(false, "nova.123@exemplo.invalid")).toBe(true);
    expect(isTestAccount("geral@nexseed.pt")).toBe(false);
    expect(isTestAccount(null)).toBe(false);
  });
});

describe("I-58 · caminho curto", () => {
  it("três ecrãs de perguntas e o plano: dentro do máximo da spec", () => {
    expect(ONBOARDING_V2_STEPS).toEqual(["Crianças", "A vossa semana", "Interesses"]);
    expect(ONBOARDING_V2_STEPS.length + 1).toBeLessThanOrEqual(MAX_SCREENS_TO_FIRST_PLAN);
    expect(REQUIRED_FIELDS_PER_CHILD).toBe(2);
  });
  it("data de nascimento aproximada pelo ano (o 1.º ano faz 6 anos no ano letivo)", () => {
    const dez = new Date(2026, 11, 10); // ano letivo 2026/27
    expect(approxBirthDate("1º ano", dez)).toBe("2020-07-01");
    expect(approxBirthDate("6º ano", dez)).toBe("2015-07-01");
    expect(approxBirthDate("Pré-escolar 3 anos", dez)).toBe("2023-07-01");
    expect(approxBirthDate("Pré-escolar 5/6 anos", dez)).toBe("2021-07-01");
    expect(approxBirthDate("Pré-escolar", dez)).toBe("2022-07-01");
    // em março ainda é o ano letivo que começou em setembro do ano anterior
    expect(approxBirthDate("1º ano", new Date(2027, 2, 1))).toBe("2020-07-01");
    for (const y of SCHOOL_YEARS) expect(approxBirthDate(y, dez)).toMatch(/^\d{4}-07-01$/);
  });
  it("a semana: dias escolhidos e a duração", () => {
    expect(buildRoutine([true, true, false, true, true], "short").days).toEqual(["short", "short", "free", "short", "short"]);
    expect(buildRoutine([true, true, true, true, true], "full").days).toEqual(["full", "full", "full", "full", "full"]);
  });
  it("crianças: nome (alcunha serve, com acentos ou emoji) e ano; uma a quatro", () => {
    expect(canContinueChildren([])).toBe(false);
    expect(canContinueChildren([{ name: "Tó 🦖", schoolYear: "2º ano" }])).toBe(true);
    expect(canContinueChildren([{ name: " ", schoolYear: "2º ano" }])).toBe(false);
    expect(canContinueChildren([{ name: "Inês", schoolYear: "" }])).toBe(false);
    const quatro = ["Pré-escolar 4 anos", "1º ano", "3º ano", "6º ano"].map((y, i) => ({ name: `C${i + 1}`, schoolYear: y }));
    expect(canContinueChildren(quatro)).toBe(true);
  });
  it("linha da experiência: calma, sem contagem grande", () => {
    expect(trialLineText(1)).toBe("Semana de experiência: faltam 7 dias");
    expect(trialLineText(6)).toBe("Semana de experiência: faltam 2 dias");
    expect(trialLineText(7)).toBe("Semana de experiência: hoje é o último dia");
  });
});
