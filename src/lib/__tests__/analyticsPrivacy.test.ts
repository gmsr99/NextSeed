// T-32: analytics_events sem emails nem textos livres.
import { describe, expect, it, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
import { sanitizeProps } from "../analytics";

describe("sanitizeProps (T-32)", () => {
  it("mantém números, booleanos e textos curtos", () => {
    expect(sanitizeProps({ step: 3, done: true, tier: "familia_2", x: null })).toEqual({ step: 3, done: true, tier: "familia_2", x: null });
  });
  it("tira emails, textos longos, objetos e listas", () => {
    const out = sanitizeProps({ email: "alguem@exemplo.invalid", via: "de alguem@exemplo.invalid", nota: "a".repeat(61),
      obj: { a: 1 }, lista: [1, 2], n: Number.NaN, "chave estranha": 1 });
    expect(out).toEqual({});
  });
});
