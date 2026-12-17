// Migração 064 (relatório de segurança de 17 dez, A2): a quem não pode ligar a
// Financinhas, o "O que querem usar?" mostra só a NexSeed.
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import SpacesChoice from "../SpacesChoice";

describe("SpacesChoice", () => {
  it("mostra as três opções a quem pode ligar a Financinhas", () => {
    render(<SpacesChoice onConfirm={() => {}} />);
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("sem poder ligar: só a NexSeed, e confirma a NexSeed mesmo com outra escolha inicial", () => {
    const onConfirm = vi.fn();
    render(<SpacesChoice initial="ambas" allowFinancinhas={false} onConfirm={onConfirm} />);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(1);
    expect(radios[0]).toHaveTextContent("NexSeed");
    expect(screen.queryByText("Financinhas")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onConfirm).toHaveBeenCalledWith("nexseed");
  });
});
