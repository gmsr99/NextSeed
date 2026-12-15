// P-04: minutos por dia por criança e verão com menos tempo.
// Famílias fictícias: C1 (2.º ano) e C2 (pré-escolar 5/6 anos).
import { describe, it, expect, vi } from "vitest";

let prompts: string[] = [];
vi.mock("../supabase", () => ({
  supabase: {
    functions: {
      invoke: async (_name: string, { body }: { body: { prompt: string } }) => {
        prompts.push(body.prompt);
        const lines = body.prompt.split("\n").filter((l) => /^\d+\. \[B\d+\]/.test(l));
        return {
          data: {
            text: JSON.stringify(lines.map((l, i) => ({
              slot: l.match(/\[(B\d+)\]/)![1], discipline: l.match(/\((\w+)\)/)?.[1],
              title: `Atividade ${i}`, description: "Fazer isto.", materials: [], portfolio: "", theme: "",
            }))),
          },
          error: null,
        };
      },
    },
  },
}));
const { generateWithGemini } = await import("../geminiPlanner");
const { generateWeeklyPlan } = await import("../planGenerator");
const { normalizeRoutine, summerFactor, normalizeSummer, DEFAULT_SUMMER } = await import("../familyRoutine");
const { activityMinutes, blocksPerDay, childDailyMinutes, isOptional } = await import("../essentialPlan");

type C = { id: string; name: string; school_year: string; daily_minutes?: number | null };
const child = (c: C) => ({ learning_preferences: null, learning_pace: null, interests: [], ...c }) as never;
const C1 = (daily_minutes: number | null = null) => child({ id: "c1", name: "C1", school_year: "2º ano", daily_minutes });
const C2 = (daily_minutes: number | null = null) => child({ id: "c2", name: "C2", school_year: "Pré-escolar 5/6 anos", daily_minutes });
const INTERESTS = { c1: ["vulcões"], c2: ["animais"] };
const SEMPRE = normalizeRoutine(["full", "full", "full", "full", "full"], false);
const VERAO = (factor: 0.66 | 0.5 = 0.66, days: unknown[] = ["full", "full", "full", "full", "full"]) =>
  normalizeRoutine(days, false, undefined, { ...DEFAULT_SUMMER, factor });

type Item = { child_id: string; day_of_week: number; discipline: string; title: string; is_friday_world: boolean };
/** Blocos da criança por dia: sem a leitura em família nem os "se houver tempo". */
const blocks = (items: Item[], c: string, day: number) =>
  items.filter((i) => i.child_id === c && i.day_of_week === day && i.discipline !== "reading" && !i.is_friday_world && !isOptional(i));
/** Tudo o que a criança tem nesse dia, menos a leitura em família. */
const all = (items: Item[], c: string, day: number) =>
  items.filter((i) => i.child_id === c && i.day_of_week === day && i.discipline !== "reading");
const plan = (children: never[], routine: ReturnType<typeof normalizeRoutine> | null, week: string | null = "2027-01-04") =>
  generateWeeklyPlan(children, INTERESTS, "", "", routine, week) as Item[];

describe("P-04 · regras", () => {
  it("blocos por dia: 30 min → 2, 1 h → 3, 2 h → 4, 3 h → 5; sem escolha, 3", () => {
    expect([null, 30, 60, 120, 180].map((m) => blocksPerDay(m as never, null, false))).toEqual([3, 2, 3, 4, 5]);
  });
  it("dia curto: metade, arredondada para cima, nunca menos de 1", () => {
    expect([30, 60, 120, 180].map((m) => blocksPerDay(m as never, null, true))).toEqual([1, 2, 2, 3]);
  });
  it("verão: menos um terço ou metade, arredondando para cima, nunca menos de 1", () => {
    expect([30, 60, 120, 180].map((m) => blocksPerDay(m as never, 0.66, false))).toEqual([2, 2, 3, 4]);
    expect([30, 60, 120, 180].map((m) => blocksPerDay(m as never, 0.5, false))).toEqual([1, 2, 2, 3]);
  });
  it("dia curto + verão: primeiro o verão, depois a metade", () => {
    expect(blocksPerDay(null, 0.5, true)).toBe(1);
    expect(blocksPerDay(180, 0.66, true)).toBe(2);
  });
  it("minutos de cada atividade: sem escolha ou 1 h, pela idade; senão, o dia repartido, até ao dobro da idade", () => {
    expect(activityMinutes("2º ano")).toBe(18);
    expect(activityMinutes("2º ano", 60)).toBe(18);
    expect(activityMinutes("2º ano", 30)).toBe(15);
    expect(activityMinutes("2º ano", 120)).toBe(30);
    expect(activityMinutes("2º ano", 180)).toBe(35);
    expect(activityMinutes("Pré-escolar 5/6 anos", 180)).toBe(24);
  });
  it("só 30, 60, 120 e 180 contam como escolha", () => {
    expect([30, 60, 120, 180, 45, "30", null, undefined].map((v) => childDailyMinutes({ daily_minutes: v }))).toEqual([30, 60, 120, 180, null, null, null, null]);
  });
});

