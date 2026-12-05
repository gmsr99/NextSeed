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

export type FamilyForEmail = { email: string | null; user_id: string | null; financinhas_enabled: boolean | null };
export type MemberForEmail = { user_id: string | null; email: string | null };

/**
 * Para quem vai um email da NexSeed da família: o responsável e os membros
 * que usam a NexSeed, sem repetidos (o mesmo email em maiúsculas conta uma vez).
 * `anyEmail` diz se havia alguém com email, para distinguir "sem email" de
 * "só Financinhas".
 */
export function nexseedRecipients(
  family: FamilyForEmail,
  members: MemberForEmail[],
  byUser: Map<string, string[] | null>,
): { to: string[]; anyEmail: boolean } {
  const seen = new Set<string>();
  const to: string[] = [];
  let anyEmail = false;
  const add = (email: string | null, userId: string | null) => {
    const e = email?.trim();
    if (!e) return;
    anyEmail = true;
    if (!receivesNexseed(userId, byUser, family.financinhas_enabled)) return;
    const k = e.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    to.push(e);
  };
  add(family.email, family.user_id);
  for (const m of members) add(m.email, m.user_id);
  return { to, anyEmail };
}
