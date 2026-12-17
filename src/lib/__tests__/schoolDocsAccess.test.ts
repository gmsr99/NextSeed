// R-19 (noite 10) · Acesso aos "Documentos para a escola" e apagar os rascunhos
// deste aparelho. Dados fictícios (C1, C2).
import { describe, expect, it, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
import { canUseSchoolDocs, SCHOOL_DOCS_FEATURE } from "../schoolDocs/access";
import { clearFamilyDrafts, familyDraftKeys, projectKey, reportKey, sheetKey } from "../schoolDocs/storage";
import { sectionFor, activeMain } from "../navV2";

describe("quem abre os Documentos para a escola", () => {
  it("usa a mesma funcionalidade dos Relatórios", () => {
    expect(SCHOOL_DOCS_FEATURE).toBe("relatorios");
  });
  it("a equipa entra sempre, com a faturação ligada ou desligada", () => {
    expect(canUseSchoolDocs({ isTeam: true, billingEnabled: true, plan: "comunidade" })).toBe(true);
    expect(canUseSchoolDocs({ isTeam: true, billingEnabled: false, plan: null })).toBe(true);
  });
  it("com a faturação desligada, todas as famílias entram", () => {
    expect(canUseSchoolDocs({ isTeam: false, billingEnabled: false, plan: null })).toBe(true);
    expect(canUseSchoolDocs({ isTeam: false, billingEnabled: false, plan: "comunidade" })).toBe(true);
  });
  it("com a faturação ligada: Família entra, Comunidade não", () => {
    expect(canUseSchoolDocs({ isTeam: false, billingEnabled: true, plan: "familia" })).toBe(true);
    expect(canUseSchoolDocs({ isTeam: false, billingEnabled: true, plan: "comunidade" })).toBe(false);
    // Sem plano conhecido conta como Comunidade
    expect(canUseSchoolDocs({ isTeam: false, billingEnabled: true, plan: null })).toBe(false);
  });
});

describe("menu Registo", () => {
  it("tem a entrada ao lado de Relatórios, com a mesma funcionalidade", () => {
    const tabs = sectionFor("/documentos-escola", { forumOn: false })!.tabs;
    const i = tabs.findIndex((t) => t.url === "/reports");
    expect(tabs[i + 1]).toEqual({ label: "Documentos para a escola", url: "/documentos-escola", feature: "relatorios" });
    expect(activeMain("/documentos-escola")).toBe("registo");
  });
});

function memoryStorage(initial: Record<string, string>): Storage {
  const m = new Map(Object.entries(initial));
  return {
    get length() { return m.size; },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => { m.set(k, v); },
    removeItem: (k: string) => { m.delete(k); },
    clear: () => m.clear(),
  };
}

describe("Apagar os rascunhos deste aparelho", () => {
  const C1 = "11111111-1111-4111-8111-111111111111";
  const C2 = "22222222-2222-4222-8222-222222222222";
  const OUTRA = "33333333-3333-4333-8333-333333333333"; // criança de outra família, no mesmo navegador

  const seed = () => memoryStorage({
    [sheetKey(C1)]: "{}",
    [reportKey(C1, "2026-09-01", "2026-12-19")]: "{}",
    [projectKey(C2, "2026/2027")]: "{}",
    [sheetKey(OUTRA)]: "{}",
    [reportKey(OUTRA, "2026-09-01", "2026-12-19")]: "{}",
    "nexseed:conversao-dispensada": "[]",
    "nexseed:navegacao": "v2",
    ["nexseed:docs-escola:v2:ficha:" + C1]: "{}", // outra versão do formato: não é desta função
  });

  it("encontra só as chaves das crianças desta família", () => {
    const s = seed();
    expect(familyDraftKeys([C1, C2], s).sort()).toEqual([
      projectKey(C2, "2026/2027"), reportKey(C1, "2026-09-01", "2026-12-19"), sheetKey(C1),
    ].sort());
  });

  it("apaga as da família e deixa as outras (outra família, outras chaves da app)", () => {
    const s = seed();
    expect(clearFamilyDrafts([C1, C2], s)).toBe(3);
    expect(s.getItem(sheetKey(C1))).toBeNull();
    expect(s.getItem(projectKey(C2, "2026/2027"))).toBeNull();
    expect(s.getItem(sheetKey(OUTRA))).toBe("{}");
    expect(s.getItem(reportKey(OUTRA, "2026-09-01", "2026-12-19"))).toBe("{}");
    expect(s.getItem("nexseed:conversao-dispensada")).toBe("[]");
    expect(s.getItem("nexseed:navegacao")).toBe("v2");
    expect(s.getItem("nexseed:docs-escola:v2:ficha:" + C1)).toBe("{}");
  });

  it("sem crianças ou sem rascunhos não apaga nada", () => {
    const s = seed();
    expect(clearFamilyDrafts([], s)).toBe(0);
    expect(s.length).toBe(8);
  });
});
