// I-67 · "Foi engano" no último "Vi isto". Regras do lado da app (a base de
// dados verifica outra vez: supabase/tests/220_missoes_foi_engano.test.sql).
// Dados fictícios.
import { describe, it, expect, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
import { levelAfterUndo, undoableEvent, undoTargetLabel, UNDO_DAYS, garden, titleByMastery, levelsFor, type MasteryLevel } from "../missionMastery";
import { undoLast } from "../../hooks/useMissionMastery";

const FAM = "fam-a";
const NOW = new Date("2026-12-16T20:00:00Z");
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 24 * 3600_000).toISOString();
const ev = (level: number, observed_at: string, family_id = FAM) =>
  ({ id: `e${level}`, family_id, child_id: "c1", mission_id: "m03", level, observed_at, note: level === 3 ? "nota" : null });

describe("I-67 · qual registo tem \"Foi engano\"", () => {
  const history = [ev(3, daysAgo(1)), ev(2, daysAgo(3))];

  it("só o último (o de passo mais alto), seja qual for a ordem da lista", () => {
    expect(undoableEvent(history, { familyId: FAM, now: NOW })?.id).toBe("e3");
    expect(undoableEvent([...history].reverse(), { familyId: FAM, now: NOW })?.id).toBe("e3");
  });

  it("durante 7 dias; com mais, já não", () => {
    expect(UNDO_DAYS).toBe(7);
    expect(undoableEvent([ev(2, daysAgo(6.99))], { familyId: FAM, now: NOW })?.id).toBe("e2");
    expect(undoableEvent([ev(2, daysAgo(7))], { familyId: FAM, now: NOW })?.id).toBe("e2");
    expect(undoableEvent([ev(2, daysAgo(7.01))], { familyId: FAM, now: NOW })).toBeNull();
    // Se o último passou o prazo, o anterior também não se apaga
    expect(undoableEvent([ev(3, daysAgo(8)), ev(2, daysAgo(1))], { familyId: FAM, now: NOW })).toBeNull();
  });

  it("um registo \"do futuro\" (relógio do aparelho atrasado) conta como acabado de fazer", () => {
    expect(undoableEvent([ev(1, new Date(NOW.getTime() + 5 * 60_000).toISOString())], { familyId: FAM, now: NOW })?.id).toBe("e1");
  });

  it("registo de outra família, ou sem família na sessão: não", () => {
    expect(undoableEvent([ev(2, daysAgo(1), "fam-b")], { familyId: FAM, now: NOW })).toBeNull();
    expect(undoableEvent(history, { familyId: null, now: NOW })).toBeNull();
    expect(undoableEvent([], { familyId: FAM, now: NOW })).toBeNull();
  });

  it("se o passo atual não é o do último registo (dados a meio de atualizar), não", () => {
    expect(undoableEvent(history, { familyId: FAM, now: NOW, currentLevel: 3 })?.id).toBe("e3");
    expect(undoableEvent(history, { familyId: FAM, now: NOW, currentLevel: 2 })).toBeNull();
  });
});

describe("I-67 · o passo volta ao anterior", () => {
  it("do 3 volta ao 2, do 4 ao 3, do 2 ao 1", () => {
    expect(levelAfterUndo(3, false)).toBe(2);
    expect(levelAfterUndo(4, true)).toBe(3);
    expect(levelAfterUndo(2, false)).toBe(1);
  });
  it("do 1 volta a ainda por começar, ou ao 1 deduzido se a missão foi concluída", () => {
    expect(levelAfterUndo(1, false)).toBe(0);
    expect(levelAfterUndo(1, true)).toBe(1);
  });
  it("a confirmação diz para onde volta", () => {
    expect(undoTargetLabel(2)).toBe("«Com uma dica»");
    expect(undoTargetLabel(0)).toBe("ainda por começar");
  });
  it("o jardim e o título acompanham: do Sozinho para Com uma dica, a planta sai", () => {
    const antes = levelsFor([{ mission_id: "m03", level: 3 }], []);
    const depois = levelsFor([{ mission_id: "m03", level: levelAfterUndo(3, false) }], []);
    const plantas = (l: Map<string, MasteryLevel>) => garden(l).flatMap((b) => b.plants.map((p) => p.mission.id));
    expect(plantas(antes)).toContain("m03");
    expect(plantas(depois)).not.toContain("m03");
    expect(titleByMastery(depois).minMissions).toBeLessThanOrEqual(titleByMastery(antes).minMissions);
  });
});

describe("I-67 · chamada à base de dados", () => {
  const fake = (result: { data: unknown; error: { code: string } | null }) => {
    const rpc = vi.fn().mockResolvedValue(result);
    return { client: { rpc } as never, rpc };
  };
  it("chama mission_mastery_undo_last com o id e devolve o passo novo", async () => {
    const { client, rpc } = fake({ data: 2, error: null });
    await expect(undoLast(client, "e3")).resolves.toBe(2);
    expect(rpc).toHaveBeenCalledWith("mission_mastery_undo_last", { p_event_id: "e3" });
  });
  it("a recusa da base de dados (outra família, não é o último, mais de 7 dias) chega à janela como erro", async () => {
    await expect(undoLast(fake({ data: null, error: { code: "42501" } }).client, "x")).rejects.toEqual({ code: "42501" });
    await expect(undoLast(fake({ data: null, error: { code: "22023" } }).client, "x")).rejects.toEqual({ code: "22023" });
  });
});
