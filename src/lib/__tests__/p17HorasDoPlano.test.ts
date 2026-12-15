// P-17: horas sugeridas pela idade e pelo tempo da criança, e hora fixa opcional.
// Famílias fictícias: C1 (2.º ano) e C2 (pré-escolar 5/6 anos).
import { describe, it, expect, vi } from "vitest";

vi.mock("../supabase", () => ({ supabase: {} }));
const { generateWeeklyPlan, getFixedScheduleBlocks } = await import("../planGenerator");
const { normalizeRoutine, serializeRoutine, dayPins } = await import("../familyRoutine");
const {
  planDayHours, childDayHours, timeLabel, pinRows, setPin, removePin, closePins, hasPins, normalizeDayPins, toMin,
} = await import("../planHours");

type C = { id: string; name: string; school_year: string; daily_minutes?: number | null };
const child = (c: C) => ({ learning_preferences: null, learning_pace: null, interests: [], ...c }) as never;
const C1 = (daily_minutes: number | null = null) => child({ id: "c1", name: "C1", school_year: "2º ano", daily_minutes });
const C2 = (daily_minutes: number | null = null) => child({ id: "c2", name: "C2", school_year: "Pré-escolar 5/6 anos", daily_minutes });
const INTERESTS = { c1: ["vulcões"], c2: ["animais"] };
type R = ReturnType<typeof normalizeRoutine>;
const FULL = ["full", "full", "full", "full", "full"];
const withPins = (pins: Record<string, string>, days: unknown[] = FULL, mode = "blocos"): R =>
  normalizeRoutine(days.map((m) => (m === "off" ? m : { m, h: pins })), false, mode);

type Item = ReturnType<typeof generateWeeklyPlan>[number];
const week = (children: never[], routine: R | null) => {
  const items = generateWeeklyPlan(children, INTERESTS, "", "", routine, "2027-01-04");
  return [...items, ...getFixedScheduleBlocks(children, routine)];
};
const dayOf = (items: Item[], c: string, d: number) => items.filter((i) => i.child_id === c && i.day_of_week === d);
const noOverlap = (hours: Map<Item, { start: string; end: string }>) => {
  const list = [...hours.values()].map((h) => [toMin(h.start), toMin(h.end)]).sort((a, b) => a[0] - b[0]);
  for (let k = 1; k < list.length; k++) expect(list[k][0]).toBeGreaterThanOrEqual(list[k - 1][1]);
};

describe("P-17 · sem escolha fica como hoje", () => {
  it("modo blocos sem horas fixas: nada a mostrar diferente (null em todos os dias)", () => {
    const r = normalizeRoutine(FULL, false, "blocos");
    const items = week([C1(), C2()], r);
    for (const c of ["c1", "c2"]) for (const d of [1, 2, 3, 4, 5]) {
      expect(childDayHours({ id: c, school_year: c === "c1" ? "2º ano" : "Pré-escolar 5/6 anos" }, d, items, r)).toBeNull();
    }
    expect(r.pins).toBeUndefined();
  });

  it("sem horas fixas, a semana guarda-se como antes (sem \"h\")", () => {
    expect(serializeRoutine(normalizeRoutine(FULL, false)).days).toEqual(FULL);
  });

  it("o plano gerado é o mesmo com e sem horas fixas (as horas são só para mostrar)", () => {
    const a = generateWeeklyPlan([C1(), C2()], INTERESTS, "", "", normalizeRoutine(FULL, false), "2027-01-04");
    const b = generateWeeklyPlan([C1(), C2()], INTERESTS, "", "", withPins({ math: "09:00", language: "11:00" }), "2027-01-04");
    expect(b).toEqual(a);
  });

  it("o texto sem horas calculadas é o de hoje", () => {
    expect(timeLabel(undefined, false, "cerca de 18 min")).toBe("cerca de 18 min");
    expect(timeLabel(undefined, true, "09:45-10:10")).toBe("09:45-10:10");
  });
});

