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
});
