import { describe, expect, it, vi } from "vitest";
import { fetchAll, isServiceCaller, jwtRole } from "../../../supabase/functions/send-sunday-reminder/lib";

const jwt = (role: string) => `h.${btoa(JSON.stringify({ role })).replace(/=+$/, "")}.s`;
const reply = (status: number) => vi.fn(async () => new Response("{}", { status })) as unknown as typeof fetch;

describe("lembrete de domingo: quem pode chamar", () => {
  it("aceita a chave de serviço da função sem ir à rede", async () => {
    const f = reply(500);
    expect(await isServiceCaller("sb_secret_x", "sb_secret_x", "https://p", f)).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it("aceita a chave antiga em JWT quando o Auth a confirma", async () => {
    expect(await isServiceCaller(jwt("service_role"), "sb_secret_x", "https://p", reply(200))).toBe(true);
  });
  it("recusa um JWT que se diz service_role e o Auth não confirma", async () => {
    expect(await isServiceCaller(jwt("service_role"), "sb_secret_x", "https://p", reply(401))).toBe(false);
  });
  it("recusa utilizadores, anónimos, vazio e falhas de rede", async () => {
    const f = reply(200);
    for (const t of [jwt("authenticated"), jwt("anon"), "", "lixo"]) expect(await isServiceCaller(t, "k", "https://p", f)).toBe(false);
    expect(f).not.toHaveBeenCalled();
    const down = vi.fn(async () => { throw new Error("rede"); }) as unknown as typeof fetch;
    expect(await isServiceCaller(jwt("service_role"), "k", "https://p", down)).toBe(false);
  });
  it("lê o papel de um JWT", () => {
    expect(jwtRole(jwt("service_role"))).toBe("service_role");
    expect(jwtRole("lixo")).toBeNull();
  });
});

describe("lembrete de domingo: leitura completa", () => {
  it("junta as páginas todas", async () => {
    const rows = Array.from({ length: 5 }, (_, i) => i);
    const got = await fetchAll(async (a, b) => ({ data: rows.slice(a, b + 1), error: null }), 2);
    expect(got).toEqual(rows);
  });
  it("falha em vez de devolver dados a menos", async () => {
    await expect(fetchAll(async () => ({ data: null, error: { message: "x" } }))).rejects.toThrow("x");
  });
});
