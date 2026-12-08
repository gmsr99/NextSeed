// Apagar a conta (RGPD), com a ordem que protege a família. Sem Deno nem
// rede: a BD, o Storage e o Stripe entram por `deps` (testado com o vitest,
// com o Stripe simulado, em src/lib/__tests__/accountDeletion.test.ts).
//
// Responsável: 1) cancela já as subscrições pagas no Stripe (I-04); se o
// Stripe falhar, PÁRA antes de apagar o que quer que seja (nunca fica uma
// conta meio apagada nem alguém a pagar por uma conta que já não existe);
// 2) ficheiros; 3) membros; 4) o próprio (a família cai em cascata).
// Membro convidado: só os seus ficheiros e a sua conta.

export const STRIPE_ERROR_MESSAGE =
  "Não conseguimos cancelar a subscrição, por isso não apagámos nada. Tenta outra vez daqui a pouco; se continuar, escreve-nos para geral@nexseed.pt.";
export const GENERIC_ERROR_MESSAGE =
  "A conta não foi eliminada por um erro do nosso lado. Escreve-nos para geral@nexseed.pt e tratamos disso.";

export class StripeCancelError extends Error {}

export interface DeletionDeps {
  /** A família de que a pessoa é responsável, ou null (membro convidado) */
  ownedFamilyId(userId: string): Promise<string | null>;
  memberIds(familyId: string): Promise<string[]>;
  /** Ids das subscrições ainda a cobrar; null se a tabela não existir */
  billableSubscriptions(familyId: string): Promise<string[] | null>;
  stripeKey: string | null;
  fetch: typeof fetch;
  removeStorage(bucket: string, prefix: string): Promise<void>;
  deleteUser(userId: string): Promise<void>;
}

/** Cancela já (sem esperar pelo fim do período). 404 = já não existe no Stripe. */
export async function cancelSubscriptions(ids: string[], key: string | null, f: typeof fetch): Promise<void> {
  if (!ids.length) return;
  if (!key) throw new StripeCancelError("subscrição a cobrar sem chave do Stripe");
  for (const id of ids) {
    let res: Response;
    try {
      res = await f(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${key}` },
      });
    } catch {
      throw new StripeCancelError("Stripe sem resposta");
    }
    if (!res.ok && res.status !== 404) throw new StripeCancelError(`Stripe ${res.status}`);
  }
}

export async function deleteAccount(userId: string, deps: DeletionDeps): Promise<{ scope: "family" | "member" }> {
  const familyId = await deps.ownedFamilyId(userId);
  if (familyId) {
    const others = (await deps.memberIds(familyId)).filter((id) => id !== userId);
    // 1. Parar a cobrança antes de tudo
    const subs = await deps.billableSubscriptions(familyId);
    if (subs?.length) await cancelSubscriptions(subs, deps.stripeKey, deps.fetch);
    // 2. Ficheiros (depois de apagar os utilizadores deixava de haver referência)
    await deps.removeStorage("activity-photos", familyId);
    for (const uid of [...others, userId]) await deps.removeStorage("feedback-screenshots", uid);
    // 3. Membros primeiro, responsável no fim: a família cai em cascata com ele
    for (const uid of others) await deps.deleteUser(uid);
    await deps.deleteUser(userId);
    return { scope: "family" };
  }
  await deps.removeStorage("feedback-screenshots", userId);
  await deps.deleteUser(userId);
  return { scope: "member" };
}
