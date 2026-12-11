// T-31 · Uma versão do plano sem atividades (a gravação foi interrompida a
// meio: o plano ficou criado e as atividades não) não deve esconder as outras.
// Usa a contagem embebida do PostgREST: `weekly_plan_items(count)`.

type WithCount = { weekly_plan_items?: { count: number }[] | null };

/** Número de atividades de um plano lido com `weekly_plan_items(count)`. */
export function planItemCount(p: WithCount): number {
  return p.weekly_plan_items?.[0]?.count ?? 0;
}

/** O primeiro plano (pela ordem dada) que tem atividades, ou null. */
export function firstPlanWithItems<T extends WithCount>(plans: T[] | null | undefined): T | null {
  return (plans ?? []).find((p) => planItemCount(p) > 0) ?? null;
}
