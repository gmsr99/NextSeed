// I-64 · Financinhas por idades (decisões D-041 de 15 dez 2026).
// Frascos por escalão e sessão (jarsFor), 5–6 sem Desafio da Semana e o
// prompt da apresentação dentro dos 5000 caracteres.
import { describe, expect, it } from "vitest";
import { JAR_START, PIGGY_BANKS, jarIntro, jarsFor, ritualSteps, hasWeeklyChallenge, TRACK_SESSIONS } from "../financinhas/catalog.ts";
import { jarsSession, planNextLesson, type EngineLesson } from "../financinhas/engine.ts";
import {
  NOTEBOOK_PROMPT_LIMIT, adultGuideMarkdown, assembleLesson, buildGenerationPrompt, buildNotebookPrompt, validateGenerated,
  type GeneratedLesson, type GenerationContext,
} from "../financinhas/generator.ts";

const emojis = (tier: "5-6" | "7-8" | "9-12", s: number | null) => jarsFor(tier, s).map((j) => j.emoji).join("");

function lesson(p: Partial<EngineLesson>): EngineLesson {
  return { id: Math.random().toString(36).slice(2), status: "dada", given_on: "2026-11-01", created_at: "2026-11-01T10:00:00Z", track_session: null, theme_numbers: null, skill_codes: null, discovery_mode: "MD4", protagonist: "Dinis", ...p };
}

function ctxAt(tier: "5-6" | "7-8" | "9-12", session: number, withChallenge = false): GenerationContext {
  const given = Array.from({ length: session - 1 }, (_, i) => lesson({ track_session: i + 1, given_on: `2026-09-${String(i + 1).padStart(2, "0")}` }));
  const plan = planNextLesson({ today: "2026-12-17", tier, stage: "trilho", levels: {}, lessons: given });
  expect(plan.trackSession).toBe(session);
  return { plan, interest: "dinossauros", characterMode: "generico", withChallenge };
}

function fake(nSlides: number, p: Partial<GeneratedLesson> = {}): GeneratedLesson {
  return {
    title: "A horta do Dinis", protagonist_look: "boné verde", universe: "dinossauros", victory: "orgulho",
    slides: Array.from({ length: nSlides }, () => ({ text: "O Dinis olha para as moedas. Conta uma a uma. Sorri.", highlight: "", visual: "Menino de boné verde junto a dois frascos." })),
    quiz: Array.from({ length: 5 }, (_, i) => ({ question: `Pergunta ${i + 1}?`, options: [], answer: "resposta livre" })),
    activities: [{ title: "Dois frascos", how: "Pôr uma moeda em cada." }],
    younger_version: "", challenge: "", adult_before: "", adult_opening: "", adult_tips: [],
    case_study: { situation: "", questions: [], counter_example: "", open_question: "" },
    observe: [], next_suggestion: "", ...p,
  };
}

describe("frascos por escalão e sessão (jarsFor)", () => {
  it("antes da S2 não há frascos (semana de observação)", () => {
    for (const t of ["5-6", "7-8", "9-12"] as const) expect(jarsFor(t, 1)).toEqual([]);
    expect(jarsFor("7-8", 0)).toEqual([]);
  });

  it("5–6: 🐷 e 🎯 na S2; ❤️ na S9; nunca 🚀, nem no ciclo", () => {
    expect(emojis("5-6", 2)).toBe("🐷🎯");
    expect(emojis("5-6", 8)).toBe("🐷🎯");
    expect(emojis("5-6", 9)).toBe("🐷🎯❤️");
    expect(emojis("5-6", 12)).toBe("🐷🎯❤️");
    expect(emojis("5-6", null)).toBe("🐷🎯❤️");
    expect(JAR_START["5-6"]["🚀"]).toBeNull();
  });

  it("7–8 e 9–12: 🐷 🎯 ❤️ na S2; 🚀 só com a S10; todos no ciclo", () => {
    for (const t of ["7-8", "9-12"] as const) {
      expect(emojis(t, 2)).toBe("🐷🎯❤️");
      expect(emojis(t, 9)).toBe("🐷🎯❤️");
      expect(emojis(t, 10)).toBe("🐷🎯❤️🚀");
      expect(emojis(t, null)).toBe("🐷🎯❤️🚀");
    }
  });

  it("a ordem da regra das cartas segue os frascos ativos", () => {
    expect(ritualSteps(jarsFor("5-6", 2))[1]).toContain("pela ordem 🐷 🎯.");
    expect(ritualSteps(jarsFor("7-8", 10))[1]).toContain("pela ordem 🐷 🎯 ❤️ 🚀.");
    expect(ritualSteps([])[1]).toMatch(/Ainda não há frascos/);
    expect(PIGGY_BANKS.map((p) => p.emoji)).toEqual(["🐷", "🎯", "❤️", "🚀"]);
  });

  it("a sessão que conta é a última dada; no ciclo, todos os do escalão", () => {
    expect(jarsSession("trilho", [])).toBe(0);
    expect(jarsSession("trilho", [lesson({ track_session: 2 }), lesson({ track_session: 9 }), lesson({ track_session: 10, status: "por_dar" })])).toBe(9);
    expect(jarsSession("ciclo", [lesson({ track_session: 3 })])).toBeNull();
  });

  it("diz quando nasce um frasco (fora da S2)", () => {
    expect(jarIntro("5-6", 9)).toMatch(/Nasce o ❤️ Dar/);
    expect(jarIntro("7-8", 10)).toMatch(/Nasce o 🚀 Investir/);
    expect(jarIntro("5-6", 10)).toBeNull();
    expect(jarIntro("7-8", 2)).toBeNull();
    expect(jarIntro("7-8", null)).toBeNull();
  });

  it("a S2 dos 5–6 fala de dois frascos e sem 🚀", () => {
    const s2 = TRACK_SESSIONS.find((s) => s.number === 2)!;
    expect(s2.byTier["5-6"]).toMatch(/Dois frascos, 🐷 Gastar e 🎯 Poupar/);
    expect(s2.byTier["5-6"]).not.toMatch(/Inventar/);
  });
});

