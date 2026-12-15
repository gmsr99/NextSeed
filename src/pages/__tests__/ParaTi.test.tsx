// I-46 · "Para ti": a página nos três níveis, com os hooks simulados
// (sem Supabase nem layout).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
const RR_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true };
import type { ReactNode } from "react";

const state = { isAdmin: true, lidas: new Set<string>() };
const setLida = vi.fn();

vi.mock("@/components/AppLayout", () => ({ default: ({ children }: { children: ReactNode }) => <>{children}</> }));
vi.mock("@/hooks/useIsTeamAdmin", () => ({ useIsTeamAdmin: () => ({ isAdmin: state.isAdmin, isLoading: false }) }));
vi.mock("@/hooks/useParaTiLidas", () => ({
  useParaTiLidas: () => ({ lidas: state.lidas, isLoading: false, setLida, saving: false, failed: false }),
}));

import ParaTi from "../ParaTi";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]} future={RR_FUTURE}>
      <Routes>
        <Route path="/para-ti" element={<ParaTi />} />
        <Route path="/para-ti/:percurso" element={<ParaTi />} />
        <Route path="/para-ti/:percurso/:leitura" element={<ParaTi />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  state.isAdmin = true;
  state.lidas = new Set();
  setLida.mockClear();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

describe("Para ti", () => {
  it("mostra a palavra da semana, os percursos e 'Quando é demais'", () => {
    // Data fixa: a palavra da semana muda com a data e pode ser um rascunho,
    // o que mudava a contagem das etiquetas abaixo.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T10:00:00Z"));
    renderAt("/para-ti");
    vi.useRealTimers();
    expect(screen.getByText("A palavra desta semana")).toBeInTheDocument();
    expect(screen.getByText("Cuidar de ti")).toBeInTheDocument();
    expect(screen.getByText("Os dois papéis")).toBeInTheDocument();
    // a equipa vê também os 5 percursos novos, em rascunho (I-54)
    expect(screen.getAllByText("Ainda não começado")).toHaveLength(7);
    // + 1 nas semanas em que a palavra da semana ainda é rascunho (muda com a data)
    const palavraRascunho = within(screen.getByText("A palavra desta semana")).queryAllByText("Rascunho").length;
    expect(screen.getAllByText("Rascunho")).toHaveLength(5 + palavraRascunho);
    expect(screen.getByText(/Quando é demais/)).toBeInTheDocument();
  });

  it("uma família só vê o que está revisto, sem a etiqueta Rascunho (I-54)", () => {
    state.isAdmin = false;
    renderAt("/para-ti");
    expect(screen.getAllByText("Ainda não começado")).toHaveLength(2);
    expect(screen.queryByText("Rascunho")).toBeNull();
    expect(screen.queryByText("Rotina sem rigidez")).toBeNull();
  });

  it("uma família que abre um percurso em rascunho volta ao Para ti", () => {
    state.isAdmin = false;
    renderAt("/para-ti/rotina-sem-rigidez");
    expect(screen.queryByText("Rotina sem rigidez")).toBeNull();
  });

  it("Caixa de ferramentas: escolher um tema mostra as leituras desse tema, de vários percursos", () => {
    state.isAdmin = false;
    renderAt("/para-ti/caixa-de-ferramentas");
    expect(screen.getByRole("heading", { name: "Caixa de ferramentas" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "comunicação" }));
    expect(screen.getByText("Dizer o que vês, não o que pensas")).toBeInTheDocument();
    expect(screen.getByText("A carga que não se vê")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "limites" }));
    expect(screen.getByText("Dizer não sem culpa")).toBeInTheDocument();
    expect(screen.queryByText("Dizer o que vês, não o que pensas")).toBeNull();
  });

  it("abrir a página conta como ter visto a palavra desta semana", () => {
    localStorage.clear();
    renderAt("/para-ti");
    expect(Object.keys(localStorage).some((k) => k.startsWith("nexseed:para-ti:palavra:"))).toBe(true);
  });

  it("no percurso, as lidas têm visto e o progresso conta", () => {
    state.lidas = new Set(["uma-so-coisa"]);
    renderAt("/para-ti/cuidar-de-ti");
    expect(screen.getByText("1 de 5 lidas")).toBeInTheDocument();
    expect(screen.getByLabelText("Lida")).toBeInTheDocument();
    expect(screen.getAllByLabelText("Por ler")).toHaveLength(4);
  });

  it("na leitura, 'Li esta' marca e há 'Seguinte'", () => {
    renderAt("/para-ti/cuidar-de-ti/uma-so-coisa");
    expect(screen.getByRole("heading", { name: "Uma só coisa" })).toBeInTheDocument();
    expect(screen.getByText("Se hoje não correu assim")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Li esta/ }));
    expect(setLida).toHaveBeenCalledWith("uma-so-coisa", true);
    expect(screen.getByText(/Seguinte: O teu tempo também vai para o calendário/)).toBeInTheDocument();
  });

  it("'Quando é demais' não tem visto e mostra os contactos", () => {
    renderAt("/para-ti/cuidar-de-ti/quando-e-demais");
    expect(screen.queryByRole("button", { name: /Li esta/ })).toBeNull();
    expect(screen.getByText("Se hoje é um desses dias")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SNS 24/ })).toHaveAttribute("href", "tel:808242424");
    // Sem linhas de aconselhamento psicológico nem de crise (decisão de 5 dez)
    expect(screen.queryByText(/opção 4|1411|aconselhamento psicológico/i)).toBeNull();
    expect(screen.getByText(/Não substituem o acompanhamento de um profissional/)).toBeInTheDocument();
  });

  it("um endereço que não existe volta ao início do Para ti", () => {
    renderAt("/para-ti/nao-existe");
    expect(screen.getByText("A palavra desta semana")).toBeInTheDocument();
  });

  it("quem não é da equipa vê o mesmo que a equipa (aberto a todas as famílias)", () => {
    state.isAdmin = false;
    renderAt("/para-ti");
    expect(screen.getByText("Cuidar de ti")).toBeInTheDocument();
    expect(screen.queryByText(/Só a equipa vê/)).toBeNull();
  });
});
