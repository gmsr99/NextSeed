import { describe, expect, it } from "vitest";
import { captureOrigin, clearOrigin, normalizeOrigin, originFromUrl, readOrigin, saveOrigin, ORIGIN_KEY } from "../origin";

function mem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
}
const broken = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } };

describe("códigos de origem (I-57)", () => {
  it("normaliza e recusa códigos mal escritos", () => {
    expect(normalizeOrigin(" maesinsta ")).toBe("MAESINSTA");
    expect(normalizeOrigin("feira-2027_lx")).toBe("FEIRA-2027_LX");
    for (const v of ["", "a", "com espaço", "<script>", "x".repeat(33), "%E0%A4%A", null]) expect(normalizeOrigin(v as string)).toBeNull();
  });

  it("lê /r/CODIGO e ?origem=", () => {
    expect(originFromUrl("/r/Insta1", "")).toEqual({ code: "INSTA1", fromPath: true });
    expect(originFromUrl("/", "?origem=insta1&x=2")).toEqual({ code: "INSTA1", fromPath: false });
    expect(originFromUrl("/weekly-planner", "")).toEqual({ code: null, fromPath: false });
  });

  it("/r/CODIGO guarda e leva ao registo; código inválido não guarda mas leva na mesma", () => {
    const s = mem();
    expect(captureOrigin({ pathname: "/r/insta1", search: "", hash: "" }, s)).toBe("/login?registo=1");
    expect(s.m.get(ORIGIN_KEY)).toBe("INSTA1");
    const s2 = mem();
    expect(captureOrigin({ pathname: "/r/%%%", search: "", hash: "" }, s2)).toBe("/login?registo=1");
    expect(s2.m.size).toBe(0);
  });

  it("?origem= sai do endereço e o resto fica", () => {
    const s = mem();
    expect(captureOrigin({ pathname: "/login", search: "?origem=insta1&x=2", hash: "#a" }, s)).toBe("/login?x=2#a");
    expect(readOrigin(s)).toBe("INSTA1");
    expect(captureOrigin({ pathname: "/", search: "?x=1", hash: "" }, s)).toBeNull();
  });

  it("sem armazenamento (modo privado antigo) não rebenta", () => {
    expect(() => saveOrigin("X1", broken)).not.toThrow();
    expect(readOrigin(broken)).toBeNull();
    expect(() => clearOrigin(broken)).not.toThrow();
    expect(captureOrigin({ pathname: "/r/x1", search: "", hash: "" }, broken)).toBe("/login?registo=1");
  });

  it("limpa depois do registo", () => {
    const s = mem();
    saveOrigin("X1", s);
    clearOrigin(s);
    expect(readOrigin(s)).toBeNull();
  });
});
