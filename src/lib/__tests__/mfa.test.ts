import { describe, expect, it } from "vitest";
import { cleanTotpCode, isMfaRoute, mfaGate } from "../mfa";

describe("verificação em dois passos (T-32)", () => {
  const base = { required: true, isTeam: true, currentLevel: "aal1", hasVerifiedFactor: true };
  it("regra desligada ou família: segue sempre", () => {
    expect(mfaGate({ ...base, required: false })).toBe("ok");
    expect(mfaGate({ ...base, isTeam: false })).toBe("ok");
  });
  it("equipa com a regra ligada: pede o código, ou leva a configurar", () => {
    expect(mfaGate(base)).toBe("verify");
    expect(mfaGate({ ...base, hasVerifiedFactor: false })).toBe("enroll");
    expect(mfaGate({ ...base, currentLevel: "aal2" })).toBe("ok");
  });
  it("páginas da equipa e moderação do Fórum", () => {
    for (const p of ["/equipa/programa", "/equipa/crm", "/admin/feedback", "/agenda/triagem", "/forum/moderacao"]) expect(isMfaRoute(p), p).toBe(true);
    for (const p of ["/", "/forum", "/equipamento", "/agenda", "/settings"]) expect(isMfaRoute(p), p).toBe(false);
  });
  it("código de 6 algarismos, com espaços pelo meio", () => {
    expect(cleanTotpCode("123 456")).toBe("123456");
    expect(cleanTotpCode("12345")).toBeNull();
    expect(cleanTotpCode("12345a")).toBeNull();
  });
});
