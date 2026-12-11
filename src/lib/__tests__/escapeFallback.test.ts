// T-23: o Escape de reserva só fecha a janela de cima, e só quando o Radix não o tratou.
import { describe, expect, it, beforeEach } from "vitest";
import { shouldFallbackClose } from "../escapeFallback";

const dialog = (state = "open") => {
  const d = document.createElement("div");
  d.setAttribute("role", "dialog");
  d.setAttribute("data-state", state);
  document.body.appendChild(d);
  return d;
};
const esc = (init: KeyboardEventInit = {}) => new KeyboardEvent("keydown", { key: "Escape", cancelable: true, ...init });

describe("shouldFallbackClose (T-23)", () => {
  beforeEach(() => { document.body.innerHTML = ""; });

  it("fecha a janela aberta quando ninguém tratou o Escape", () => {
    expect(shouldFallbackClose(esc(), dialog())).toBe(true);
  });
  it("não faz nada quando o Radix já o tratou (preventDefault)", () => {
    const e = esc();
    e.preventDefault();
    expect(shouldFallbackClose(e, dialog())).toBe(false);
  });
  it("só a janela de cima (a última aberta)", () => {
    const baixo = dialog();
    const cima = dialog();
    expect(shouldFallbackClose(esc(), baixo)).toBe(false);
    expect(shouldFallbackClose(esc(), cima)).toBe(true);
  });
  it("com uma ajuda ou menu aberto por cima, deixa-o fechar primeiro", () => {
    const d = dialog();
    const pop = document.createElement("div");
    pop.setAttribute("data-radix-popper-content-wrapper", "");
    document.body.appendChild(pop);
    expect(shouldFallbackClose(esc(), d)).toBe(false);
  });
  it("outras teclas, janelas a fechar e escrita com acentos (composição) ficam de fora", () => {
    expect(shouldFallbackClose(new KeyboardEvent("keydown", { key: "Enter" }), dialog())).toBe(false);
    expect(shouldFallbackClose(esc(), dialog("closed"))).toBe(false);
    expect(shouldFallbackClose(esc({ isComposing: true }), dialog())).toBe(false);
    expect(shouldFallbackClose(esc(), null)).toBe(false);
  });
});
