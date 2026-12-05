import { describe, it, expect } from "vitest";
import { entrySpace, isTeamRoute, redirectFor, resolveSpaces, routeSpace, shellFor } from "../spaces";

describe("espaços NexSeed e Financinhas (I-45)", () => {
  it("A) família sem Financinhas: só NexSeed, mesmo que o adulto tenha escolhido as duas", () => {
    const r = resolveSpaces({ familyFinancinhas: false, chosen: ["nexseed", "financinhas"] });
    expect(r.effective).toEqual(["nexseed"]);
    expect(r.financinhas).toBe(false);
    expect(redirectFor("/financinhas", r)).toEqual({ to: "/", reason: "sem_financinhas" });
  });
  it("B) adulto só NexSeed numa família com Financinhas: não a vê; a família continua com ela", () => {
    const r = resolveSpaces({ familyFinancinhas: true, chosen: ["nexseed"] });
    expect(r).toMatchObject({ nexseed: true, financinhas: false, familyFinancinhas: true, both: false });
  });
  it("C) adulto só Financinhas: entra em /financinhas e as rotas da NexSeed redirecionam", () => {
    const r = resolveSpaces({ familyFinancinhas: true, chosen: ["financinhas"] });
    expect(entrySpace(r, null)).toBe("financinhas");
    expect(redirectFor("/weekly-planner", r)).toEqual({ to: "/financinhas", reason: "sem_nexseed" });
    expect(redirectFor("/", r)?.to).toBe("/financinhas");
    expect(redirectFor("/settings", r)).toBeNull();
    expect(redirectFor("/children", r)).toBeNull();
    expect(redirectFor("/ajuda/financinhas", r)).toBeNull();
  });
  it("D) adulto com os dois: entra no último espaço usado", () => {
    const r = resolveSpaces({ familyFinancinhas: true, chosen: ["nexseed", "financinhas"] });
    expect(r.both).toBe(true);
    expect(entrySpace(r, "financinhas")).toBe("financinhas");
    expect(entrySpace(r, "nexseed")).toBe("nexseed");
    expect(entrySpace(r, null)).toBe("nexseed");
    expect(redirectFor("/financinhas", r)).toBeNull();
    expect(redirectFor("/roteiro-anual", r)).toBeNull();
  });
  it("só Financinhas numa família que a desligou: vê a NexSeed, com aviso", () => {
    const r = resolveSpaces({ familyFinancinhas: false, chosen: ["financinhas"] });
    expect(r).toMatchObject({ effective: ["nexseed"], fallbackToNexseed: true });
  });
  it("sem escolha guardada: NexSeed e, com a família ligada, a Financinhas", () => {
    expect(resolveSpaces({ familyFinancinhas: true, chosen: null }).effective).toEqual(["nexseed", "financinhas"]);
    expect(resolveSpaces({ familyFinancinhas: false, chosen: undefined }).effective).toEqual(["nexseed"]);
  });
  it("antes da migração 047 (sem o campo da família): conta como ligada, como era", () => {
    expect(resolveSpaces({ familyFinancinhas: undefined, chosen: null }).both).toBe(true);
  });
  it("o último espaço só vale se ainda o puder abrir", () => {
    const r = resolveSpaces({ familyFinancinhas: false, chosen: ["nexseed", "financinhas"] });
    expect(entrySpace(r, "financinhas")).toBe("nexseed");
  });
  it("classifica as rotas", () => {
    expect(routeSpace("/financial-literacy")).toBe("financinhas");
    expect(routeSpace("/financinhas/")).toBe("financinhas");
    expect(routeSpace("/financinhasx")).toBe("nexseed");
    expect(routeSpace("/accept-invite")).toBe("common");
    expect(routeSpace("/portfolio")).toBe("nexseed");
  });

  it("páginas da equipa: comuns para quem é da equipa, da NexSeed para os outros", () => {
    const finOnly = resolveSpaces({ familyFinancinhas: true, chosen: ["financinhas"] });
    for (const p of ["/agenda/triagem", "/admin/feedback", "/admin/feedback/"]) {
      expect(isTeamRoute(p)).toBe(true);
      expect(routeSpace(p, { teamAdmin: true })).toBe("common");
      expect(routeSpace(p)).toBe("nexseed");
      // membro da equipa só com a Financinhas: abre, no invólucro da Financinhas
      expect(redirectFor(p, finOnly, { teamAdmin: true })).toBeNull();
      expect(shellFor(p, finOnly, "financinhas", { teamAdmin: true })).toBe("financinhas");
      // quem não é da equipa continua sem acesso
      expect(redirectFor(p, finOnly)).toEqual({ to: "/financinhas", reason: "sem_nexseed" });
    }
    expect(isTeamRoute("/agenda")).toBe(false);
    expect(routeSpace("/agenda", { teamAdmin: true })).toBe("nexseed");
  });
  it("invólucro: as páginas da equipa seguem o último espaço, como as comuns", () => {
    const both = resolveSpaces({ familyFinancinhas: true, chosen: ["nexseed", "financinhas"] });
    expect(shellFor("/agenda/triagem", both, "financinhas", { teamAdmin: true })).toBe("financinhas");
    expect(shellFor("/agenda/triagem", both, "nexseed", { teamAdmin: true })).toBe("nexseed");
    expect(shellFor("/children", both, "financinhas")).toBe("financinhas");
    expect(shellFor("/financinhas", both, "nexseed")).toBe("financinhas");
    expect(shellFor("/weekly-planner", both, "financinhas")).toBe("nexseed");
    const nexOnly = resolveSpaces({ familyFinancinhas: true, chosen: ["nexseed"] });
    expect(shellFor("/children", nexOnly, "financinhas")).toBe("nexseed");
  });
});
