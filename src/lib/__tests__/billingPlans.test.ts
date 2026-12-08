import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
vi.mock("../supabase", () => ({ supabase: {} }));
import {
  ALWAYS_FREE, FEATURES, FEATURE_LABEL, FEATURE_PLAN, FREE_FEATURES, familiaExtras, featuresOf, lookupKey, planHas, tierFor,
} from "../billing/plans";
import * as server from "../../../supabase/functions/_shared/billing";
import { resolveEntitlements, canSeeBilling } from "../../hooks/useEntitlements";

describe("matriz de funcionalidades (I-04, provisória)", () => {
  it("tem as 14 chaves pedidas, cada uma com plano e nome", () => {
    expect(FEATURES).toHaveLength(14);
    for (const f of FEATURES) {
      expect(["comunidade", "familia"]).toContain(FEATURE_PLAN[f]);
      expect(FEATURE_LABEL[f].length).toBeGreaterThan(2);
    }
  });
  it("grátis: fórum, agendas, para ti, diário, exportar e um plano de experiência", () => {
    expect([...FREE_FEATURES].sort()).toEqual(
      ["agenda_comunidade", "agenda_familia", "diario", "exportar_dados", "forum", "para_ti", "plano_experiencia"].sort(),
    );
  });
  it("pago: plano semanal, rumo, portefólio, relatórios, financinhas, google e fotos", () => {
    expect([...familiaExtras()].sort()).toEqual(
      ["agenda_sync_google", "diario_fotos", "financinhas", "plano_semanal", "portefolio", "relatorios", "rumo_do_ano"].sort(),
    );
  });
  it("a rede e a exportação nunca ficam atrás de pagamento", () => {
    for (const f of ALWAYS_FREE) expect(FEATURE_PLAN[f]).toBe("comunidade");
  });
  it("o Família tem tudo; o Comunidade só o grátis", () => {
    expect(featuresOf("familia")).toHaveLength(FEATURES.length);
    expect(planHas("comunidade", "portefolio")).toBe(false);
    expect(planHas("comunidade", "forum")).toBe(true);
    expect(planHas("familia", "portefolio")).toBe(true);
  });
  it("a lista grátis do servidor (migração 050) é igual à da matriz", () => {
    const sql = readFileSync(resolve(__dirname, "../../../supabase/migrations/050_billing.sql"), "utf8");
    const m = /values \(true, false, array\[([^\]]+)\]\)/.exec(sql);
    expect(m).not.toBeNull();
    const fromSql = m![1].split(",").map((s) => s.trim().replace(/'/g, "")).sort();
    expect(fromSql).toEqual([...FREE_FEATURES].sort());
  });
});

describe("escalão do plano Família", () => {
  it("família sem crianças paga o escalão 1", () => {
    expect(tierFor([])).toBe(1);
  });
  it("conta as crianças até 3 (teto)", () => {
    expect(tierFor(["1º ano"])).toBe(1);
    expect(tierFor(["1º ano", "Pré-escolar"])).toBe(2);
    expect(tierFor(["1º ano", "2º ano", "3º ano"])).toBe(3);
    expect(tierFor(["1º ano", "2º ano", "3º ano", "4º ano"])).toBe(3);
  });
  it("as crianças do 5.º e do 6.º ano não contam; pré-escolar conta", () => {
    expect(tierFor(["5º ano", "6º ano"])).toBe(1);
    expect(tierFor(["Pré-escolar 3 anos", "6º ano"])).toBe(1);
    expect(tierFor(["Pré-escolar 4 anos", "Pré-escolar 5/6 anos", "5º ano"])).toBe(2);
  });
  it("cliente e servidor dão o mesmo escalão e a mesma lookup_key", () => {
    const cases = [[], ["5º ano"], ["1º ano", "6º ano"], ["1º ano", "2º ano"], ["1º ano", "2º ano", "3º ano", "4º ano"]];
    for (const c of cases) expect(server.tierFor(c)).toBe(tierFor(c));
    expect(server.lookupKey(2, "anual")).toBe(lookupKey(2, "anual"));
    expect(server.ALL_LOOKUP_KEYS).toEqual([
      "familia_1_mensal", "familia_1_anual", "familia_2_mensal", "familia_2_anual", "familia_3_mensal", "familia_3_anual",
    ]);
  });
  it("lê a lookup_key de volta e recusa chaves desconhecidas", () => {
    expect(server.parseLookupKey("familia_3_anual")).toEqual({ tier: 3, interval: "anual" });
    expect(server.parseLookupKey("familia_4_mensal")).toBeNull();
    expect(server.parseLookupKey("outra")).toBeNull();
    expect(server.parseLookupKey(null)).toBeNull();
  });
});

describe("programa de arranque: cupão", () => {
  const base = { interval: "mensal" as const, enrolled: true, usedSlots: 0 };
  it("só no mensal", () => {
    expect(server.programCouponApplies(base)).toBe(true);
    expect(server.programCouponApplies({ ...base, interval: "anual" })).toBe(false);
  });
  it("só com inscrição ativa", () => {
    expect(server.programCouponApplies({ ...base, enrolled: false })).toBe(false);
  });
  it("até 20 vagas; quem já o tem não ocupa outra", () => {
    expect(server.programCouponApplies({ ...base, usedSlots: 19 })).toBe(true);
    expect(server.programCouponApplies({ ...base, usedSlots: 20 })).toBe(false);
    expect(server.programCouponApplies({ ...base, usedSlots: 20, alreadyHasCoupon: true })).toBe(true);
  });
});

describe("useEntitlements: hoje deixa tudo aberto", () => {
  it("faturação desligada: Família e tudo aberto, mesmo sem plano", () => {
    const e = resolveEntitlements({ billingEnabled: false, plan: "comunidade" });
    expect(e.plan).toBe("familia");
    for (const f of FEATURES) expect(e.has(f)).toBe(true);
  });
  it("faturação ligada: segue o plano do servidor", () => {
    const c = resolveEntitlements({ billingEnabled: true, plan: "comunidade" });
    expect(c.has("forum")).toBe(true);
    expect(c.has("portefolio")).toBe(false);
    expect(resolveEntitlements({ billingEnabled: true, plan: null }).plan).toBe("comunidade");
  });
  it("ecrãs de pagamento: só a equipa enquanto estiver desligada", () => {
    expect(canSeeBilling(false, false)).toBe(false);
    expect(canSeeBilling(false, true)).toBe(true);
    expect(canSeeBilling(true, false)).toBe(true);
  });
});
