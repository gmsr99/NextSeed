// T-33 · Testes em situações diferentes na lógica crítica (sem rede):
// datas difíceis (mudança de hora, passagem de ano, semana de 28 dez a 3 jan,
// fim de período, 2028 bissexto), tipos de família (sem crianças, 1, 4,
// pré-escolar com 4.º ano, 5.º e 6.º ano) e escalões. Matriz: docs/TESTES_MATRIZ.md
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Child } from "@/lib/types";
import { normalizeRoutine } from "@/lib/familyRoutine";
import { generateWeeklyPlan, getNextMonday, getWeekDates } from "@/lib/planGenerator";
import { isoDay, mondayOf, planningMonday, schoolWeeks, weeksFor } from "@/lib/annualPlan";
import { tierFor } from "@/lib/billing/plans";

// As datas da app são de Lisboa
process.env.TZ = "Europe/Lisbon";

const FRIDAY_VM = normalizeRoutine(["full", "full", "full", "full", "full"], true);
let n = 0;
const child = (school_year: string, extra: Partial<Child> = {}): Child => ({
  id: `c${++n}`, family_id: "fam-exemplo", name: `C${n}`, birth_date: "2018-05-10", school_year, created_at: "2026-01-01T00:00:00Z", ...extra,
}) as Child;

afterEach(() => vi.useRealTimers());

describe("datas difíceis (T-33)", () => {
  it("mudança de hora (28 mar 2027 e 31 out 2027): a segunda-feira e os 5 dias não saltam nem repetem", () => {
    for (const day of ["2027-03-28", "2027-03-29", "2027-10-31", "2027-11-01"]) {
      const m = mondayOf(new Date(`${day}T12:00:00`));
      const days = getWeekDates(m).map(isoDay);
      expect(new Set(days).size, day).toBe(5);
      expect(new Date(`${days[0]}T12:00:00`).getDay(), day).toBe(1);
      expect(new Date(`${days[4]}T12:00:00`).getDay(), day).toBe(5);
    }
    expect(isoDay(mondayOf(new Date("2027-03-28T23:30:00")))).toBe("2027-03-22");
    expect(isoDay(mondayOf(new Date("2027-03-29T00:30:00")))).toBe("2027-03-29");
  });

  it("passagem de ano e a semana de 28 dez a 3 jan", () => {
    expect(isoDay(mondayOf(new Date(2026, 11, 31)))).toBe("2026-12-28");
    expect(isoDay(mondayOf(new Date(2027, 0, 3)))).toBe("2026-12-28");
    expect(getWeekDates(new Date(2026, 11, 28)).map(isoDay)).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"]);
    // ao fim de semana prepara-se a semana seguinte, mesmo a atravessar o ano
    expect(isoDay(planningMonday(new Date(2027, 0, 2)))).toBe("2027-01-04");
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 31, 22, 0));
    expect(isoDay(getNextMonday())).toBe("2026-12-28");
  });

  it("fim do período escolar: a semana do Natal não tem aulas e janeiro recomeça", () => {
    const weeks = schoolWeeks(2026);
    const mondays = weeks.map((w) => isoDay(w.monday));
    expect(mondays).not.toContain("2026-12-21");
    expect(mondays).not.toContain("2026-12-28");
    const p1 = weeks.filter((w) => w.period === "1");
    expect(p1[p1.length - 1].isReview).toBe(true);
    expect(weeks.find((w) => w.period === "2")!.monday.getMonth()).toBe(0);
    expect(weeksFor(new Date(2026, 11, 29)).length).toBe(weeks.length);
  });

  it("2028 bissexto: 29 de fevereiro cai numa semana normal", () => {
    expect(isoDay(mondayOf(new Date(2028, 1, 29)))).toBe("2028-02-28");
    expect(getWeekDates(new Date(2028, 1, 28)).map(isoDay)).toContain("2028-02-29");
    const weeks = schoolWeeks(2027).map((w) => isoDay(w.monday));
    expect(weeks).toContain("2028-02-28");
    expect(new Set(weeks).size).toBe(weeks.length);
  });
});

describe("famílias diferentes no gerador do plano (T-33)", () => {
  it("sem crianças: plano vazio, sem erro", () => {
    expect(generateWeeklyPlan([], {}, "", "", FRIDAY_VM)).toEqual([]);
  });

  it("1 criança e 4 crianças: cada uma tem os 5 dias", () => {
    for (const kids of [[child("1º ano")], [child("1º ano"), child("2º ano"), child("3º ano"), child("4º ano")]]) {
      const items = generateWeeklyPlan(kids, {}, "Museu", "", FRIDAY_VM);
      for (const k of kids) expect(new Set(items.filter((i) => i.child_id === k.id).map((i) => i.day_of_week)).size).toBe(5);
    }
  });

  it("pré-escolar com 4.º ano: as duas crianças têm plano e o pré-escolar fica alinhado", () => {
    const pre = child("Pré-escolar"); const q = child("4º ano");
    const items = generateWeeklyPlan([pre, q], {}, "", "", FRIDAY_VM);
    expect(items.some((i) => i.child_id === pre.id)).toBe(true);
    expect(items.some((i) => i.child_id === q.id)).toBe(true);
  });

  it("interesses com acentos, emoji e textos longos não partem os títulos", () => {
    const c = child("2º ano");
    const longo = "dinossauros e vulcões 🌋 ".repeat(20).trim();
    const items = generateWeeklyPlan([c], { [c.id]: ["açúcar & café ☕", longo] }, "Praia 🌊", "", FRIDAY_VM);
    for (const i of items) {
      expect(i.title).not.toContain("{interest}");
      expect(i.title.length).toBeLessThan(600);
    }
  });
});

describe("escalões (T-33)", () => {
  it("5.º e 6.º ano não contam; mínimo 1, máximo 3", () => {
    expect(tierFor([])).toBe(1);
    expect(tierFor(["5º ano", "6º ano"])).toBe(1);
    expect(tierFor(["1º ano", "5º ano", "6º ano"])).toBe(1);
    expect(tierFor(["Pré-escolar", "4º ano"])).toBe(2);
    expect(tierFor(["1º ano", "2º ano", "3º ano", "4º ano"])).toBe(3);
  });
});