describe("P-04 · verão: as datas da fronteira", () => {
  const r = VERAO();
  it("14 de junho fora, 15 de junho dentro", () => {
    expect(summerFactor(r, "2027-06-14", 0)).toBeNull();
    expect(summerFactor(r, "2027-06-14", 1)).toBe(0.66);
  });
  it("15 de setembro dentro, 16 de setembro fora", () => {
    expect(summerFactor(r, "2027-09-13", 2)).toBe(0.66);
    expect(summerFactor(r, "2027-09-13", 3)).toBeNull();
  });
  it("um intervalo que passa o fim do ano também funciona (inverno)", () => {
    const inverno = normalizeRoutine(["full", "full", "full", "full", "full"], false, undefined, { from: "11-15", to: "02-15", factor: 0.5 });
    expect(summerFactor(inverno, "2026-12-28", 4)).toBe(0.5);
    expect(summerFactor(inverno, "2027-02-15", 0)).toBe(0.5);
    expect(summerFactor(inverno, "2027-02-16", 0)).toBeNull();
  });
  it("na semana de 14 jun, a segunda fica como antes e a terça já desce", () => {
    const items = plan([C1()], r, "2027-06-14");
    expect(blocks(items, "c1", 1)).toHaveLength(3);
    expect(all(items, "c1", 1)).toHaveLength(4); // com o "se houver tempo" da tarde, como antes
    expect(all(items, "c1", 2)).toHaveLength(2);
  });
  it("na semana de 13 set, a quarta ainda desce e a quinta volta ao de antes", () => {
    const items = plan([C1()], r, "2027-09-13");
    expect(all(items, "c1", 3)).toHaveLength(2);
    expect(all(items, "c1", 4)).toHaveLength(4);
  });
});

describe("P-04 · summer inválido é ignorado", () => {
  const ref = plan([C1(), C2()], SEMPRE, "2027-07-05");
  for (const summer of [
    { from: "13-01", to: "09-15", factor: 0.66 },
    { from: "06-31", to: "09-15", factor: 0.66 },
    { from: "06-15", to: "09-15", factor: 0.7 },
    { from: "06-15", to: "09-15" },
    "06-15 a 09-15",
    [0.66],
  ]) {
    it(JSON.stringify(summer), () => {
      expect(normalizeSummer(summer)).toBeNull();
      const r = normalizeRoutine(["full", "full", "full", "full", "full"], false, undefined, summer);
      expect(r.summer).toBeUndefined();
      expect(plan([C1(), C2()], r, "2027-07-05")).toEqual(ref);
    });
  }
});

