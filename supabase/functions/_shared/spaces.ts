// I-45 (5 dez 2026): quem recebe emails da NexSeed. A mesma regra da app
// (src/lib/spaces.ts, resolveSpaces): conta a escolha de cada adulto
// (user_spaces.spaces). Sem escolha guardada, conta como NexSeed. Quem
// escolheu só a Financinhas numa família que a desligou vê a NexSeed, por
// isso também recebe.

export type SpacesRow = { user_id: string; spaces: string[] | null };

export function usesNexseed(spaces: string[] | null | undefined, familyFinancinhas: boolean | null | undefined): boolean {
  if (!spaces || spaces.length === 0) return true;
  if (spaces.includes("nexseed")) return true;
  return familyFinancinhas === false;
}

/** Mapa user_id → espaços escolhidos (sem linha = sem escolha). */
export const spacesByUser = (rows: SpacesRow[] | null | undefined) =>
  new Map((rows ?? []).map((r) => [r.user_id, r.spaces]));

/** O adulto (por user_id; null = desconhecido) recebe emails da NexSeed? */
export function receivesNexseed(
  userId: string | null | undefined,
  byUser: Map<string, string[] | null>,
  familyFinancinhas: boolean | null | undefined,
): boolean {
  if (!userId) return true;
  return usesNexseed(byUser.get(userId), familyFinancinhas);
}
