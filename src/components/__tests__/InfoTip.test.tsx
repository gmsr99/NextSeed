import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import InfoTip from "../InfoTip";

describe("InfoTip", () => {
  it("abre e fecha ao toque", () => {
    render(<InfoTip label="Teste">Explicação</InfoTip>);
    // O texto existe sempre uma vez, escondido, para leitores de ecrã
    expect(screen.getAllByText("Explicação")).toHaveLength(1);
    const b = screen.getByRole("button", { name: "Ajuda: Teste" });
    fireEvent.click(b);
    expect(screen.getAllByText("Explicação")).toHaveLength(2);
    fireEvent.click(b);
    expect(screen.getAllByText("Explicação")).toHaveLength(1);
  });
  it("o botão é descrito pelo texto da ajuda (aria-describedby)", () => {
    render(<InfoTip label="Teste">Explicação</InfoTip>);
    const b = screen.getByRole("button", { name: "Ajuda: Teste" });
    expect(b).toHaveAccessibleDescription("Explicação");
  });
  it("aberto pelo rato: o clique fixa-o e o Escape fecha-o, mesmo com o rato por cima", () => {
    render(<InfoTip label="Teste">Explicação</InfoTip>);
    const b = screen.getByRole("button", { name: "Ajuda: Teste" });
    const enter = () => {
      const e = new Event("pointerover", { bubbles: true });
      Object.defineProperty(e, "pointerType", { value: "mouse" });
      fireEvent(b, e);
    };
    enter();
    expect(screen.getAllByText("Explicação")).toHaveLength(2);
    fireEvent.click(b);
    expect(screen.getAllByText("Explicação")).toHaveLength(2);
    enter();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(screen.getAllByText("Explicação")).toHaveLength(1);
    // depois de fechar, a passagem do rato só volta a abrir quando o ponteiro sai e volta
    enter();
    expect(screen.getAllByText("Explicação")).toHaveLength(1);
    const leave = new Event("pointerout", { bubbles: true });
    Object.defineProperty(leave, "pointerType", { value: "mouse" });
    fireEvent(b, leave);
    // aberto só pelo rato (sem clique), o Escape também fecha à primeira
    enter();
    expect(screen.getAllByText("Explicação")).toHaveLength(2);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(screen.getAllByText("Explicação")).toHaveLength(1);
  });
});
