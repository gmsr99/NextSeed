import { describe, it, expect, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
const { classifyFailure, retryDelayMs, GEMINI_MESSAGES } = await import("../geminiCall");

describe("falhas do Gemini (P-37)", () => {
  it("reconhece o limite, tanto na função antiga (502) como na nova (429)", () => {
    expect(classifyFailure(502, { error: "Gemini 429", detail: "RESOURCE_EXHAUSTED" }).kind).toBe("quota");
    expect(classifyFailure(429, { error: "Gemini 429", code: "quota", retryAfter: 37 })).toMatchObject({ kind: "quota", retryAfter: 37 });
  });

  it("reconhece o serviço ocupado e a sessão expirada", () => {
    expect(classifyFailure(502, { error: "Gemini 503", detail: "The model is overloaded" }).kind).toBe("busy");
    expect(classifyFailure(401, { msg: "Invalid JWT" }).kind).toBe("session");
    expect(classifyFailure(400, { error: "Prompt demasiado longo" }).kind).toBe("other");
  });

  it("espera pouco quando o limite é por minuto e não insiste quando é do dia", () => {
    expect(retryDelayMs({ kind: "quota", retryAfter: 12, detail: "" }, 0)).toBe(12500);
    expect(retryDelayMs({ kind: "quota", retryAfter: 3600, detail: "" }, 0)).toBeNull();
    expect(retryDelayMs({ kind: "busy", detail: "" }, 0)).toBe(5000);
    expect(retryDelayMs({ kind: "busy", detail: "" }, 2)).toBeNull();
    expect(retryDelayMs({ kind: "session", detail: "" }, 0)).toBeNull();
    expect(retryDelayMs({ kind: "other", detail: "" }, 1)).toBeNull();
  });
});

describe("limite diário da família (T-18)", () => {
  it("não volta a tentar e explica que volta amanhã", () => {
    const c = classifyFailure(429, { error: "limite", code: "daily_limit" });
    expect(c.kind).toBe("daily");
    expect(retryDelayMs(c, 0)).toBeNull();
    expect(GEMINI_MESSAGES.daily).toMatch(/amanhã/i);
  });
  it("a resposta da função já não traz detalhes internos, mas o código chega", () => {
    expect(classifyFailure(429, { error: "Gemini 429", code: "quota", retryAfter: 12 })).toMatchObject({ kind: "quota", retryAfter: 12 });
  });
});
