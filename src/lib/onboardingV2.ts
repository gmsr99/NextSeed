// I-58 · Caminho curto até ao 1.º plano (flag onboarding_v2). Funções puras,
// testadas em src/lib/__tests__/onboardingV2.test.ts.
//
// Só o essencial, por esta ordem: crianças (nome ou alcunha e ano de
// escolaridade), dias e tempo de estudo, e um interesse por criança
// (opcional). Metodologia, manuais, extracurriculares e o resto ficam para
// depois, com valores por omissão. No fim, gera o plano logo.
import type { DayMode, WeekRoutine } from "@/lib/familyRoutine";

/** Abrir a todos: true (o Elton testa na semana de 14 dez). */
export const ONBOARDING_V2_FAMILIAS = false;

/**
 * Contas de teste: as fictícias criadas pelos testes (@exemplo.invalid). As
 * contas de teste antigas (teste.*@nexseed.pt) continuam no arranque de sempre,
 * para os testes dele (arranque.spec.ts) continuarem válidos.
 */
export const isTestAccount = (email: string | null | undefined) => !!email && /@exemplo\.invalid$/i.test(email);

export function onboardingV2Enabled(isTeam: boolean, email: string | null | undefined): boolean {
  return ONBOARDING_V2_FAMILIAS || isTeam || isTestAccount(email);
}

/** Máximos medidos pelo teste e2e (spec I-58): ecrãs até ao plano e campos obrigatórios. */
export const MAX_SCREENS_TO_FIRST_PLAN = 4;
export const REQUIRED_FIELDS_PER_CHILD = 2; // nome ou alcunha, ano de escolaridade

export const ONBOARDING_V2_STEPS = ["Crianças", "A vossa semana", "Interesses"] as const;

/**
 * Data de nascimento aproximada a partir do ano de escolaridade (a BD pede
 * uma; a família corrige depois em Crianças, se quiser). Ano letivo a começar
 * em setembro: no 1.º ano a criança faz 6 anos até 31 de dezembro.
 */
export function approxBirthDate(schoolYear: string, today: Date): string {
  const start = today.getMonth() >= 8 ? today.getFullYear() : today.getFullYear() - 1;
  const grade = /^(\d)º ano$/.exec(schoolYear);
  const pre = /^Pré-escolar (\d)/.exec(schoolYear);
  const age = grade ? Number(grade[1]) + 5 : pre ? Number(pre[1]) : 4;
  return `${start - age}-07-01`;
}

export type DayLength = "short" | "full";

/** Dias de estudo (seg a sex) e duração → a rotina que o plano usa. */
export function buildRoutine(days: boolean[], length: DayLength): WeekRoutine {
  const mode: DayMode = length === "short" ? "short" : "full";
  return {
    days: days.slice(0, 5).map((on) => (on ? mode : "free")),
    outing: false,
    outings: ["none", "none", "none", "none", "none"],
  };
}

export const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex"];

/** Sugestões de interesses (um toque). */
export const INTEREST_SUGGESTIONS = ["Animais", "Dinossauros", "Espaço", "Natureza", "Desenho", "Música", "Futebol", "Construções", "Histórias", "Cozinha"];

export function canContinueChildren(kids: { name: string; schoolYear: string }[]): boolean {
  return kids.length > 0 && kids.every((k) => k.name.trim().length > 0 && !!k.schoolYear);
}
