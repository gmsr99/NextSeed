import { describe, expect, it, vi } from "vitest";
import { authErrorMessage } from "../authErrors";

describe("authErrorMessage (T-27)", () => {
  it("sem erro devolve null", () => {
    expect(authErrorMessage(null)).toBeNull();
  });

  it("limite de emails, pelo código e pela mensagem", () => {
    const porCodigo = authErrorMessage({ code: "over_email_send_rate_limit", status: 429, message: "email rate limit exceeded" });
    const porMensagem = authErrorMessage({ message: "email rate limit exceeded" });
    expect(porCodigo).toMatch(/muitos pedidos/);
    expect(porMensagem).toBe(porCodigo);
    expect(porCodigo).not.toMatch(/rate limit/i);
  });

  it("credenciais erradas e conta existente", () => {
    expect(authErrorMessage({ message: "Invalid login credentials" })).toMatch(/password não estão certos/);
    expect(authErrorMessage({ code: "user_already_exists" })).toMatch(/Já existe uma conta/);
  });

  it("caso desconhecido: frase genérica em português, detalhe na consola", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(authErrorMessage({ message: "something odd" })).toMatch(/Tenta outra vez/);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