describe("prompt do gerador com os frascos ativos", () => {
  it("5–6 na S3: só 🐷 e 🎯, sem 🚀 e a dizer para não mencionar os outros", () => {
    const p = buildGenerationPrompt(ctxAt("5-6", 3));
    expect(p).toContain("Os mealheiros da criança nesta fase: 🐷 Gastar · 🎯 Poupar.");
    expect(p).toContain("Ainda não há ❤️ nem 🚀: não os menciones.");
    expect(p).not.toMatch(/O 🚀 é comprar/);
  });

  it("5–6 na S9: nasce o ❤️ Dar, na história e numa atividade", () => {
    const ctx = ctxAt("5-6", 9);
    const p = buildGenerationPrompt(ctx);
    expect(p).toContain("Novo nesta sessão: Nasce o ❤️ Dar");
    expect(adultGuideMarkdown(fake(7), ctx.plan)).toContain("Nasce o ❤️ Dar");
  });

  it("7–8 na S10: os quatro, com o 🚀 explicado (comprar os meios para criar valor)", () => {
    const p = buildGenerationPrompt(ctxAt("7-8", 10));
    expect(p).toContain("🐷 Gastar · 🎯 Poupar · ❤️ Dar · 🚀 Investir");
    expect(p).toContain("O 🚀 é comprar os meios para criar valor");
    expect(p).toContain("Novo nesta sessão: Nasce o 🚀 Investir");
  });

  it("S1: ainda sem mealheiros", () => {
    expect(buildGenerationPrompt(ctxAt("7-8", 1))).toContain("Ainda não há mealheiros");
  });

  it("a validação recusa o 🚀 antes do tempo e aceita-o depois", () => {
    const comRocket = (n: number) => fake(n, { slides: fake(n).slides.map((s, i) => (i === 1 ? { ...s, text: "Pôs uma moeda no 🚀 para comprar sementes." } : s)) });
    expect(validateGenerated(comRocket(7), ctxAt("5-6", 3).plan).join(" ")).toMatch(/mealheiro que ainda não existe/);
    expect(validateGenerated(comRocket(13), ctxAt("7-8", 9).plan).join(" ")).toMatch(/mealheiro que ainda não existe/);
    expect(validateGenerated(comRocket(13), ctxAt("7-8", 10).plan)).toEqual([]);
  });
});

describe("5–6 sem Desafio da Semana", () => {
  it("o pedido diz que não há, mesmo com o desafio pedido", () => {
    const p = buildGenerationPrompt(ctxAt("5-6", 3, true));
    expect(p).toContain("aos 5–6 anos não há. \"challenge\" vem SEMPRE vazio");
    expect(hasWeeklyChallenge("5-6")).toBe(false);
    expect(hasWeeklyChallenge("7-8")).toBe(true);
  });

  it("o que o modelo escrever no desafio é ignorado aos 5–6, e fica aos 7–8", () => {
    const g = fake(7, { challenge: "Durante a semana, juntar moedas." });
    const a = assembleLesson(g, ctxAt("5-6", 3, true), "2026-12-17");
    expect(a.challenge_md).toBe("");
    expect(a.content_md).not.toContain("Desafio da Semana");
    const b = assembleLesson(fake(13, { challenge: "Projeto da semana." }), ctxAt("7-8", 3, true), "2026-12-17");
    expect(b.challenge_md).toBe("Projeto da semana.");
  });
});

describe("prompt da apresentação (≤ 5000 caracteres, validado pela app)", () => {
  it("aos 5–6, mesmo com textos e visuais muito longos, cabe sem tirar slides", () => {
    const long = "O Dinis olha para os dois frascos e pensa muito bem antes de decidir onde pôr a moeda nova. ".repeat(8);
    const g = fake(7, { slides: Array.from({ length: 7 }, () => ({ text: long, highlight: "Cada moeda tem uma casa.", visual: long })) });
    const plan = ctxAt("5-6", 3).plan;
    const nb = buildNotebookPrompt(g, plan, "generico")!;
    expect(nb.length).toBeLessThanOrEqual(NOTEBOOK_PROMPT_LIMIT);
    expect(nb.text.match(/^\d+\. Texto:/gm)).toHaveLength(7);
    expect(nb.text).toContain("português de Portugal");
    // Protagonista fictício, escolhido pelo motor (nunca o nome real)
    expect(nb.text).toContain(`Protagonista: ${plan.protagonist}`);
  });
});
