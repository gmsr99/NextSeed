// R-18 (nota do Elton, 7 dez): uma atividade nova pode ser guardada para várias
// crianças de uma vez. Cria-se um registo por criança, com os mesmos dados; as
// fotos são carregadas para cada criança à parte (cada registo tem os seus
// próprios ficheiros), para que apagar a atividade de uma não mexa na da outra.

export interface ActivityForm {
  title: string;
  description?: string;
  discipline?: string;
  extra_disciplines?: string[];
  activity_date: string;
}

export interface ActivityRowInput extends ActivityForm {
  child_id: string;
}

/** Transforma o formulário num registo por criança (sem repetidos, pela ordem dada). */
export function activityRowsForChildren(form: ActivityForm, childIds: string[]): ActivityRowInput[] {
  const ids = [...new Set(childIds.filter(Boolean))];
  const extras = [...new Set((form.extra_disciplines ?? []).filter((d) => d && d !== form.discipline))];
  return ids.map((child_id) => ({
    child_id,
    title: form.title.trim(),
    description: form.description?.trim() || undefined,
    discipline: form.discipline || undefined,
    extra_disciplines: extras,
    activity_date: form.activity_date,
  }));
}

/** "A", "A e B", "A, B e C". */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
}

export interface ChildSaveResult {
  childId: string;
  ok: boolean;
  error?: string;
  extrasSaved?: boolean;
}

/** Mensagem final: o que ficou guardado e o que não ficou (nunca falhar em silêncio). */
export function saveSummary(
  results: ChildSaveResult[],
  nameOf: (childId: string) => string,
): { title: string; description?: string; failedIds: string[]; allOk: boolean } {
  const ok = results.filter((r) => r.ok).map((r) => nameOf(r.childId));
  const failed = results.filter((r) => !r.ok);
  const failedIds = failed.map((r) => r.childId);
  if (!failed.length) return { title: `Guardado no portefólio de ${joinNames(ok)} 🌱`, failedIds, allOk: true };
  const why = failed
    .map((r) => (r.error ? `${nameOf(r.childId)}: ${r.error}` : nameOf(r.childId)))
    .join(" · ");
  if (!ok.length) return { title: "Não foi possível guardar", description: why, failedIds, allOk: false };
  return {
    title: `Guardado no portefólio de ${joinNames(ok)}`,
    description: `Não ficou guardado para ${joinNames(failed.map((r) => nameOf(r.childId)))} (${why}). As crianças que faltam ficaram marcadas: podem tentar outra vez.`,
    failedIds,
    allOk: false,
  };
}