describe("P-17 · (a) horas sugeridas pela idade e pelo tempo da criança", () => {
  it("2.º ano sem escolha: Português das 09:45 às 10:03 (18 min), e não até às 10:10", () => {
    const r = normalizeRoutine(FULL, false, "horas");
    const items = week([C1()], r);
    const dh = childDayHours({ id: "c1", school_year: "2º ano" }, 1, items, r)!;
    const pt = dayOf(items, "c1", 1).find((i) => i.discipline === "language")!;
    expect(dh.hours.get(pt)).toMatchObject({ start: "09:45", end: "10:03" });
    noOverlap(dh.hours);
  });

  it("pré-escolar: 12 min por atividade", () => {
    const r = normalizeRoutine(FULL, false, "horas");
    const items = week([C2()], r);
    const dh = childDayHours({ id: "c2", school_year: "Pré-escolar 5/6 anos" }, 1, items, r)!;
    const first = dh.order.find((i) => !i.is_fixed && i.discipline !== "reading")!;
    const h = dh.hours.get(first)!;
    expect(toMin(h.end) - toMin(h.start)).toBe(12);
  });

  it("3 h ou mais (35 min): as seguintes passam para depois e nada se sobrepõe", () => {
    const r = normalizeRoutine(FULL, false, "horas");
    const items = week([C1(180)], r);
    const dh = childDayHours({ id: "c1", school_year: "2º ano", daily_minutes: 180 }, 1, items, r)!;
    const day = dayOf(items, "c1", 1);
    const pt = day.find((i) => i.discipline === "language")!;
    const mat = day.find((i) => i.discipline === "math")!;
    expect(dh.hours.get(pt)).toMatchObject({ start: "09:45", end: "10:20" });
    expect(toMin(dh.hours.get(mat)!.start)).toBeGreaterThanOrEqual(toMin("10:20"));
    noOverlap(dh.hours);
  });

  it("30 min por dia: atividades de 15 min", () => {
    const r = normalizeRoutine(FULL, false, "horas");
    const items = week([C1(30)], r);
    const dh = childDayHours({ id: "c1", school_year: "2º ano", daily_minutes: 30 }, 2, items, r)!;
    const blocks = dh.order.filter((i) => !i.is_fixed && i.discipline !== "reading");
    for (const b of blocks) {
      const h = dh.hours.get(b)!;
      expect(toMin(h.end) - toMin(h.start)).toBe(15);
    }
  });
});

describe("P-17 · (b) hora fixa", () => {
  it("Matemática às 10:00 é respeitada nos dois modos, para as duas crianças, e nada se sobrepõe", () => {
    for (const mode of ["blocos", "horas"]) {
      const r = withPins({ math: "10:00" }, FULL, mode);
      const items = week([C1(), C2()], r);
      for (const [id, sy] of [["c1", "2º ano"], ["c2", "Pré-escolar 5/6 anos"]]) {
        for (const d of [1, 2, 3, 4]) {
          const dh = childDayHours({ id, school_year: sy }, d, items, r)!;
          const mat = dayOf(items, id, d).find((i) => i.discipline === "math")!;
          expect(dh.hours.get(mat)).toMatchObject({ start: "10:00", pinned: true });
          noOverlap(dh.hours);
        }
      }
    }
  });

  it("modo blocos: só a atividade com hora fixa mostra a hora", () => {
    const r = withPins({ math: "10:00" });
    const items = week([C1()], r);
    const dh = childDayHours({ id: "c1", school_year: "2º ano" }, 1, items, r)!;
    const day = dayOf(items, "c1", 1);
    const mat = day.find((i) => i.discipline === "math")!;
    const pt = day.find((i) => i.discipline === "language")!;
    expect(timeLabel(dh.hours.get(mat), false, "cerca de 18 min")).toBe("às 10:00 · cerca de 18 min");
    expect(timeLabel(dh.hours.get(pt), false, "cerca de 18 min")).toBe("cerca de 18 min");
  });

  it("a ordem segue a hora fixa: Matemática às 09:00 passa para antes do Português", () => {
    const r = withPins({ math: "09:00" });
    const items = week([C1()], r);
    const dh = childDayHours({ id: "c1", school_year: "2º ano" }, 1, items, r)!;
    const blocks = dh.order.filter((i) => !i.is_fixed);
    expect(blocks[0].discipline).toBe("math");
  });

  it("duas horas fixas que se sobrepõem: fica a primeira, a outra vem logo a seguir, com aviso", () => {
    const r = withPins({ math: "10:00", language: "10:00" });
    const items = week([C1()], r);
    // Segunda: Português é o 1.º bloco de sempre, fica às 10:00; a Matemática vem a seguir
    const dh = childDayHours({ id: "c1", school_year: "2º ano" }, 1, items, r)!;
    const day = dayOf(items, "c1", 1);
    const pt = dh.hours.get(day.find((i) => i.discipline === "language")!)!;
    const mat = dh.hours.get(day.find((i) => i.discipline === "math")!)!;
    expect(pt).toMatchObject({ start: "10:00", end: "10:18" });
    expect(pt.wanted).toBeUndefined();
    expect(mat).toMatchObject({ start: "10:18", wanted: "10:00", pinned: true });
    expect(timeLabel(mat, false, "cerca de 18 min")).toBe("às 10:18 · marcado para as 10:00 · cerca de 18 min");
    noOverlap(dh.hours);
    expect(closePins(r.pins)).toHaveLength(5);
  });

  it("hora fixa num dia curto: vale para o que fica; o que o dia curto tirou não volta", () => {
    const days = ["short", "full", "full", "full", "full"];
    const r = withPins({ math: "09:00", english: "15:00" }, days);
    const items = week([C1()], r);
    const day = dayOf(items, "c1", 1).filter((i) => !i.is_fixed);
    expect(day.some((i) => i.discipline === "english")).toBe(false);
    const dh = childDayHours({ id: "c1", school_year: "2º ano" }, 1, items, r)!;
    expect(dh.hours.get(day.find((i) => i.discipline === "math")!)).toMatchObject({ start: "09:00", pinned: true });
    expect([...dh.hours.values()].filter((h) => h.pinned)).toHaveLength(1);
    noOverlap(dh.hours);
  });

  it("hora fixa com o tempo da criança (30 min): não traz de volta blocos tirados", () => {
    const r = withPins({ world: "11:00" });
    const items = week([C1(30)], r);
    // 30 min → 2 blocos (Português e Matemática); o Estudo do Meio não está no plano
    expect(dayOf(items, "c1", 1).some((i) => i.discipline === "world" && !i.is_fixed)).toBe(false);
    const dh = childDayHours({ id: "c1", school_year: "2º ano", daily_minutes: 30 }, 1, items, r)!;
    expect([...dh.hours.values()].some((h) => h.pinned)).toBe(false);
  });

  it("só nos dias escolhidos", () => {
    const pins = setPin(undefined, "math", "10:00", [1, 3]);
    const r: R = { ...normalizeRoutine(FULL, false), pins };
    const items = week([C1()], r);
    expect(childDayHours({ id: "c1", school_year: "2º ano" }, 2, items, r)).toBeNull();
    expect(childDayHours({ id: "c1", school_year: "2º ano" }, 3, items, r)).not.toBeNull();
  });
});

