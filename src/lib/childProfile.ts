// I-45 (revisão de 5 dez): a ficha da criança no espaço NexSeed e no espaço
// Financinhas. No espaço Financinhas a ficha é mínima (nome, data de
// nascimento, ano escolar); os campos da NexSeed nunca se apagam por isso.
import { format } from "date-fns";
import type { Space } from "@/lib/spaces";
import { SCHOOL_YEARS } from "@/lib/planGenerator";

export interface ChildForm {
  name: string;
  birthDate: Date | undefined;
  schoolYear: string;
  school: string;
  curriculum: string;
  manuals: string;
  interests: string[];
  learningPreferences: string;
  learningPace: string;
  /** P-04: "" = sem escolha; "30", "60", "120", "180". Undefined = não gravar (antes da migração 060). */
  dailyMinutes?: string;
}

/** O que se grava ao editar: no espaço Financinhas, só os campos visíveis. */
export function childUpdate(form: ChildForm, shell: Space) {
  const base = {
    name: form.name.trim(),
    birth_date: form.birthDate ? format(form.birthDate, "yyyy-MM-dd") : undefined,
    school_year: form.schoolYear,
  };
  if (shell === "financinhas") return base;
  return {
    ...base,
    school: form.school || null,
    curriculum: form.curriculum || null,
    manuals: form.manuals || null,
    interests: form.interests,
    learning_preferences: form.learningPreferences || null,
    learning_pace: form.learningPace || null,
    ...(form.dailyMinutes !== undefined ? { daily_minutes: dailyMinutesValue(form.dailyMinutes) } : {}),
  };
}

/** P-04: o valor a gravar em children.daily_minutes ("" ou outro = sem escolha). */
export function dailyMinutesValue(v: string | undefined): 30 | 60 | 120 | 180 | null {
  const n = Number(v);
  return n === 30 || n === 60 || n === 120 || n === 180 ? n : null;
}

/** Anos escolares da lista (os do CHECK de children.school_year), mais o valor antigo da criança, se for outro. */
export function schoolYearOptions(current?: string | null): string[] {
  return current && !SCHOOL_YEARS.includes(current) ? [current, ...SCHOOL_YEARS] : SCHOOL_YEARS;
}

/**
 * O que a base de dados apaga mesmo ao eliminar uma criança (cascata das
 * chaves estrangeiras de `children`, confirmada na produção a 5 dez 2026).
 * Cada tabela aparece aqui; um teste garante que nenhuma fica de fora.
 */
export const CHILD_DELETION = {
  nexseed: {
    activities: "as atividades do Diário e do portefólio, com as fotos",
    weekly_plan_items: "as atividades dos planos semanais",
    projects: "os projetos",
    child_milestones: "os marcos",
    child_content_progress: "o progresso no currículo",
    curriculum_coverage: "a cobertura do currículo",
    child_manuals: "os manuais",
    literacy_progress: "o progresso na leitura",
    mission_completions: "as missões",
    reward_redemptions: "as trocas de recompensas",
  },
  financinhas: {
    fin_profiles: "o perfil da Financinhas",
    fin_lessons: "as aulas",
    fin_rituals: "os rituais da semanada",
    fin_signals: "o que observaram",
    fin_skill_events: "a evolução das competências",
    fin_snapshots: "as fotografias do ponto de partida",
  },
  /** Ficam, sem esta criança (a chave passa a vazio) */
  kept: {
    calendar_events: "os eventos do calendário",
    extracurricular_activities: "as atividades extracurriculares",
  },
} as const;

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;

/** O aviso de eliminar, pela ordem do espaço em que está. Nada fica escondido. */
export function deleteWarning(shell: Space): string[] {
  const nex = list(Object.values(CHILD_DELETION.nexseed));
  const fin = list(Object.values(CHILD_DELETION.financinhas));
  const kept = list(Object.values(CHILD_DELETION.kept));
  const first = shell === "financinhas"
    ? [`Da Financinhas: ${fin}.`, `Da NexSeed (se a família a usou): ${nex}.`]
    : [`Da NexSeed: ${nex}.`, `Da Financinhas (se a família a usou): ${fin}.`];
  return [
    "Esta ação é permanente e não pode ser anulada. Apaga o perfil da criança e tudo o que é só dela:",
    ...first,
    `Ficam ${kept}, já sem esta criança.`,
  ];
}
