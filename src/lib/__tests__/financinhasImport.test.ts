// I-39, I-41, I-42, I-43, I-44 · importação do histórico da Financinhas, com
// ficheiros de exemplo fictícios (acentos, emoji e erros), nos dois formatos.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EXEMPLO_IMPORTACAO, lessonForSignal, parseImport, planImport } from "../financinhas/importer.ts";

const fixture = (name: string) => readFileSync(resolve(__dirname, "fixtures/financinhas", name), "utf8");

describe("I-39 · os dois formatos", () => {
  it("crianças numa lista (o do script): aulas, níveis com notas e sinais de cada criança", () => {
    const b = parseImport(fixture("formato-script.json"));
    expect(b.keys.sort()).toEqual(["c1", "c2"]);
    expect(b.lessons.map((l) => [l.source_key, l.title])).toEqual([
      ["c1", "A Loja do Avô Zé 🏪"], ["c1", "Orçamento do arraial"], ["c1", "Poupar para a trotinete"], ["c2", "Três portas 🚪"],
    ]);
    const [loja, arraial, trotinete] = b.lessons;
    expect([loja.given_on, loja.track_session, loja.theme_numbers, loja.discovery_mode, loja.universe]).toEqual(["2026-06-20", 1, [1, 2], "MD3", "lojas"]);
    expect(arraial.skill_codes).toEqual(["AD3", "CP"]); // skills + reforço
    expect(arraial.discovery_mode).toBe("MD2");
    expect(arraial.tracking_md).toMatch(/AD3 sobe a 3/);
    expect(trotinete.given_on).toBeNull(); // planeada → fica por dar
    expect(b.levels.map((l) => [l.skill_code, l.level, l.observed_on, l.note])).toEqual([
      ["CP", 2, "2026-06-20", null], ["AD1", 2, "2026-06-20", null],
      ["AD3", 1, "2026-06-20", "Ainda não nomeia vontades que passaram."], ["GP5", 1, "2026-06-20", "Pede tudo já."],
    ]);
    expect(b.signals.map((x) => [x.source_key, x.skill_code, x.target_level, x.lesson_ref])).toEqual([
      ["c1", "AD3", 3, "2026-08-09"], ["c1", "GP5", 2, "A Loja do Avô Zé 🏪"],
    ]);
  });

  it("aulas numa lista no topo, com níveis por criança e sinais em texto dentro da aula", () => {
    const b = parseImport(fixture("formato-lista.json"));
    expect(b.keys.sort()).toEqual(["C1", "C2"]);
    expect(b.lessons.map((l) => [l.source_key, l.title, l.given_on, l.track_session])).toEqual([
      ["C1", "Mercearia da esquina", "2026-10-05", 4], ["C2", "Água, sumo ou leite?", "2026-10-12", null],
    ]);
    expect(b.levels.map((l) => [l.source_key, l.skill_code, l.level])).toEqual([["C1", "VL1", 1], ["C1", "DC2", 2], ["C2", "CP", 1]]);
    expect(b.signals.map((x) => [x.skill_code, x.target_level, x.lesson_ref])).toEqual([
      ["VL1", 2, "2026-10-05"], ["DC2", 3, "2026-10-05"],
    ]);
  });

  it("o mesmo ficheiro serve sempre: o mapa por criança continua a funcionar", () => {
    const b = parseImport(JSON.stringify({ criancas: { C1: { aulas: [{ titulo: "A" }], niveis: { CP: 2 } } } }));
    expect(b.lessons.map((l) => [l.source_key, l.title])).toEqual([["C1", "A"]]);
    expect(b.levels.map((l) => [l.source_key, l.skill_code, l.level])).toEqual([["C1", "CP", 2]]);
  });
});