describe("P-17 · guardar e ler", () => {
  it("grava em days como {m, h} e volta igual, sem estragar a Ver Mundo", () => {
    const base = normalizeRoutine(["full", "short", { m: "full", o: "afternoon" }, "off", "full"], false);
    const r: R = { ...base, pins: setPin(undefined, "math", "10:00", [1, 2, 3, 4, 5]) };
    const { days, outing } = serializeRoutine(r);
    expect(days).toEqual([
      { m: "full", h: { math: "10:00" } },
      { m: "short", h: { math: "10:00" } },
      { m: "full", o: "afternoon", h: { math: "10:00" } },
      "off",
      { m: "full", h: { math: "10:00" } },
    ]);
    const back = normalizeRoutine(days, outing);
    expect(back.outings).toEqual(base.outings);
    expect(back.days).toEqual(base.days);
    expect(dayPins(back, 3)).toEqual({ math: "10:00" });
    expect(dayPins(back, 4)).toBeNull();
  });

  it("valores estranhos ficam de fora; uma semana só com lixo em h fica sem pins", () => {
    expect(normalizeDayPins({ math: "25:00", language: "abc", world: "10:30", foo: "10:00" })).toEqual({ world: "10:30" });
    expect(normalizeRoutine(FULL.map((m) => ({ m, h: { math: "x" } })), false).pins).toBeUndefined();
  });

  it("listar, juntar e tirar", () => {
    let pins = setPin(undefined, "math", "10:00", [1, 2, 3, 4, 5]);
    pins = setPin(pins, "reading", "21:00", [1, 3, 5]);
    expect(pinRows(pins)).toEqual([
      { discipline: "math", hour: "10:00", days: [1, 2, 3, 4, 5] },
      { discipline: "reading", hour: "21:00", days: [1, 3, 5] },
    ]);
    pins = setPin(pins, "math", "11:00", [2]);
    expect(pinRows(pins).find((p) => p.hour === "11:00")?.days).toEqual([2]);
    pins = removePin(removePin(removePin(pins, "math", "10:00"), "math", "11:00"), "reading", "21:00");
    expect(hasPins(pins)).toBe(false);
  });

  it("planDayHours sozinho: sem modo horas nem pins não calcula nada", () => {
    expect(planDayHours([{ time_slot: "09:45-10:10", discipline: "math" }], { schoolYear: "2º ano", hours: false })).toBeNull();
  });
});
