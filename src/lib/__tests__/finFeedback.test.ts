import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
vi.mock("../supabase", () => ({ supabase: {} }));
import {
  asksAfterGiven, buildFinAnswers, finAnswersValid, finInstrument, pickAfterGiven, pickOnOpen, weeklyCapReached,
  type FinLessonLite,
} from "../finFeedback";
import { FIN_SURVEYS, FIN_SURVEY_NOTE } from "../financinhas/feedback/instruments";
import { choiceCounts, finResponsesCsv, share, type FinResponse } from "../finFeedbackReport";
import { nextQuestion } from "../feedback/engine";

const NOW = new Date("2027-01-20T10:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();
const L = (id: string, over: Partial<FinLessonLite> = {}): FinLessonLite => ({
  id, status: "dada", source: "app", tier: "7-8", track_session: 1, created_at: daysAgo(3), ...over,
});
const none = new Set<string>();

describe("limite de um inquérito por semana", () => {
  it("menos de 7 dias desde o último: não pergunta", () => {
    expect(weeklyCapReached(daysAgo(6.9), NOW)).toBe(true);
    expect(weeklyCapReached(daysAgo(7), NOW)).toBe(false);
    expect(weeklyCapReached(null, NOW)).toBe(false);
  });
  it("vale para o I1 e para os de abertura", () => {
    const lessons = [L("a", { id: "a" })];
    expect(pickAfterGiven(lessons, "a", none, daysAgo(2), NOW)).toBeNull();
    expect(pickOnOpen([L("x", { track_session: 12 })], none, daysAgo(2), NOW)).toBeNull();
  });
});

describe("I1 · depois da aula, em 1 de cada 2", () => {
  it("1.ª, 3.ª, 5.ª aula dada", () => {
    expect([1, 2, 3, 4, 5].map(asksAfterGiven)).toEqual([true, false, true, false, true]);
    expect(asksAfterGiven(0)).toBe(false);
  });
  it("conta a aula acabada de marcar e só as geradas na app", () => {
    const first = [L("a", { status: "por_dar" })];
    expect(pickAfterGiven(first, "a", none, null, NOW)).toMatchObject({ id: "I1", key: "I1:a", lessonId: "a", tier: "7-8", trackSession: 1 });
    const second = [L("a"), L("b", { status: "por_dar" }), L("imp", { source: "importada" })];
    expect(pickAfterGiven(second, "b", none, null, NOW)).toBeNull();
    const third = [L("a"), L("b"), L("c", { status: "por_dar" })];
    expect(pickAfterGiven(third, "c", none, null, NOW)?.id).toBe("I1");
  });
  it("nunca duas vezes para a mesma aula", () => {
    expect(pickAfterGiven([L("a")], "a", new Set(["I1:a"]), null, NOW)).toBeNull();
  });
});

describe("ao abrir a Financinhas: I4, depois I3, depois I2", () => {
  it("I2: aula por dar há 7 dias ou mais, uma vez por aula, a mais antiga primeiro", () => {
    const lessons = [L("nova", { status: "por_dar", created_at: daysAgo(6) }), L("velha", { status: "por_dar", created_at: daysAgo(9) })];
    expect(pickOnOpen(lessons, none, null, NOW)).toMatchObject({ id: "I2", key: "I2:velha", lessonId: "velha" });
    expect(pickOnOpen(lessons, new Set(["I2:velha"]), null, NOW)).toBeNull();
    expect(pickOnOpen([L("imp", { status: "por_dar", source: "importada", created_at: daysAgo(30) })], none, null, NOW)).toBeNull();
  });
  it("I3: depois da 4.ª sessão do Trilho dada; uma vez por adulto", () => {
    expect(pickOnOpen([L("s3", { track_session: 3 })], none, null, NOW)).toBeNull();
    expect(pickOnOpen([L("s4", { track_session: 4, tier: "5-6" })], none, null, NOW)).toMatchObject({ id: "I3", tier: "5-6", trackSession: 4 });
    expect(pickOnOpen([L("s4", { track_session: 4 })], new Set(["I3"]), null, NOW)).toBeNull();
  });
  it("I4: fim do Trilho (12.ª sessão) ou 8 semanas de uso com aulas dadas", () => {
    expect(pickOnOpen([L("s12", { track_session: 12 })], new Set(["I3"]), null, NOW)).toMatchObject({ id: "I4", trackSession: 12 });
    const long = [L("velha", { track_session: null, created_at: daysAgo(57) })];
    expect(pickOnOpen(long, none, null, NOW)?.id).toBe("I4");
    const longNoGiven = [L("velha", { status: "por_dar", track_session: null, created_at: daysAgo(57) })];
    expect(pickOnOpen(longNoGiven, new Set(["I2:velha"]), null, NOW)).toBeNull();
  });
  it("prioridade I4 > I3 > I2", () => {
    const all = [L("s12", { track_session: 12 }), L("p", { status: "por_dar", created_at: daysAgo(10) })];
    expect(pickOnOpen(all, none, null, NOW)?.id).toBe("I4");
    expect(pickOnOpen(all, new Set(["I4"]), null, NOW)?.id).toBe("I3");
    expect(pickOnOpen(all, new Set(["I4", "I3"]), null, NOW)?.id).toBe("I2");
  });
  it("família sem aulas: nada", () => {
    expect(pickOnOpen([], none, null, NOW)).toBeNull();
  });
});

describe("inquéritos e respostas", () => {
  it("os instrumentos são só dados e não importam nada da NexSeed (D-030)", () => {
    const src = readFileSync(resolve(__dirname, "../financinhas/feedback/instruments.ts"), "utf8");
    expect(src).not.toMatch(/^\s*import /m);
  });
  it("textos exatos e a nota por baixo das caixas", () => {
    expect(FIN_SURVEYS.I1.questions.map((q) => q.text)).toEqual([
      "Como ficou a criança durante a aula?", "A duração foi…", "Um momento desta aula que te ficou? (opcional)",
    ]);
    expect(FIN_SURVEYS.I2.questions[0].options?.map((o) => o.label)).toEqual([
      "Faltou tempo", "O NotebookLM deu trabalho", "A criança não estava para isso", "Não percebi bem o que fazer", "Ainda vamos dar", "Outra",
    ]);
    expect(FIN_SURVEYS.I4.questions[0].text).toBe("Se a Financinhas deixasse de existir amanhã, como te sentirias?");
    expect(finInstrument("I3").textNote).toBe(FIN_SURVEY_NOTE);
    expect(FIN_SURVEY_NOTE).toBe("Não escrevas nomes nem dados das crianças.");
    expect(finInstrument("I1").presentation).toBe("corner");
  });
  it("perguntas condicionais: 'Outra' e 'Sim' abrem o texto", () => {
    const i2 = finInstrument("I2");
    expect(nextQuestion(i2, { motivo: "tempo" }, new Set(["motivo"]))).toBeNull();
    expect(nextQuestion(i2, { motivo: "outra" }, new Set(["motivo"]))?.key).toBe("outra_texto");
    const i3 = finInstrument("I3");
    expect(nextQuestion(i3, { fora: "sim" }, new Set(["papel", "notebooklm", "dificuldade", "fora"]))?.key).toBe("fora_texto");
    expect(nextQuestion(i3, { fora: "ainda_nao" }, new Set(["papel", "notebooklm", "dificuldade", "fora"]))?.key).toBe("mealheiros");
  });
  it("respostas: só as chaves do inquérito, sem vazios; validação igual à da BD", () => {
    const a = buildFinAnswers("I1", { envolvimento: "muito", duracao: "certa", momento: "  ", estranho: "x" });
    expect(a).toEqual({ envolvimento: "muito", duracao: "certa" });
    expect(finAnswersValid("I1", a)).toBe(true);
    expect(finAnswersValid("I1", { envolvimento: "muito" })).toBe(false);
    expect(finAnswersValid("I1", { envolvimento: "muito", duracao: "certa", momento: "x".repeat(301) })).toBe(false);
    expect(finAnswersValid("I4", { desapontado: "muito", sozinha: "sim", falta: "ok" })).toBe(false);
    expect(finAnswersValid("I4", { desapontado: "muito", sozinha: "sim", falta: "Jogos 🎲 d'equipa" })).toBe(true);
    expect(finAnswersValid("I3", { papel: "4", notebooklm: "facil", dificuldade: "certas", fora: "sim", mealheiros: "todas" })).toBe(true);
  });
});

describe("leitura para a equipa", () => {
  const rows: FinResponse[] = [
    { instrument: "I2", tier: "5-6", track_session: 2, created_at: "2027-01-10T10:00:00Z", answers: { motivo: "notebooklm" } },
    { instrument: "I2", tier: "7-8", track_session: 3, created_at: "2027-01-11T10:00:00Z", answers: { motivo: "tempo" } },
    { instrument: "I2", tier: "5-6", track_session: 3, created_at: "2027-01-12T10:00:00Z", answers: { motivo: "outra", outra_texto: "=1+1, \"férias\"" } },
  ];
  it("contagens por escalão", () => {
    const [motivo] = choiceCounts(rows, "I2");
    const nb = motivo.options.find((o) => o.value === "notebooklm")!;
    expect(nb.byTier).toMatchObject({ todos: 1, "5-6": 1, "7-8": 0 });
    expect(motivo.totalByTier["5-6"]).toBe(2);
  });
  it("percentagem só com 5 ou mais respostas", () => {
    expect(share(1, 3)).toBe("1 de 3");
    expect(share(2, 5)).toBe("40 %");
  });
  it("CSV sem família nem emails, com aspas e sem fórmulas", () => {
    const csv = finResponsesCsv(rows).replace("﻿", "");
    const [head, , , third] = csv.split("\r\n");
    expect(head.startsWith("instrumento,escalao,sessao,data,")).toBe(true);
    expect(head).not.toMatch(/famil|email|nome/);
    expect(third).toContain(`"'=1+1, ""férias"""`);
  });
});