describe("P-04 · plano sem IA", () => {
  it("30 min → no máximo 2 atividades por dia; o irmão sem escolha fica igual", () => {
    const ref = plan([C1(), C2()], SEMPRE);
    const items = plan([C1(30), C2()], SEMPRE);
    for (const d of [1, 2, 3, 4, 5]) expect(all(items, "c1", d).length).toBeLessThanOrEqual(2);
    expect(all(items, "c1", 1).map((i) => i.discipline)).toEqual(["language", "math"]);
    expect(items.filter((i) => i.child_id === "c2")).toEqual(ref.filter((i) => i.child_id === "c2"));
  });
  it("3 h → 5 atividades por dia, todas a contar (nenhuma \"se houver tempo\")", () => {
    const items = plan([C1(180)], SEMPRE);
    for (const d of [1, 2, 3, 4, 5]) expect(blocks(items, "c1", d)).toHaveLength(5);
    expect(items.some(isOptional)).toBe(false);
  });
  it("2 h → 4 atividades por dia; a tarde passa a contar", () => {
    const items = plan([C1(120)], SEMPRE);
    for (const d of [1, 2, 3, 4, 5]) expect(blocks(items, "c1", d)).toHaveLength(4);
  });
  it("1 h escolhida = igual a sem escolha", () => {
    expect(plan([C1(60), C2(60)], SEMPRE)).toEqual(plan([C1(), C2()], SEMPRE));
  });
  it("dia curto + verão: sem escolha e menos metade, 2 nos dias completos e 1 no dia curto", () => {
    const r = VERAO(0.5, ["full", "full", "full", "full", "short"]);
    const items = plan([C1()], r, "2027-07-05");
    expect(all(items, "c1", 1)).toHaveLength(2);
    expect(all(items, "c1", 5)).toHaveLength(1);
  });
  it("dia curto com 3 h: 3 blocos (a metade de 5, para cima), sem a leitura da tarde", () => {
    const items = plan([C1(180)], normalizeRoutine(["short", "full", "full", "full", "full"], false));
    expect(blocks(items, "c1", 1)).toHaveLength(3);
    expect(items.some((i) => i.day_of_week === 1 && i.discipline === "reading")).toBe(false);
  });
  it("o verão não mexe nos dias livres nem no dia de Ver Mundo", () => {
    const days = ["full", "free", "full", "full", { m: "full", o: "day" }];
    const comVerao = plan([C1()], VERAO(0.5, days), "2027-07-05");
    const semVerao = plan([C1()], normalizeRoutine(days, false), "2027-07-05");
    for (const d of [2, 5]) expect(comVerao.filter((i) => i.day_of_week === d)).toEqual(semVerao.filter((i) => i.day_of_week === d));
  });
  it("C1 com 30 min e C2 sem escolha, com verão: janeiro e julho", () => {
    const r = VERAO();
    const jan = plan([C1(30), C2()], r, "2027-01-04");
    const jul = plan([C1(30), C2()], r, "2027-07-05");
    expect(all(jan, "c1", 1)).toHaveLength(2);
    expect(blocks(jan, "c2", 1)).toHaveLength(3);
    expect(all(jul, "c1", 1)).toHaveLength(2); // 2 × 0,66 = 1,32 → 2
    expect(all(jul, "c2", 1)).toHaveLength(2); // 3 × 0,66 = 1,98 → 2
  });
});

describe("P-04 · pedido à IA", () => {
  const minutesOf = (prompt: string, label: string) => {
    const lines = prompt.split("\n").filter((l) => /^\d+\. \[B\d+\]/.test(l) && l.includes(`] ${label} |`));
    return [...new Set(lines.map((l) => l.match(/~(\d+) min/)?.[1]).filter(Boolean))];
  };
  it("leva os minutos certos por criança e o número certo de blocos", async () => {
    prompts = [];
    const items = await generateWithGemini([C1(30), C2(120)], INTERESTS, "", "", {}, {}, {}, {}, [], SEMPRE, "2027-01-04");
    const p = prompts[0];
    expect(minutesOf(p, "Criança A")).toEqual(["15"]);
    expect(minutesOf(p, "Criança B")).toEqual(["24"]);
    expect(p).not.toContain("| SE HOUVER TEMPO");
    expect(all(items as Item[], "c1", 1)).toHaveLength(2);
    expect(blocks(items as Item[], "c2", 1)).toHaveLength(4);
  });
  it("o irmão sem escolha leva os minutos de sempre", async () => {
    prompts = [];
    await generateWithGemini([C1(30), C2()], INTERESTS, "", "", {}, {}, {}, {}, [], SEMPRE, "2027-01-04");
    expect(minutesOf(prompts[0], "Criança B")).toEqual(["12"]);
  });
  it("não leva nomes nem outros dados novos: só o número de minutos", async () => {
    prompts = [];
    await generateWithGemini([C1(30), C2(120)], INTERESTS, "", "", {}, {}, {}, {}, [], VERAO(), "2027-07-05");
    expect(prompts[0]).not.toMatch(/\bC1\b|\bC2\b|daily_minutes|summer|verão/i);
  });
  it("em julho, com o verão, o pedido tem menos blocos do que em janeiro", async () => {
    prompts = [];
    await generateWithGemini([C1(180)], INTERESTS, "", "", {}, {}, {}, {}, [], VERAO(0.5), "2027-01-04");
    await generateWithGemini([C1(180)], INTERESTS, "", "", {}, {}, {}, {}, [], VERAO(0.5), "2027-07-05");
    const n = (p: string) => Number(p.match(/Gera (\d+) atividades/)![1]);
    expect(n(prompts[0])).toBeGreaterThan(n(prompts[1]));
  });
});
