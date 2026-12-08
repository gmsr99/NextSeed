import { describe, expect, it, vi } from "vitest";
import {
  deleteAccount, StripeCancelError, STRIPE_ERROR_MESSAGE, type DeletionDeps,
} from "../../../supabase/functions/_shared/accountDeletion";

/** Registo de tudo o que acontece, por ordem, com o Stripe simulado. */
function deps(over: Partial<DeletionDeps> & { stripeStatus?: number; stripeThrows?: boolean } = {}) {
  const log: string[] = [];
  const stripe = vi.fn(async (url: string, init?: RequestInit) => {
    log.push(`stripe ${init?.method} ${url.split("/").pop()}`);
    if (over.stripeThrows) throw new Error("rede");
    return new Response("{}", { status: over.stripeStatus ?? 200 });
  });
  const d: DeletionDeps = {
    ownedFamilyId: async (uid) => (uid === "dono" ? "fam" : null),
    memberIds: async () => ["dono", "membro"],
    billableSubscriptions: async () => ["sub_1"],
    stripeKey: "sk_test_simulada",
    fetch: stripe as unknown as typeof fetch,
    removeStorage: async (bucket, prefix) => { log.push(`storage ${bucket} ${prefix}`); },
    deleteUser: async (uid) => { log.push(`apagar ${uid}`); },
    ...over,
  };
  return { d, log, stripe };
}

describe("apagar a conta com subscrição (I-04)", () => {
  it("responsável com subscrição ativa: cancela no Stripe ANTES de apagar", async () => {
    const { d, log } = deps();
    expect(await deleteAccount("dono", d)).toEqual({ scope: "family" });
    expect(log[0]).toBe("stripe DELETE sub_1");
    expect(log.slice(-2)).toEqual(["apagar membro", "apagar dono"]);
  });
  it("Stripe a falhar (erro 500): nada é apagado e o erro é do Stripe", async () => {
    const { d, log } = deps({ stripeStatus: 500 });
    await expect(deleteAccount("dono", d)).rejects.toBeInstanceOf(StripeCancelError);
    expect(log).toEqual(["stripe DELETE sub_1"]);
  });
  it("Stripe sem resposta (rede): nada é apagado", async () => {
    const { d, log } = deps({ stripeThrows: true });
    await expect(deleteAccount("dono", d)).rejects.toBeInstanceOf(StripeCancelError);
    expect(log.some((l) => l.startsWith("apagar") || l.startsWith("storage"))).toBe(false);
  });
  it("subscrição a cobrar mas sem chave do Stripe: não apaga", async () => {
    const { d, log } = deps({ stripeKey: null });
    await expect(deleteAccount("dono", d)).rejects.toBeInstanceOf(StripeCancelError);
    expect(log).toEqual([]);
  });
  it("subscrição que já não existe no Stripe (404): segue e apaga", async () => {
    const { d, log } = deps({ stripeStatus: 404 });
    await deleteAccount("dono", d);
    expect(log).toContain("apagar dono");
  });
  it("sem subscrições (ou antes da migração 050): não chama o Stripe", async () => {
    for (const subs of [[], null]) {
      const { d, stripe, log } = deps({ billableSubscriptions: async () => subs });
      await deleteAccount("dono", d);
      expect(stripe).not.toHaveBeenCalled();
      expect(log).toContain("apagar dono");
    }
  });
  it("várias subscrições: cancela todas", async () => {
    const { d, stripe } = deps({ billableSubscriptions: async () => ["sub_1", "sub_2"] });
    await deleteAccount("dono", d);
    expect(stripe).toHaveBeenCalledTimes(2);
  });
  it("membro convidado: não toca no Stripe nem na família", async () => {
    const { d, log, stripe } = deps();
    expect(await deleteAccount("membro", d)).toEqual({ scope: "member" });
    expect(stripe).not.toHaveBeenCalled();
    expect(log).toEqual(["storage feedback-screenshots membro", "apagar membro"]);
  });
  it("a mensagem para a pessoa é clara e diz que nada foi apagado", () => {
    expect(STRIPE_ERROR_MESSAGE).toMatch(/não apagámos nada/);
    expect(STRIPE_ERROR_MESSAGE).not.toMatch(/sk_|Stripe \d/);
  });
});
