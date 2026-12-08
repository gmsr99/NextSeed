import { describe, it, expect } from "vitest";
import { activityRowsForChildren, joinNames, saveSummary } from "../activityMulti";

const form = {
  title: "  Receita de pão ",
  description: "Medimos a farinha.\n\nObservações: gostou muito",
  discipline: "matematica",
  extra_disciplines: ["portugues", "matematica", "portugues"],
  activity_date: "2026-12-07",
};

describe("R-18 · atividade para várias crianças", () => {
  it("cria um registo por criança, com os mesmos dados", () => {
    const rows = activityRowsForChildren(form, ["c1", "c2"]);
    expect(rows.map((r) => r.child_id)).toEqual(["c1", "c2"]);
    for (const r of rows) {
      expect(r.title).toBe("Receita de pão");
      expect(r.description).toBe("Medimos a farinha.\n\nObservações: gostou muito");
      expect(r.discipline).toBe("matematica");
      expect(r.extra_disciplines).toEqual(["portugues"]);
      expect(r.activity_date).toBe("2026-12-07");
    }
  });

  it("uma só criança: um só registo, como antes", () => {
    expect(activityRowsForChildren(form, ["c1"])).toHaveLength(1);
  });

  it("ignora crianças repetidas ou vazias", () => {
    expect(activityRowsForChildren(form, ["c1", "", "c1", "c2"]).map((r) => r.child_id)).toEqual(["c1", "c2"]);
  });

  it("sem área nem descrição, os campos ficam vazios", () => {
    const [r] = activityRowsForChildren({ title: "Passeio", activity_date: "2026-12-07" }, ["c1"]);
    expect(r.discipline).toBeUndefined();
    expect(r.description).toBeUndefined();
    expect(r.extra_disciplines).toEqual([]);
  });

  it("junta nomes em português", () => {
    expect(joinNames(["C1"])).toBe("C1");
    expect(joinNames(["C1", "C2"])).toBe("C1 e C2");
    expect(joinNames(["C1", "C2", "C3"])).toBe("C1, C2 e C3");
  });

  it("mensagem quando tudo fica guardado", () => {
    const s = saveSummary([{ childId: "a", ok: true }, { childId: "b", ok: true }], (id) => (id === "a" ? "C1" : "C2"));
    expect(s.title).toBe("Guardado no portefólio de C1 e C2 🌱");
    expect(s.allOk).toBe(true);
    expect(s.failedIds).toEqual([]);
  });

  it("diz quais ficaram guardadas e quais não", () => {
    const s = saveSummary(
      [{ childId: "a", ok: true }, { childId: "b", ok: false, error: "sem rede" }],
      (id) => (id === "a" ? "C1" : "C2"),
    );
    expect(s.title).toBe("Guardado no portefólio de C1");
    expect(s.description).toContain("Não ficou guardado para C2");
    expect(s.description).toContain("sem rede");
    expect(s.failedIds).toEqual(["b"]);
    expect(s.allOk).toBe(false);
  });

  it("quando nada fica guardado, diz porquê", () => {
    const s = saveSummary([{ childId: "a", ok: false, error: "erro X" }], () => "C1");
    expect(s.title).toBe("Não foi possível guardar");
    expect(s.description).toContain("erro X");
  });
});
