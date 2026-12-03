// Testes da "Missão desta semana" do Testes NexSeed (V-68 a V-71): cada um
// reproduz o "Deve acontecer" com a lógica real da app.
import { describe, it, expect } from "vitest";
import { generateWeeklyPlan, getFixedScheduleBlocks } from "../planGenerator";
import { isOptional, isLightWeek, lightWeekChanges, LIGHT_WEEK_PREFIX } from "../essentialPlan";
import { weekSummary } from "../dashboard";
import { routineSummary, DEFAULT_ROUTINE, type WeekRoutine } from "../familyRoutine";
import { withObservations } from "../activityAreas";
import type { Child } from "../types";

const child = (id: string, school_year: string) =>
  ({ id, name: id, school_year, birth_date: "2019-01-01", family_id: "f", created_at: null }) as unknown as Child;

describe("V-68 · Semana difícil: só o essencial", () => {
  const plan = generateWeeklyPlan([child("c1", "2º ano")], { c1: [] }, "", "").map((p, i) => ({ ...p, id: `i${i}`, completed_at: null as string | null }));
  it("daqui até sexta tudo passa a \"Semana leve\", menos a leitura e a saída", () => {
    const changes = lightWeekChanges(plan, 3, true);
    const changed = new Map(changes.map((c) => [c.id, c.title]));
    for (const p of plan) {
      const keep = p.day_of_week < 3 || p.discipline === "reading" || p.is_friday_world || isOptional(p);
      expect(changed.has(p.id)).toBe(!keep);
      if (!keep) expect(changed.get(p.id)!.startsWith(LIGHT_WEEK_PREFIX)).toBe(true);
    }
    expect(changes.length).toBeGreaterThan(0);
  });
  it("A semana mostra \"Em dia\" (o que é leve não conta) e voltar tira o \"Semana leve\"", () => {
    const changes = new Map(lightWeekChanges(plan, 3, true).map((c) => [c.id, c.title]));
    const light = plan.map((p) => ({ ...p, title: changes.get(p.id) ?? p.title }));
    expect(isLightWeek(light)).toBe(true);
    const done = light.map((p) => (p.day_of_week < 3 || p.discipline === "reading" ? { ...p, completed_at: "x" } : p));
    expect(weekSummary(done.filter((i) => !isOptional(i)), 3, false).state).toBe("em_dia");
    const back = new Map(lightWeekChanges(light, 3, false).map((c) => [c.id, c.title]));
    expect(isLightWeek(light.map((p) => ({ ...p, title: back.get(p.id) ?? p.title })))).toBe(false);
  });
});

describe("V-69 · Ver Mundo à terça à tarde e à quarta de manhã (desde o P-43, todas as saídas são Ver Mundo)", () => {
  const routine: WeekRoutine = { ...DEFAULT_ROUTINE, days: ["full", "full", "full", "full", "full"], outing: false, outings: ["none", "afternoon", "morning", "none", "none"] };
  const items = generateWeeklyPlan([child("c1", "2º ano")], { c1: [] }, "", "", routine);
  it("na terça à tarde e na quarta de manhã não há atividades do currículo", () => {
    const study = (d: number, from: string, to: string) => items.filter((i) => i.day_of_week === d && !i.is_fixed && !["world_visit", "world"].includes(i.discipline) && i.time_slot >= from && i.time_slot < to);
    expect(study(2, "13:00", "18:00")).toHaveLength(0);
    expect(study(3, "09:00", "12:30")).toHaveLength(0);
    expect(items.some((i) => i.day_of_week === 2 && i.discipline === "world_visit")).toBe(true);
    expect(items.some((i) => i.day_of_week === 3 && i.discipline === "world_visit")).toBe(true);
  });
  it("o resumo diz os dias e as partes do dia", () => {
    expect(routineSummary(routine)).toContain("Ver Mundo à terça à tarde, à quarta de manhã");
  });
});

describe("V-70 · Pré-escolar: os blocos fixos aparecem no Planeador", () => {
  it("Ritual de chegada, pausa, almoço e relaxamento, em cada dia", () => {
    const fixed = getFixedScheduleBlocks([child("c2", "Pré-escolar")]);
    for (const d of [1, 2, 3, 4]) {
      const titles = fixed.filter((f) => f.day_of_week === d).map((f) => f.title.toLowerCase()).join(" | ");
      expect(titles).toMatch(/ritual|chegada|ora[cç][õo]es/);
      expect(titles).toMatch(/pausa/);
      expect(titles).toMatch(/almo[cç]o/);
      expect(titles).toMatch(/relax|descanso/);
    }
    expect(fixed.every((f) => f.is_fixed)).toBe(true);
  });
});

describe("V-71 · Diário › Nova Atividade a partir do plano", () => {
  it("a descrição do plano fica e acaba com \"Observações: …\"", () => {
    expect(withObservations("Contar botões em grupos de dez.", "Fez sozinho até 40")).toBe("Contar botões em grupos de dez.\n\nObservações: Fez sozinho até 40");
    expect(withObservations("Contar botões.", "  ")).toBe("Contar botões.");
  });
});
