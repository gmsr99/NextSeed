import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import InfoTip from "../InfoTip";

describe("InfoTip", () => {
  it("abre e fecha ao toque", () => {
    render(<InfoTip label="Teste">Explicação</InfoTip>);
    expect(screen.queryByText("Explicação")).toBeNull();
    const b = screen.getByRole("button", { name: "Ajuda: Teste" });
    fireEvent.click(b);
    expect(screen.getByText("Explicação")).toBeTruthy();
    fireEvent.click(b);
    expect(screen.queryByText("Explicação")).toBeNull();
  });
});
