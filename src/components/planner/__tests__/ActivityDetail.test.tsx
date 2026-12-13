// P-51 · Tocar numa atividade do Planeador abre o detalhe completo.
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
vi.mock("react-router-dom", () => ({ useNavigate: () => () => {} }));
import { PlanPreview } from "../PlanPreview";
import { manualLinesFor } from "../ActivityDetailDialog";
import type { Child } from "@/lib/types";
import type { GeneratedPlanItem } from "@/lib/planGenerator";

const child = { id: "c1", family_id: "f", name: "C1", birth_date: "2018-01-01", school_year: "2º ano", created_at: "" } as Child;
const item: GeneratedPlanItem = {
  child_id: "c1", day_of_week: 2, time_slot: "10:17-10:42", discipline: "math", title: "Contar folhas do jardim",
  description: "Objetivo: contar até 50 em grupos de 10.\nComo fazer: apanhem folhas e façam montes de 10.\nPara explicar: dez folhas fazem uma dezena.\nPortefólio: fotografia dos montes.",
  materials: ["folhas", "cestos"], is_fixed: false, is_friday_world: false, sort_order: 1,
} as GeneratedPlanItem;

describe("P-51 · detalhe da atividade no Planeador", () => {
  it("o título é um botão que abre a janela com o detalhe e o manual da semana", async () => {
    render(<PlanPreview children={[child]} planItems={[item]} manualWeek={{ c1: ["📖 Matemática 2: páginas 34 a 36"] }} />);
    const btn = screen.getByRole("button", { name: "Ver o detalhe de Contar folhas do jardim" });
    fireEvent.click(btn);
    const dlg = await screen.findByRole("dialog");
    expect(dlg).toHaveTextContent("Contar folhas do jardim");
    expect(dlg).toHaveTextContent("Materiais: folhas, cestos");
    expect(dlg).toHaveTextContent("Matemática 2: páginas 34 a 36");
  });

  it("Escape fecha a janela", async () => {
    render(<PlanPreview children={[child]} planItems={[item]} />);
    fireEvent.click(screen.getByRole("button", { name: /Ver o detalhe de/ }));
    const dlg = await screen.findByRole("dialog");
    fireEvent.keyDown(dlg, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("só mostra os manuais nas disciplinas com manual", () => {
    expect(manualLinesFor("math", ["x"])).toEqual(["x"]);
    expect(manualLinesFor("reading", ["x"])).toEqual([]);
  });
});
