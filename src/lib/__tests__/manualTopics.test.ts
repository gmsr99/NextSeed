// P-54 · Manuais: as atividades nascem do tema do índice dessa semana, pela
// ordem; a ficha diz "página N"; o que foge ao tema pede-se outra vez; a semana
// seguinte continua onde esta acabou; vários manuais seguem cada um o seu índice.
import { describe, expect, it } from "vitest";
import { assignManualTopics, followsTopic, offTopicSlots, parseManualLine, topicKeywords, topicPromptLines } from "../manualTopics";
import { buildAnnualPlan, planWeekFor } from "../annualPlan";

const slot = (child_id: string, discipline: string, day: number, sort = 0) => ({ child_id, discipline, day_of_week: day, sort_order: sort });

describe("parseManualLine", () => {
  it("lê o manual, o tema e as páginas", () => {
    expect(parseManualLine("[manual «Alfa 2»] Unidade 3 — Adição com transporte (pp. 34–36)")).toMatchObject({
      manual: "Alfa 2", topic: "Unidade 3 — Adição com transporte", pages: "páginas 34 a 36", firstPage: 34, nextLesson: false });
    expect(parseManualLine("[manual «Alfa 2»] Dezenas (p. 12) · parte 1 de 2")).toMatchObject({ topic: "Dezenas", pages: "página 12" });
    expect(parseManualLine("[manual «Fichas»] Fichas: Ficha 4")).toMatchObject({ manual: "Fichas", topic: "Ficha 4" });
    expect(parseManualLine("[manual «Alfa»] Lição seguinte")).toMatchObject({ nextLesson: true });
    expect(parseManualLine("[em progresso] Dezenas")).toBeNull();
  });
});

describe("tema de cada bloco, pela ordem do índice", () => {
  const progress = { c1: { matematica: [
    "[manual «Alfa 2»] Números até 100 (p. 30)",
    "[manual «Alfa 2»] Adição com transporte (pp. 34–36)",
  ] } };

  it("o 1.º bloco de Matemática da semana leva o 1.º tema; o seguinte, o 2.º; os que sobram continuam o último", () => {
    const slots = [slot("c1", "math", 3), slot("c1", "language", 1), slot("c1", "math", 1), slot("c1", "math", 5)];
    const t = assignManualTopics(slots, progress);
    expect(t.get(2)?.topic).toBe("Números até 100");            // segunda
    expect(t.get(0)?.topic).toBe("Adição com transporte");      // quarta
    expect(t.get(3)?.topic).toBe("Adição com transporte");      // sexta: consolidar
    expect(t.has(1)).toBe(false);                               // Português sem manual
    expect(topicPromptLines(t, (i) => `B${i + 1}`)[0]).toBe("- B1: manual «Alfa 2», tema «Adição com transporte» (páginas 34 a 36)");
  });

  it("cada criança segue o seu manual; sem manual (ou 'lição seguinte') não há tema", () => {
    const t = assignManualTopics([slot("c2", "math", 1), slot("c1", "math", 1)], { ...progress, c2: { matematica: ["[manual «X»] Lição seguinte"] } });
    expect(t.has(0)).toBe(false);
    expect(t.get(1)?.topic).toBe("Números até 100");
  });

  it("'Lição seguinte · <título>' (índice sem páginas) conta como tema, pela ordem", () => {
    const t = assignManualTopics([slot("c1", "world", 1), slot("c1", "world", 3)], {
      c1: { estudo_do_meio: ["[manual «Meio 2»] Lição seguinte · As plantas da horta", "[manual «Meio 2»] Lição seguinte · O ciclo da água"] },
    });
    expect(t.get(0)).toMatchObject({ topic: "As plantas da horta", nextLesson: true, pages: null });
    expect(t.get(1)?.topic).toBe("O ciclo da água");
  });
});

describe("confirmar o tema depois da resposta", () => {
  const t = parseManualLine("[manual «Alfa 2»] Unidade 3 — Adição com transporte (pp. 34–36)")!;
  it("palavras do tema, sem as genéricas", () => {
    expect(topicKeywords(t.topic)).toEqual(["adicao", "transporte"]);
  });
  it("segue o tema pela palavra (mesmo com plural ou acentos) ou pela página", () => {
    expect(followsTopic({ title: "Adições com feijões", description: "" }, t)).toBe(true);
    expect(followsTopic({ title: "Contas com feijões", description: "No manual, página 34." }, t)).toBe(true);
    expect(followsTopic({ title: "Formas geométricas no jardim", description: "Procurem círculos." }, t)).toBe(false);
  });
  it("só os blocos que fugiram é que se pedem outra vez", () => {
    const topics = new Map([[0, t], [2, t]]);
    const joined = [{ title: "Transporte nas somas" }, { title: "Ler" }, { title: "Desenhar a família" }];
    expect(offTopicSlots(joined, topics)).toEqual([2]);
  });
});

describe("a semana seguinte continua onde esta acabou; vários manuais, cada um o seu índice", () => {
  const entries = (n: number, p0: number) => Array.from({ length: n }, (_, i) => ({ title: `Tema ${i + 1}`, page: p0 + i * 4 }));
  const plan = buildAnnualPlan([], 2026, [
    { discipline: "matematica", title: "Manual", entries: entries(40, 10), start_date: "2026-09-01" },
    { discipline: "matematica", title: "Fichas", entries: entries(40, 100).map((e) => ({ ...e, title: `Ficha ${e.title.slice(5)}` })), start_date: "2026-09-01" },
  ] as never);
  const week = (d: Date) => planWeekFor(plan, d)!.byDiscipline.matematica ?? [];

  it("cada manual avança pela ordem, sem saltar nem repetir de uma semana para a outra", () => {
    const w1 = week(new Date(2026, 9, 5));
    const w2 = week(new Date(2026, 9, 12));
    for (const title of ["Manual", "Fichas"]) {
      const a = w1.filter((c) => c.domain === title).map((c) => c.sort_order ?? 0);
      const b = w2.filter((c) => c.domain === title).map((c) => c.sort_order ?? 0);
      expect(a.length).toBeGreaterThan(0);
      expect(Math.min(...b)).toBe(Math.max(...a) + 1); // continua exatamente a seguir
    }
  });
});