describe("erros: o que não serve fica de fora, com aviso", () => {
  it("níveis inválidos, aulas sem título e sinais sem competência", () => {
    const b = parseImport(fixture("com-erros.json"));
    expect(b.lessons.map((l) => l.title)).toEqual(["Sem data e com espaços"]);
    expect(b.lessons[0].given_on).toBeNull();
    expect(b.levels.map((l) => [l.skill_code, l.level])).toEqual([["AD1", 3]]);
    expect(b.signals).toHaveLength(0);
    expect(b.warnings.join(" | ")).toMatch(/sem título/);
    expect(b.warnings.join(" | ")).toMatch(/Nível ignorado \(c1\): CP = 9/);
    expect(b.warnings.join(" | ")).toMatch(/Sinal ignorado/);
    expect(b.warnings.join(" | ")).toMatch(/Sinal sem competência/);
  });
  it("texto que não é JSON e JSON sem nada reconhecível explicam o que falta", () => {
    expect(() => parseImport("{ aulas: [")).toThrow(/JSON válido/);
    expect(() => parseImport(JSON.stringify({ familia: "x" }))).toThrow(/Não encontrei aulas nem níveis/);
  });
});

describe("I-42 · níveis como propostas · I-41 sinais · I-43 conflitos", () => {
  const b = parseImport(fixture("formato-script.json"));
  const existing = [
    { id: "L-old", child_id: "kid-1", title: "Orçamento do arraial", given_on: "2026-08-02" }, // mesma aula, outra data
    { id: "L-same", child_id: "kid-1", title: "a loja do avô zé 🏪", given_on: "2026-06-20" }, // repetida
  ];

  it("só entra o que está associado a uma criança; os níveis vêm todos como propostas", () => {
    const plan = planImport(b, { c1: "kid-1", c2: null }, existing);
    expect(plan.skipped).toBe(1);
    expect(plan.lessons.map((l) => l.title)).toEqual(["Poupar para a trotinete"]);
    expect(plan.levels).toHaveLength(4);
    expect(plan.levels.every((l) => l.child_id === "kid-1")).toBe(true);
  });

  it("a mesma aula noutra data vai para os conflitos (não duplica sem perguntar)", () => {
    const plan = planImport(b, { c1: "kid-1", c2: null }, existing);
    expect(plan.conflicts.map((c) => [c.lesson.title, c.lesson.given_on, c.existing.id, c.existing.given_on]))
      .toEqual([["Orçamento do arraial", "2026-08-09", "L-old", "2026-08-02"]]);
  });

  it("sinais: por criança, sem repetir os que já estão por confirmar, ligados à aula pela data ou pelo título", () => {
    const plan = planImport(b, { c1: "kid-1" }, [], [
      { child_id: "kid-1", skill_code: "GP5", description: "espera um dia antes de pedir.", status: "pendente" },
    ]);
    expect(plan.signals.map((x) => x.skill_code)).toEqual(["AD3"]);
    const saved = [
      { id: "a", child_id: "kid-1", title: "Orçamento do arraial", given_on: "2026-08-09" },
      { id: "b", child_id: "kid-1", title: "A Loja do Avô Zé 🏪", given_on: "2026-06-20" },
    ];
    expect(lessonForSignal(plan.signals[0], saved)?.id).toBe("a");
    expect(lessonForSignal({ child_id: "kid-1", lesson_ref: "a loja do avô zé 🏪" }, saved)?.id).toBe("b");
    expect(lessonForSignal({ child_id: "outra", lesson_ref: "A Loja do Avô Zé 🏪" }, saved)).toBeUndefined();
    // um sinal já confirmado não impede um novo igual
    expect(planImport(b, { c1: "kid-1" }, [], [{ child_id: "kid-1", skill_code: "GP5", description: "Espera um dia antes de pedir.", status: "confirmado" }]).signals).toHaveLength(2);
  });
});

describe("I-44 · o exemplo para descarregar", () => {
  it("é aceite pela importação e não tem nomes de marca", () => {
    const b = parseImport(JSON.stringify(EXEMPLO_IMPORTACAO));
    expect(b.lessons).toHaveLength(2);
    expect(b.levels.length).toBeGreaterThan(0);
    expect(b.signals).toHaveLength(1);
    expect(b.warnings).toEqual([]);
    expect(JSON.stringify(EXEMPLO_IMPORTACAO)).not.toMatch(/nexseed/i); // D-030
  });
});
