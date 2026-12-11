import { describe, expect, it, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
import { MILESTONE_CATEGORIES, milestonesForPdf, type Milestone } from "@/hooks/useChildMilestones";

// R-05 · marcos de qualquer idade no PDF do portefólio (dados fictícios)
const m = (id: string, child_id: string, date: string, category: string): Milestone =>
  ({ id, family_id: "f", child_id, date, title: `Marco ${id}`, description: null, photo_url: null, category, created_at: "" });

describe("marcos (R-05)", () => {
  it("há categorias para qualquer idade e as antigas continuam", () => {
    const keys = MILESTONE_CATEGORIES.map((c) => c.key);
    expect(keys).toEqual(expect.arrayContaining(["aprendizagem", "projeto", "acontecimento", "motor", "linguagem", "social", "cognitivo", "geral"]));
  });
  it("filtra pela criança, ordena por data e põe a categoria por extenso", () => {
    const list = [m("b", "c1", "2026-12-02", "projeto"), m("a", "c1", "2026-10-01", "motor"), m("x", "c2", "2026-11-01", "geral")];
    const out = milestonesForPdf(list, "c1");
    expect(out.map((o) => o.id)).toEqual(["a", "b"]);
    expect(out.map((o) => o.category)).toEqual(["Motor", "Projeto ou apresentação"]);
    expect(milestonesForPdf(list, "all")).toHaveLength(3);
  });
  it("categoria desconhecida fica como está", () => {
    expect(milestonesForPdf([m("z", "c1", "2026-12-01", "outra")], "c1")[0].category).toBe("outra");
  });
});
