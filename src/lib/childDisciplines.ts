// P-49 (nota do Elton, 7 dez): uma criança do pré-escolar não tem as
// disciplinas do 1.º ciclo. Nas Orientações Curriculares para a Educação
// Pré-Escolar (OCEPE) há três áreas: Formação Pessoal e Social, Expressão e
// Comunicação, Conhecimento do Mundo. Esta é a única fonte das áreas que se
// oferecem a uma criança ao registar uma atividade. Os registos antigos ficam
// como estão (só deixam de ser oferecidas as áreas que não são da etapa).

/** Áreas do pré-escolar (chaves guardadas em activities.discipline) */
export const PRESCHOOL_AREAS = ["personal_social", "expression_communication", "world_knowledge"] as const;

/** Áreas do 1.º ciclo que se podem registar (sem os blocos fixos do dia: almoço, pausa, ritual…) */
export const PRIMARY_AREAS = ["language", "math", "world", "expression", "english", "project", "reading", "world_visit"] as const;

export function isPreschool(schoolYear: string | null | undefined): boolean {
  return (schoolYear ?? "").trim().toLowerCase().startsWith("pré");
}

/** Áreas a oferecer para uma criança, pela etapa. Sem ano escolar, as do 1.º ciclo. */
export function disciplinesForChild(child: { school_year?: string | null } | null | undefined): string[] {
  return isPreschool(child?.school_year) ? [...PRESCHOOL_AREAS] : [...PRIMARY_AREAS];
}

/**
 * Áreas para uma atividade de várias crianças (R-18): as de cada etapa
 * presente, sem repetidas (1.º ciclo primeiro). Sem crianças, as do 1.º ciclo.
 */
export function disciplinesForChildren(children: { school_year?: string | null }[]): string[] {
  if (!children.length) return [...PRIMARY_AREAS];
  const hasPrimary = children.some((c) => !isPreschool(c.school_year));
  const hasPre = children.some((c) => isPreschool(c.school_year));
  return [...(hasPrimary ? PRIMARY_AREAS : []), ...(hasPre ? PRESCHOOL_AREAS : [])];
}

/**
 * Atividade vinda do plano da semana para uma criança do pré-escolar: o plano
 * usa as mesmas chaves dos irmãos (português, matemática…) no mesmo horário;
 * no registo, passa para a área das OCEPE correspondente.
 */
export function planDisciplineForChild(planDiscipline: string | null | undefined, child: { school_year?: string | null } | null | undefined): string | null {
  if (!planDiscipline) return null;
  if (!isPreschool(child?.school_year)) return (PRIMARY_AREAS as readonly string[]).includes(planDiscipline) ? planDiscipline : null;
  const map: Record<string, string> = {
    language: "expression_communication",
    math: "expression_communication",
    expression: "expression_communication",
    english: "expression_communication",
    reading: "expression_communication",
    world: "world_knowledge",
    world_visit: "world_knowledge",
    project: "world_knowledge",
    practical_life: "personal_social",
  };
  return map[planDiscipline] ?? ((PRESCHOOL_AREAS as readonly string[]).includes(planDiscipline) ? planDiscipline : null);
}

/** Os manuais (Rumo do ano) só têm efeito no plano a partir do 1.º ano. */
export function manualsApply(child: { school_year?: string | null } | null | undefined): boolean {
  return !isPreschool(child?.school_year);
}
