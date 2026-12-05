import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { ShellContext } from "@/contexts/shell";
import type { Space } from "@/lib/spaces";

// I-45 (revisão): a página Crianças no espaço Financinhas é mínima e, ao editar,
// grava só o que mostra (os campos da NexSeed nunca se apagam).
let shell: Space = "nexseed";
const update = vi.fn().mockResolvedValue({});
const child = {
  id: "c1", family_id: "f", name: "C1", birth_date: "2019-05-02", school_year: "1º ano",
  school: "Escola X", curriculum: "Nacional", manuals: "Alfa", interests: ["Arte"],
  learning_preferences: "Visual", learning_pace: "Calmo", created_at: "", updated_at: "",
};

vi.mock("@/components/AppLayout", () => ({
  default: ({ children }: { children: ReactNode }) => <ShellContext.Provider value={shell}>{children}</ShellContext.Provider>,
}));
vi.mock("@/hooks/useChildren", () => ({
  useChildren: () => ({
    children: [child], isLoading: false,
    createChild: { mutateAsync: vi.fn(), isPending: false },
    updateChild: { mutateAsync: update, isPending: false },
    deleteChild: { mutateAsync: vi.fn(), isPending: false },
  }),
}));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ family: { id: "f" } }) }));
vi.mock("@/components/CurriculumCoverageReport", () => ({ default: () => null }));
vi.mock("@/components/ChildCurriculumView", () => ({ default: () => null }));

const { default: Children } = await import("../Children");

describe("Crianças por espaço (I-45, revisão)", () => {
  beforeEach(() => update.mockClear());

  it("espaço NexSeed: a página de sempre", () => {
    shell = "nexseed";
    render(<Children />);
    expect(screen.getByTitle("Currículo GC")).toBeInTheDocument();
    expect(screen.getByTitle("Relatório de cobertura")).toBeInTheDocument();
    expect(screen.getByText("Arte")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Editar/ }));
    expect(screen.getByText("Currículo")).toBeInTheDocument();
    expect(screen.getByText("Ritmo de aprendizagem")).toBeInTheDocument();
  });

  it("espaço Financinhas: só nome, data e ano; editar grava só esses", async () => {
    shell = "financinhas";
    render(<Children />);
    expect(screen.queryByTitle("Currículo GC")).toBeNull();
    expect(screen.queryByTitle("Relatório de cobertura")).toBeNull();
    expect(screen.queryByText("Arte")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Editar/ }));
    for (const label of ["Escola / Agrupamento (opcional)", "Currículo", "Manuais", "Interesses", "Preferências de aprendizagem", "Ritmo de aprendizagem"]) {
      expect(screen.queryByText(label)).toBeNull();
    }
    expect(screen.getByText("Ano escolar *")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Nome *"), { target: { value: "C1 novo" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    expect(update.mock.calls[0][0]).toEqual({ id: "c1", name: "C1 novo", birth_date: "2019-05-02", school_year: "1º ano" });
  });

  it("eliminar diz o que se apaga, a começar pela Financinhas", () => {
    shell = "financinhas";
    render(<Children />);
    fireEvent.click(screen.getByRole("button", { name: "Eliminar perfil de C1" }));
    expect(screen.getByText(/^Da Financinhas: o perfil da Financinhas/)).toBeInTheDocument();
    expect(screen.getByText(/^Da NexSeed \(se a família a usou\)/)).toBeInTheDocument();
  });
});
