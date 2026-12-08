import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { COUPON, LOOKUP_KEYS, checkKey, form, planCoupon, planPrices, validateConfig } from "../../../scripts/stripe/plan.mjs";

const cfg = {
  currency: "eur",
  prices: Object.fromEntries(LOOKUP_KEYS.map((k, i) => [k, (i + 1) * 100])),
};

describe("setup do Stripe (configuração como código)", () => {
  it("o exemplo no repositório só tem zeros (os valores não são públicos)", () => {
    const example = JSON.parse(readFileSync(resolve(__dirname, "../../../stripe.config.example.json"), "utf8"));
    expect(Object.values(example.prices).every((v) => v === 0)).toBe(true);
    expect(validateConfig(example).length).toBeGreaterThan(0); // com zeros, recusa
  });
  it("valida chaves e valores", () => {
    expect(validateConfig(cfg)).toEqual([]);
    expect(validateConfig({ ...cfg, currency: "usd" })).toHaveLength(1);
    expect(validateConfig({ currency: "eur", prices: { ...cfg.prices, familia_9_mensal: 1 } })).toHaveLength(1);
    expect(validateConfig({ currency: "eur", prices: { ...cfg.prices, familia_1_mensal: 9.5 } })).toHaveLength(1);
  });
  it("Stripe vazio: cria os 6 preços", () => {
    const ops = planPrices([], cfg);
    expect(ops.filter((o) => o.op === "create")).toHaveLength(6);
  });
  it("segunda vez: não cria nada (idempotente)", () => {
    const existing = LOOKUP_KEYS.map((k) => ({
      id: `price_${k}`, lookup_key: k, unit_amount: cfg.prices[k], currency: "eur", active: true,
      recurring: { interval: k.endsWith("mensal") ? "month" : "year" }, product: "nexseed_familia",
    }));
    expect(planPrices(existing, cfg).every((o) => o.op === "keep")).toBe(true);
  });
  it("valor mudou: cria um novo e arquiva o anterior", () => {
    const existing = [{ id: "price_old", lookup_key: "familia_1_mensal", unit_amount: 1, currency: "eur", active: true, recurring: { interval: "month" }, product: "nexseed_familia" }];
    const op = planPrices(existing, cfg).find((o) => o.key === "familia_1_mensal")!;
    expect(op).toMatchObject({ op: "create", archive: "price_old" });
  });
  it("cupão: 50 %, 3 meses, 20 vagas; avisa se for diferente", () => {
    expect(COUPON).toMatchObject({ id: "ARRANQUE50", percent_off: 50, duration: "repeating", duration_in_months: 3, max_redemptions: 20 });
    expect(planCoupon(null)).toEqual({ op: "create" });
    expect(planCoupon({ ...COUPON })).toEqual({ op: "keep" });
    expect(planCoupon({ ...COUPON, percent_off: 40 })).toEqual({ op: "differs", fields: ["percent_off"] });
  });
  it("nunca usa chaves live sem --live", () => {
    expect(checkKey("sk_test_x", false)).toBeNull();
    expect(checkKey("sk_live_x", false)).not.toBeNull();
    expect(checkKey("sk_test_x", true)).not.toBeNull();
    expect(checkKey("sk_live_x", true)).toBeNull();
    expect(checkKey("", false)).not.toBeNull();
  });
  it("codifica o corpo no formato do Stripe", () => {
    const body = form({ a: 1, b: { c: "x" }, d: ["e", "f"], g: [{ h: 1 }], skip: undefined }).toString();
    expect(decodeURIComponent(body)).toBe("a=1&b[c]=x&d[0]=e&d[1]=f&g[0][h]=1");
  });
});
