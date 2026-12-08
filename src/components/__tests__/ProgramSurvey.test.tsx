import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));
import SurveyDialog from "../feedback/SurveyDialog";
import { programInstrument } from "@/lib/feedback/instruments";
import { buildAnswers, validateAnswers } from "@/lib/programa";

const cont = () => screen.getByRole("button", { name: "Continuar" });

describe("formulário do programa de arranque (I-51)", () => {
  it("só avança com respostas válidas e grava no fim", async () => {
    const onSubmit = vi.fn(async (map) => (validateAnswers(1, buildAnswers(1, map)) ? null : "inválido"));
    const onComplete = vi.fn();
    render(<SurveyDialog instrument={programInstrument(1)} activeFlags={new Set()} onSubmit={onSubmit} onComplete={onComplete} onDismiss={vi.fn()} />);

    // 1. obrigatória
    expect(cont()).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Bastante" }));
    fireEvent.click(cont());

    // 2. até 2: a terceira fica desligada
    await screen.findByText("O que te foi mais útil? (até 2)");
    expect(cont()).toBeDisabled();
    const boxes = screen.getAllByRole("checkbox");
    fireEvent.click(boxes[0]);
    fireEvent.click(boxes[2]);
    expect(boxes[1]).toBeDisabled();
    fireEvent.click(cont());

    // 3. escala de 0 a 10
    await screen.findByText(/De 0 a 10/);
    expect(cont()).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: "9" }));
    fireEvent.click(cont());

    // 4. obrigatória, mínimo 10 caracteres, com a nota exata
    await screen.findByText(/Se pudesses mudar uma coisa/);
    expect(screen.getByText("Não escrevas nomes nem dados das crianças; basta dizeres o que aconteceu.")).toBeInTheDocument();
    const box = screen.getByRole("textbox");
    fireEvent.change(box, { target: { value: "curta 🌳" } });
    expect(cont()).toBeDisabled();
    expect(screen.getByText(/Pelo menos 10 caracteres/)).toBeInTheDocument();
    fireEvent.change(box, { target: { value: "Mais saídas d'água 🌳" } });
    expect(cont()).toBeEnabled();
    fireEvent.click(cont());

    // 5. opcional: continua sem escrever
    await screen.findByText(/Mais alguma coisa/);
    expect(cont()).toBeEnabled();
    fireEvent.click(cont());

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ q1: "bastante", q2: ["plano_semanal", "diario"], q3: 9, q4: "Mais saídas d'água 🌳" });
    expect(await screen.findByText("Obrigado. Lemos tudo. O preço do programa mantém-se no próximo mês.")).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("se o envio falhar, fica na última pergunta com o texto, e mostra o erro", async () => {
    const onSubmit = vi.fn(async () => "Sem ligação à internet. As respostas ficam aqui: tenta quando voltar a rede.");
    render(<SurveyDialog instrument={programInstrument(1)} activeFlags={new Set()} onSubmit={onSubmit} onComplete={vi.fn()} onDismiss={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Muito" })); fireEvent.click(cont());
    await screen.findByText(/mais útil/); fireEvent.click(screen.getAllByRole("checkbox")[0]); fireEvent.click(cont());
    await screen.findByText(/De 0 a 10/); fireEvent.click(screen.getByRole("radio", { name: "10" })); fireEvent.click(cont());
    await screen.findByText(/mudar uma coisa/); fireEvent.change(screen.getByRole("textbox"), { target: { value: "Uma coisa a mudar" } }); fireEvent.click(cont());
    await screen.findByText(/Mais alguma coisa/);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Obrigada" } });
    fireEvent.click(cont());
    expect(await screen.findByRole("alert")).toHaveTextContent("Sem ligação à internet");
    expect(screen.getByRole("textbox")).toHaveValue("Obrigada");
    expect(screen.queryByText(/Lemos tudo/)).toBeNull();
  });
});
