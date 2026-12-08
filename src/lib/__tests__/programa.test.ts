import { describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
vi.mock("../supabase", () => ({ supabase: {} }));
import {
  addMonthsClamped, buildAnswers, currentMonth, familyCode, feedbackCsv, missedRounds, needsCouponRemoval, programCard,
  roundEnd, roundOpens, roundState, summarize, validateAnswers, PROGRAM_TEXT, type Enrollment, type Feedback, type ProgramAnswers,
} from "../programa";
import { programInstrument } from "../feedback/instruments";
import { nextQuestion } from "../feedback/engine";

const ENTERED = "2026-12-10T10:00:00.000Z";
const enr = (over: Partial<Enrollment> = {}): Enrollment => ({ family_id: "f1", entered_at: ENTERED, status: "ativo", coupon_removed_at: null, ...over });
const at = (iso: string) => new Date(iso);
const none = new Set<number>();

describe("datas do programa", () => {
  it("o mês k acaba em entrada + k meses; a ronda abre 5 dias antes", () => {
    expect(roundEnd(ENTERED, 1).toISOString()).toBe("2027-01-10T10:00:00.000Z");
    expect(roundOpens(ENTERED, 1).toISOString()).toBe("2027-01-05T10:00:00.000Z");
    expect(roundEnd(ENTERED, 3).toISOString()).toBe("2027-03-10T10:00:00.000Z");
  });
  it("soma meses como o Postgres (31 jan + 1 mês = 28 fev)", () => {
    expect(addMonthsClamped(new Date("2027-01-31T12:00:00Z"), 1).toISOString()).toBe("2027-02-28T12:00:00.000Z");
    expect(addMonthsClamped(new Date("2028-01-31T12:00:00Z"), 1).toISOString()).toBe("2028-02-29T12:00:00.000Z");
  });
  it("estado de cada ronda ao longo do tempo", () => {
    expect(roundState(ENTERED, 1, none, at("2027-01-05T09:59:59Z"))).toBe("futura");
    expect(roundState(ENTERED, 1, none, at("2027-01-05T10:00:00Z"))).toBe("aberta");
    expect(roundState(ENTERED, 1, none, at("2027-01-10T09:59:59Z"))).toBe("aberta");
    expect(roundState(ENTERED, 1, none, at("2027-01-10T10:00:00Z"))).toBe("passou");
    expect(roundState(ENTERED, 1, new Set([1]), at("2027-01-20T00:00:00Z"))).toBe("respondeu");
  });
  it("mês atual e fim do programa", () => {
    expect(currentMonth(ENTERED, at("2026-12-20T00:00:00Z"))).toBe(1);
    expect(currentMonth(ENTERED, at("2027-01-20T00:00:00Z"))).toBe(2);
    expect(currentMonth(ENTERED, at("2027-03-01T00:00:00Z"))).toBe(3);
    expect(currentMonth(ENTERED, at("2027-03-11T00:00:00Z"))).toBe("terminado");
  });
});

describe("cartão no Início", () => {
  it("fora do programa ou se saiu: nunca aparece", () => {
    expect(programCard(null, none, at("2027-01-07T00:00:00Z"), none)).toBeNull();
    expect(programCard(enr({ status: "saiu" }), none, at("2027-01-07T00:00:00Z"), none)).toBeNull();
  });
  it("só nos últimos 5 dias do mês", () => {
    expect(programCard(enr(), none, at("2027-01-04T00:00:00Z"), none)).toBeNull();
    expect(programCard(enr(), none, at("2027-01-07T00:00:00Z"), none)).toEqual({ kind: "aberta", round: 1 });
  });
  it("depois de responder, desaparece até à ronda seguinte", () => {
    const answered = new Set([1]);
    expect(programCard(enr(), answered, at("2027-01-07T00:00:00Z"), none)).toBeNull();
    expect(programCard(enr(), answered, at("2027-02-01T00:00:00Z"), none)).toBeNull();
    expect(programCard(enr(), answered, at("2027-02-06T00:00:00Z"), none)).toEqual({ kind: "aberta", round: 2 });
  });
  it("prazo passado: a mensagem aparece uma vez", () => {
    const now = at("2027-01-15T00:00:00Z");
    expect(programCard(enr(), none, now, none)).toEqual({ kind: "prazo", round: 1 });
    expect(programCard(enr(), none, now, new Set([1]))).toBeNull();
  });
  it("ronda aberta tem prioridade sobre um prazo antigo", () => {
    expect(programCard(enr(), none, at("2027-02-07T00:00:00Z"), none)).toEqual({ kind: "aberta", round: 2 });
  });
  it("três rondas e depois acaba", () => {
    const all = new Set([1, 2, 3]);
    expect(programCard(enr(), new Set([1, 2]), at("2027-03-07T00:00:00Z"), none)).toEqual({ kind: "aberta", round: 3 });
    expect(programCard(enr(), all, at("2027-04-01T00:00:00Z"), none)).toBeNull();
  });
});

describe("aviso do cupão para a equipa", () => {
  it("prazo passado e ainda não retirado", () => {
    const now = at("2027-01-15T00:00:00Z");
    expect(missedRounds(enr(), none, now)).toEqual([1]);
    expect(needsCouponRemoval(enr(), none, now)).toBe(true);
    expect(needsCouponRemoval(enr({ coupon_removed_at: "2027-01-12T00:00:00Z" }), none, now)).toBe(false);
    expect(needsCouponRemoval(enr(), new Set([1]), now)).toBe(false);
  });
});

const good: ProgramAnswers = { q1: "bastante", q2: ["plano_semanal", "diario"], q3: 9, q4: "Mais exemplos ao ar livre 🌳 e d'água" };

describe("validação das respostas (igual à BD)", () => {
  it("aceita respostas certas, com acentos, apóstrofo e emoji", () => {
    expect(validateAnswers(1, good)).toBe(true);
    expect(validateAnswers(2, { ...good, q5: "Obrigada! 😊" })).toBe(true);
    expect(validateAnswers(3, { ...good, q5_continuar: "ainda_nao_sei", q5_porque: "Depende" })).toBe(true);
  });
  it("pergunta 4 obrigatória, com pelo menos 10 caracteres (sem contar espaços nas pontas)", () => {
    expect(validateAnswers(1, { ...good, q4: "curta" })).toBe(false);
    expect(validateAnswers(1, { ...good, q4: "   nove letr   " })).toBe(false);
    expect(validateAnswers(1, { ...good, q4: "🌳🌳🌳🌳🌳🌳🌳🌳🌳🌳" })).toBe(true);
  });
  it("pergunta 2: uma ou duas, da lista, sem repetir", () => {
    expect(validateAnswers(1, { ...good, q2: [] })).toBe(false);
    expect(validateAnswers(1, { ...good, q2: ["diario", "rumo_do_ano", "financinhas"] })).toBe(false);
    expect(validateAnswers(1, { ...good, q2: ["diario", "diario"] })).toBe(false);
    expect(validateAnswers(1, { ...good, q2: ["inventada"] })).toBe(false);
  });
  it("pergunta 3: inteiro de 0 a 10", () => {
    expect(validateAnswers(1, { ...good, q3: 0 })).toBe(true);
    expect(validateAnswers(1, { ...good, q3: 10 })).toBe(true);
    expect(validateAnswers(1, { ...good, q3: 11 })).toBe(false);
    expect(validateAnswers(1, { ...good, q3: 7.5 })).toBe(false);
    expect(validateAnswers(1, { ...good, q3: NaN })).toBe(false);
  });
  it("ronda 3 pede 'Vais continuar'; as outras não o aceitam", () => {
    expect(validateAnswers(3, good)).toBe(false);
    expect(validateAnswers(1, { ...good, q5_continuar: "sim" })).toBe(false);
    expect(validateAnswers(3, { ...good, q5: "x", q5_continuar: "sim" })).toBe(false);
  });
  it("do mapa do formulário para o JSON guardado", () => {
    expect(buildAnswers(1, { q1: "muito", q2: ["diario"], q3: 8, q4: "  Uma coisa a mudar  ", q5: "  " }))
      .toEqual({ q1: "muito", q2: ["diario"], q3: 8, q4: "Uma coisa a mudar" });
    expect(buildAnswers(3, { q1: "nada", q2: ["outra"], q3: 3, q4: "Uma coisa a mudar", q5_continuar: "nao", q5_porque: "Caro" }))
      .toEqual({ q1: "nada", q2: ["outra"], q3: 3, q4: "Uma coisa a mudar", q5_continuar: "nao", q5_porque: "Caro" });
  });
});

describe("formulário (motor de feedback)", () => {
  it("rondas 1 e 2: cinco perguntas, a última opcional; texto e nota exatos", () => {
    const i = programInstrument(1);
    expect(i.title).toBe("Como correu este mês?");
    expect(i.textNote).toBe("Não escrevas nomes nem dados das crianças; basta dizeres o que aconteceu.");
    expect(i.doneText).toBe(PROGRAM_TEXT.thanks);
    expect(i.questions.map((q) => q.key)).toEqual(["q1", "q2", "q3", "q4", "q5"]);
    expect(i.questions.find((q) => q.key === "q2")?.maxChoices).toBe(2);
    expect(i.questions.find((q) => q.key === "q4")).toMatchObject({ required: true, minLength: 10 });
    expect(i.questions.find((q) => q.key === "q5")?.required).toBeFalsy();
  });
  it("ronda 3: 'Vais continuar depois do programa? Porquê?'", () => {
    const i = programInstrument(3);
    expect(i.questions.map((q) => q.key)).toEqual(["q1", "q2", "q3", "q4", "q5_continuar", "q5_porque"]);
    expect(i.questions[4].text).toBe("Vais continuar depois do programa? Porquê?");
    expect(i.questions[4].options?.map((o) => o.label)).toEqual(["Sim", "Ainda não sei", "Não"]);
    expect(nextQuestion(i, {}, new Set(["q1", "q2", "q3", "q4"]))?.key).toBe("q5_continuar");
  });
});

describe("resumo e CSV da equipa", () => {
  const fb: Feedback[] = [
    { family_id: "f1", round: 1, submitted_at: "2027-01-08T10:00:00Z", answers: { ...good, q5: "=SOMA(A1)" } },
    { family_id: "f2", round: 1, submitted_at: "2027-01-09T10:00:00Z", answers: { q1: "muito", q2: ["diario"], q3: 10, q4: "Nada a mudar, \"obrigada\"; a sério" } },
    { family_id: "f1", round: 3, submitted_at: "2027-03-08T10:00:00Z", answers: { ...good, q5_continuar: "sim" } },
  ];
  it("médias das perguntas 1 e 3, contagem da 2 e respostas abertas", () => {
    const [r1, r2, r3] = summarize(fb);
    expect(r1).toMatchObject({ responses: 2, q1Avg: 2.5, q3Avg: 9.5 });
    expect(r1.q2Counts.diario).toBe(2);
    expect(r1.q2Counts.plano_semanal).toBe(1);
    expect(r1.open).toHaveLength(2);
    expect(r2).toMatchObject({ responses: 0, q1Avg: null, q3Avg: null });
    expect(r3.continuar.sim).toBe(1);
  });
  it("CSV só com o código, com aspas e sem fórmulas", () => {
    const csv = feedbackCsv(fb.map((f) => ({ ...f, code: f.family_id === "f1" ? "P-AAAAAA" : "P-BBBBBB" })));
    const lines = csv.replace("﻿", "").split("\r\n");
    expect(lines[0]).toBe("familia,ronda,data,q1_poupou_tempo,q2_mais_util,q3_recomendacao,q4_mudar,q5_mais,q5_continuar,q5_porque");
    expect(lines[1]).toContain("P-AAAAAA,1,2027-01-08,bastante,plano_semanal|diario,9,");
    expect(lines[1]).toContain("'=SOMA(A1)");
    expect(lines[2]).toContain('"Nada a mudar, ""obrigada""; a sério"');
    expect(csv).not.toMatch(/@/);
  });
  it("código da família igual ao da BD (SHA-256)", async () => {
    const id = "00000000-0000-4000-8000-000000000001";
    const expected = "P-" + createHash("sha256").update(id).digest("hex").slice(0, 6).toUpperCase();
    expect(await familyCode(id)).toBe(expected);
    expect(expected).toBe("P-11E594"); // o mesmo valor está em supabase/tests/090_programa.test.sql
  });
});
