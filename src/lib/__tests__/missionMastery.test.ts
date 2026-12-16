import { describe, it, expect, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
import { missions } from "../worldMissionsContent";
import {
  currentLevel, garden, levelAfterCompleting, levelsFor, milestoneTitle, nextObservation, QUALITIES,
  shouldCelebrate, suggestNext, titleAfterObserving, titleByMastery, type MasteryLevel,
} from "../missionMastery";
import { fetchMastery, tableMissing } from "../../hooks/useMissionMastery";

const byId = (id: string) => missions.find((m) => m.id === id)!;
const lv = (o: Record<string, MasteryLevel>) => new Map(Object.entries(o)) as Map<string, MasteryLevel>;

describe("I-29 · passos de mestria", () => {
  it('"Vi isto" sobe um passo e só um', () => {
    expect(nextObservation(0)).toBe(1);
    expect(nextObservation(1)).toBe(2);
    expect(nextObservation(2)).toBe(3);
    expect(nextObservation(3)).toBe(4);
    expect(nextObservation(4)).toBeNull();
  });

  it("nunca desce: o passo guardado ganha ao concluído, e um valor inválido não baixa nada", () => {
    expect(currentLevel(3, true)).toBe(3);
    expect(currentLevel(2, false)).toBe(2);
    const m = levelsFor([{ mission_id: "m03", level: 3 }], ["m03", "m03"]);
    expect(m.get("m03")).toBe(3);
    // Um passo fora de 1–4 é ignorado: fica o que a conclusão dá
    expect(currentLevel(9, true)).toBe(1);
  });

  it("concluir não sobe o passo (só começa no 1 quem estava por começar)", () => {
    expect(levelAfterCompleting(0)).toBe(1);
    expect(levelAfterCompleting(1)).toBe(1);
    expect(levelAfterCompleting(2)).toBe(2);
    expect(levelAfterCompleting(3)).toBe(3);
  });

  it("dados antigos: as missões já concluídas começam no passo 1, sem observações", () => {
    const m = levelsFor([], ["m01", "m03", ""]);
    expect(m.get("m01")).toBe(1);
    expect(m.get("m03")).toBe(1);
    expect(m.has("")).toBe(false);
    expect(m.get("m05")).toBeUndefined();
  });

  it("desbloqueio no passo 3: sugere a próxima missão da mesma qualidade, faixa igual ou seguinte", () => {
    const mesa = byId("m03"); // Preparar a Mesa · 4–6 · responsabilidade
    const next = suggestNext(mesa, lv({ m03: 3 }));
    expect(next?.id).toBe("m01"); // Guardar os Tesouros · 4–6 · responsabilidade
    expect(next?.benefits).toContain("responsabilidade");
    // Com a m01 já no Sozinho, passa à faixa seguinte (7–10)
    const after = suggestNext(mesa, lv({ m03: 3, m01: 3 }));
    expect(after?.ageGroup).toBe("7-10");
    expect(after?.benefits).toContain("responsabilidade");
    // Nunca sugere uma faixa dois degraus acima
    for (const m of missions) {
      const s = suggestNext(m, lv({ [m.id]: 3 }));
      if (!s) continue;
      const order = ["4-6", "7-10", "10+"];
      expect(order.indexOf(s.ageGroup) - order.indexOf(m.ageGroup)).toBeGreaterThanOrEqual(0);
      expect(order.indexOf(s.ageGroup) - order.indexOf(m.ageGroup)).toBeLessThanOrEqual(1);
      expect(s.benefits).toContain(m.benefits[0]);
    }
  });

  it("jardim: as 8 qualidades, uma planta por missão no 3 ou 4, sem números", () => {
    const beds = garden(lv({ m03: 3, m02: 4, m01: 2 }));
    expect(beds.map((b) => b.quality)).toEqual(QUALITIES);
    expect(beds).toHaveLength(8);
    const resp = beds.find((b) => b.quality === "responsabilidade")!;
    expect(resp.plants.map((p) => p.mission.id)).toEqual(["m03"]); // a m01 (passo 2) ainda não é planta
    expect(beds.find((b) => b.quality === "cuidado")!.plants[0].level).toBe(4);
    // Nada de contagens nem percentagens nos dados do jardim
    const json = JSON.stringify(beds);
    expect(json).not.toMatch(/count|total|pct|percent|points|pontos/i);
    expect(Object.keys(beds[0]).sort()).toEqual(["plants", "quality"]);
  });

  it("jardim vazio para quem só concluiu missões (concluir não é mestria)", () => {
    const beds = garden(levelsFor([], missions.map((m) => m.id)));
    expect(beds.every((b) => b.plants.length === 0)).toBe(true);
  });

  it("títulos por mestria e não por cliques", () => {
    // Todas as missões concluídas, várias vezes: continua Explorador
    const muitos = levelsFor([], [...missions.map((m) => m.id), ...missions.map((m) => m.id)]);
    expect(titleByMastery(muitos).id).toBe("explorer");
    // Duas missões no Sozinho: Guardião da Casa
    expect(titleByMastery(lv({ m01: 3, m03: 4 })).id).toBe("guardian");
    // Passo 2 não conta
    expect(titleByMastery(lv({ m01: 2, m03: 2, m02: 2 })).id).toBe("explorer");
  });

  it("anuncia o título só quando um 'Vi isto' o atinge", () => {
    expect(titleAfterObserving(lv({ m01: 3, m03: 2 }), "m03", 3)?.id).toBe("guardian");
    expect(titleAfterObserving(lv({ m01: 3, m03: 1 }), "m03", 2)).toBeNull();
    expect(titleAfterObserving(lv({ m01: 3, m03: 3 }), "m03", 4)).toBeNull();
  });

  it("celebra no Sozinho e no Ensino alguém; o Marco não leva a nota nem o género", () => {
    expect(shouldCelebrate(2)).toBe(false);
    expect(shouldCelebrate(3)).toBe(true);
    expect(shouldCelebrate(4)).toBe(true);
    expect(milestoneTitle(byId("m03"), 3)).toBe('Missões do Mundo: "Preparar a Mesa", já sem ajuda');
    expect(milestoneTitle(byId("m03"), 4)).not.toMatch(/sozinh/);
  });
});

describe("I-29 · sem a migração 061 a página fica como hoje", () => {
  const fake = (code: string | null) => {
    const res = code ? { data: null, error: { code } } : { data: [], error: null };
    const q = { select: () => q, order: () => Promise.resolve(res), then: (r: (v: unknown) => unknown) => Promise.resolve(res).then(r) };
    return { from: () => q } as never;
  };

  it("tabela em falta → indisponível, sem erro", async () => {
    expect(tableMissing({ code: "PGRST205" })).toBe(true);
    expect(tableMissing({ code: "42P01" })).toBe(true);
    expect(tableMissing({ code: "42501" })).toBe(false);
    await expect(fetchMastery(fake("PGRST205"))).resolves.toEqual({ available: false, rows: [], events: [] });
    await expect(fetchMastery(fake("42P01"))).resolves.toEqual({ available: false, rows: [], events: [] });
  });

  it("com as tabelas → disponível", async () => {
    await expect(fetchMastery(fake(null))).resolves.toEqual({ available: true, rows: [], events: [] });
  });

  it("outro erro (rede, permissão) não se esconde", async () => {
    await expect(fetchMastery(fake("42501"))).rejects.toBeTruthy();
  });
});
