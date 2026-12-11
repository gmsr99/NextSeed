import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PlanActions } from "../PlanActions";

const defaultProps = {
  planId: null,
  saving: false,
  sending: false,
  sent: false,
  onBack: vi.fn(),
  onSave: vi.fn(),
  onDownload: vi.fn(),
  onDownloadCompact: vi.fn(),
  onSendEmail: vi.fn(),
};

/** Abre o menu "Mais" (Radix abre com o teclado no jsdom). */
function openMore() {
  const trigger = screen.getByRole("button", { name: "Mais ações do plano" });
  trigger.focus();
  fireEvent.keyDown(trigger, { key: "Enter" });
}

describe("PlanActions (M2: um só botão principal)", () => {
  it("plano por guardar: o principal é Guardar plano e o email vai para Mais", () => {
    const onSave = vi.fn(), onSendEmail = vi.fn();
    render(<PlanActions {...defaultProps} onSave={onSave} onSendEmail={onSendEmail} />);
    fireEvent.click(screen.getByRole("button", { name: /Guardar plano/ }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: /Enviar por email/ })).toBeNull();
    openMore();
    fireEvent.click(screen.getByRole("menuitem", { name: /Enviar por email/ }));
    expect(onSendEmail).toHaveBeenCalledTimes(1);
  });

  it("plano guardado sem alterações: o principal é Enviar por email; não há Guardar", () => {
    const onSendEmail = vi.fn();
    render(<PlanActions {...defaultProps} planId="abc" unsaved={false} onSendEmail={onSendEmail} />);
    fireEvent.click(screen.getByRole("button", { name: /Enviar por email/ }));
    expect(onSendEmail).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: /Guardar/ })).toBeNull();
    expect(screen.getByText("Ajustar e gerar de novo")).toBeInTheDocument();
  });

  it("plano guardado com atividades trocadas: Guardar alterações em destaque", () => {
    render(<PlanActions {...defaultProps} planId="abc" unsaved />);
    expect(screen.getByRole("button", { name: /Guardar alterações/ })).toBeInTheDocument();
  });

  it("voltar ao formulário, PDFs e folha para imprimir", () => {
    const onBack = vi.fn(), onDownload = vi.fn(), onDownloadCompact = vi.fn();
    render(<PlanActions {...defaultProps} onBack={onBack} onDownload={onDownload} onDownloadCompact={onDownloadCompact} />);
    fireEvent.click(screen.getByText("Voltar ao formulário"));
    fireEvent.click(screen.getByRole("button", { name: /Descarregar PDFs/ }));
    openMore();
    fireEvent.click(screen.getByRole("menuitem", { name: /Folha para imprimir/ }));
    expect([onBack, onDownload, onDownloadCompact].map((f) => f.mock.calls.length)).toEqual([1, 1, 1]);
  });

  it("a guardar: botão desativado e texto do que está a acontecer", () => {
    render(<PlanActions {...defaultProps} saving />);
    expect(screen.getByRole("button", { name: /A guardar/ })).toBeDisabled();
  });

  it("a enviar e enviado: botão desativado", () => {
    const { rerender } = render(<PlanActions {...defaultProps} planId="abc" unsaved={false} sending />);
    expect(screen.getByRole("button", { name: /A enviar/ })).toBeDisabled();
    rerender(<PlanActions {...defaultProps} planId="abc" unsaved={false} sent />);
    expect(screen.getByRole("button", { name: /Email enviado/ })).toBeDisabled();
  });
});
