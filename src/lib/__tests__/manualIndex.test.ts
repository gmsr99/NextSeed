import { describe, it, expect } from "vitest";
import { parseIndex, formatIndex, distributeManual, sliceLabel, hasUsablePages, countGroups, applyCurrentPage, applyCurrentTopic, applyDoneMarks, currentPageOf, currentTopicOf, remainingEntries, NEXT_LESSON_ENTRIES, isNextLesson, hasNextLesson, indexEntries, lessonsPerWeek, withNextLesson, splitStoredEntries, topicGroup } from "../manualIndex";
import { buildAnnualPlan, weekFocus, weeksFor, planWeekFor, planningMonday, isoDay, type AnnualContent } from "../annualPlan";

describe("parseIndex", () => {
  it("lê uma unidade por linha, com ou sem página", () => {
    expect(parseIndex(`
      Unidade 1 — Números até 100 ..... 6
      - Unidade 2: Adição e subtração, p. 24
      Unidade 3 – Figuras geométricas (pág. 40)
      Frações    58
      Revisões
    `)).toEqual([
      { title: "Unidade 1 — Números até 100", page: 6 },
      { title: "Unidade 2: Adição e subtração", page: 24 },
      { title: "Unidade 3 – Figuras geométricas", page: 40 },
      { title: "Frações", page: 58 },
      { title: "Revisões" },
    ]);
  });

  it("não confunde o número da unidade com a página", () => {
    expect(parseIndex("Unidade 3\nCapítulo 12\nNúmeros até 100")).toEqual([
      { title: "Unidade 3" }, { title: "Capítulo 12" }, { title: "Números até 100" },
    ]);
  });

  it("ignora linhas vazias e linhas só com números", () => {
    expect(parseIndex("\n  \n12\n...\nLeitura . 8")).toEqual([{ title: "Leitura", page: 8 }]);
  });

  it("formatIndex e parseIndex são inversos", () => {
    const e = [{ title: "Unidade 1 — Números", page: 6 }, { title: "Revisões" }];
    expect(parseIndex(formatIndex(e))).toEqual(e);
  });
});

describe("distributeManual", () => {
  const paged = [
    { title: "A", page: 10 }, // 10 páginas
    { title: "B", page: 20 }, // 40 páginas
    { title: "C", page: 60 }, // 10 páginas
    { title: "D", page: 70 }, // última: média (20)
  ];

  it("cobre o manual todo, por ordem, sem semanas vazias", () => {
    const weeks = distributeManual(paged, 8);
    expect(weeks.every((w) => w.length > 0)).toBe(true);
    const order = weeks.flat().map((s) => s.entryIndex);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(new Set(order)).toEqual(new Set([0, 1, 2, 3]));
  });

  it("dá mais semanas às unidades com mais páginas e reparte as páginas", () => {
    const weeks = distributeManual(paged, 8);
    const count = (i: number) => weeks.filter((w) => w.some((s) => s.entryIndex === i)).length;
    expect(count(1)).toBeGreaterThan(count(0));
    const b = weeks.flat().filter((s) => s.entryIndex === 1);
    expect(b[0].pageFrom).toBe(20);
    expect(b.at(-1)!.pageTo).toBe(59);
    expect(b.every((s, i) => i === 0 || s.pageFrom === b[i - 1].pageTo! + 1)).toBe(true);
    expect(b[0].parts).toBe(b.length);
  });

  it("sem páginas, reparte por igual", () => {
    const weeks = distributeManual([{ title: "A" }, { title: "B" }, { title: "C" }], 6);
    expect(weeks.map((w) => w.map((s) => s.title).join())).toEqual(["A", "A", "B", "B", "C", "C"]);
    expect(weeks[0][0].pageFrom).toBeUndefined();
  });

  it("com mais unidades do que semanas, junta várias por semana", () => {
    const entries = Array.from({ length: 10 }, (_, i) => ({ title: `U${i}` }));
    const weeks = distributeManual(entries, 4);
    expect(weeks.flat().length).toBe(10);
    expect(weeks.every((w) => w.length >= 2)).toBe(true);
  });

  it("páginas fora de ordem não contam como páginas", () => {
    expect(hasUsablePages([{ title: "A", page: 30 }, { title: "B", page: 10 }])).toBe(false);
  });

  it("sliceLabel mostra páginas e partes", () => {
    expect(sliceLabel({ entryIndex: 0, title: "Frações", pageFrom: 24, pageTo: 27, part: 1, parts: 2 }))
      .toBe("Frações (pp. 24–27) · parte 1 de 2");
    expect(sliceLabel({ entryIndex: 0, title: "Frações" })).toBe("Frações");
  });
});

describe("rumo do ano com manual", () => {
  const contents: AnnualContent[] = [
    { id: "m1", discipline: "matematica", period: "1", domain: "Números", content: "x", sort_order: 0 },
    { id: "p1", discipline: "portugues", period: "1", domain: "Leitura", content: "y", sort_order: 0 },
  ];
  const manual = { discipline: "matematica", title: "Manual de Matemática", entries: [{ title: "U1", page: 6 }, { title: "U2", page: 40 }, { title: "U3", page: 80 }] };
  const plan = buildAnnualPlan(contents, 2026, [manual]);

  it("a disciplina com manual segue o manual o ano inteiro; as outras seguem o currículo", () => {
    const math = plan.weeks.flatMap((w) => w.byDiscipline.matematica ?? []);
    expect(math.every((c) => c.fromManual)).toBe(true);
    expect(math.some((c) => c.id === "m1")).toBe(false);
    const teaching = plan.weeks.filter((w) => !w.isReview);
    expect(teaching.every((w) => (w.byDiscipline.matematica ?? []).length > 0)).toBe(true);
    expect(plan.weeks.filter((w) => w.isReview).every((w) => !w.byDiscipline.matematica)).toBe(true);
    expect(plan.weeks.flatMap((w) => w.byDiscipline.portugues ?? []).map((c) => c.id)).toEqual(["p1"]);
  });

  it("o foco da semana traz a unidade e as páginas", () => {
    const f = weekFocus(plan, new Date(2026, 8, 14))!;
    expect(f.matematica[0].content).toMatch(/^U1 \(pp\. 6–\d+\) · parte 1 de \d+$/);
  });

  it("funciona sem currículo carregado (5.º ano, pré-escolar)", () => {
    const only = buildAnnualPlan([], 2026, [manual]);
    expect(weekFocus(only, new Date(2026, 10, 9))!.matematica.length).toBe(1);
  });

  it("começado a meio do ano, reparte-se só pelas semanas que faltam", () => {
    const late = buildAnnualPlan(contents, 2026, [{ ...manual, start_date: "2026-11-11" }]);
    const weeks = late.weeks.filter((w) => w.byDiscipline.matematica);
    expect(weeks[0].number).toBe(9); // semana de 9 a 13 de novembro
    expect(weeks[0].byDiscipline.matematica[0].content).toMatch(/^U1 \(pp\. 6–/);
    // antes disso, a disciplina não tem nada marcado (o currículo já não se aplica)
    expect(late.weeks.slice(0, 8).every((w) => !w.byDiscipline.matematica)).toBe(true);
    expect(late.weeks.at(-2)!.byDiscipline.matematica.at(-1)!.content).toMatch(/^U3/);
  });
});

describe("countGroups (V-05)", () => {
  it("conta as unidades quando as linhas são temas dentro de unidades", () => {
    const e = parseIndex("Unidade 1 — Números até 100 ... 6\nUnidade 1 — Contar de 2 em 2 ... 10\nunidade  2 — Adição ... 24\nCapítulo 3: Medir ... 40");
    expect(e).toHaveLength(4);
    expect(countGroups(e)).toBe(3);
  });
  it("0 quando as linhas não indicam a unidade", () => {
    expect(countGroups(parseIndex("Frações ... 4\nMedidas ... 9"))).toBe(0);
  });
});

describe("página onde vão", () => {
  const idx = parseIndex("Números ... 6\nContar ... 12\nAdição ... 24\nSubtração ... 40\nFiguras ... 52");
  it("marca feitos os temas antes e retoma o tema começado", () => {
    const e = applyCurrentPage(idx, 30);
    expect(e.map((x) => !!x.done)).toEqual([true, true, false, false, false]);
    expect(e[2].from).toBe(31);
    expect(currentPageOf(e)).toBe(30);
    const left = remainingEntries(e);
    expect(left.map((x) => x.index)).toEqual([2, 3, 4]);
    expect(left[0].entry.page).toBe(31);
  });
  it("página no fim de um tema: o seguinte começa inteiro", () => {
    const e = applyCurrentPage(idx, 23);
    expect(e.filter((x) => x.done)).toHaveLength(2);
    expect(e[2].from).toBeUndefined();
    expect(currentPageOf(e)).toBe(23);
    expect(currentPageOf(applyCurrentPage(idx, 39))).toBe(39);
  });
  it("sem página limpa as marcas", () => {
    expect(applyCurrentPage(applyCurrentPage(idx, 30), null)).toEqual(idx);
    expect(currentPageOf(idx)).toBeNull();
  });
});

describe("onde vão no manual (nota de 22 nov)", () => {
  const idx = parseIndex([
    "Unidade 1 — A ... 6", "Unidade 1 — B ... 12", "Unidade 2 — C ... 17", "Unidade 2 — D ... 21",
    "Unidade 3 — E ... 27", "Unidade 3 — F ... 33", "Unidade 4 — G ... 40", "Unidade 5 — H ... 60",
  ].join("\n"));
  const weeks = weeksFor(new Date("2026-11-23T12:00:00"));
  const portugues = (entries: ReturnType<typeof parseIndex>, start: string, day: string) => {
    const plan = buildAnnualPlan([], weeks, [{ discipline: "portugues", title: "Manual", entries, start_date: start }]);
    return (planWeekFor(plan, new Date(`${day}T12:00:00`))?.byDiscipline.portugues ?? []).map((c) => c.content).join(" | ");
  };

  it("ao fim de semana, a semana a preparar é a seguinte", () => {
    expect(isoDay(planningMonday(new Date("2026-11-22T12:00:00")))).toBe("2026-11-23"); // domingo
    expect(isoDay(planningMonday(new Date("2026-11-21T12:00:00")))).toBe("2026-11-23"); // sábado
    expect(isoDay(planningMonday(new Date("2026-11-18T12:00:00")))).toBe("2026-11-16"); // quarta
  });

  it("com a página guardada ao domingo, a página seguinte cai na semana que começa", () => {
    const entries = applyCurrentPage(idx, 20);
    expect(portugues(entries, "2026-11-22", "2026-11-23")).toContain("pp. 21");
    expect(portugues(entries, "2026-11-22", "2026-11-16")).toBe("");
  });

  it("sem páginas, o tema escolhido é o primeiro da semana e os anteriores ficam feitos", () => {
    const plain = parseIndex("Sílabas\nDitongos\nLeitura em voz alta\nRimas\nFrases");
    const entries = applyCurrentTopic(plain, 2);
    expect(entries.slice(0, 2).every((e) => e.done)).toBe(true);
    expect(currentTopicOf(entries)).toBe(2);
    expect(portugues(entries, "2026-11-23", "2026-11-23")).toContain("Leitura em voz alta");
  });
});

describe("modo lição seguinte (F-01, 22 nov)", () => {
  const weeks = weeksFor(new Date("2026-11-23T12:00:00"));
  it("todas as semanas de aulas a partir do arranque dizem «Lição seguinte»", () => {
    const plan = buildAnnualPlan([], weeks, [{ discipline: "matematica", title: "Lições", entries: NEXT_LESSON_ENTRIES, start_date: "2026-11-22" }]);
    const now = planWeekFor(plan, new Date("2026-11-23T12:00:00"))!;
    expect(now.byDiscipline.matematica.map((c) => c.content)).toEqual(["Lição seguinte"]);
    expect(now.byDiscipline.matematica[0].fromManual).toBe(true);
    expect(planWeekFor(plan, new Date("2026-11-16T12:00:00"))?.byDiscipline.matematica ?? []).toEqual([]);
    expect(isNextLesson(NEXT_LESSON_ENTRIES)).toBe(true);
    expect(isNextLesson(parseIndex("A ... 3"))).toBe(false);
  });
  it("com dois livros na disciplina, cada um leva o nome", () => {
    const plan = buildAnnualPlan([], weeks, [
      { discipline: "portugues", title: "Caderno", entries: NEXT_LESSON_ENTRIES, start_date: "2026-11-23" },
      { discipline: "portugues", title: "Manual", entries: parseIndex("A ... 3\nB ... 9"), start_date: "2026-11-23" },
    ]);
    const now = planWeekFor(plan, new Date("2026-11-23T12:00:00"))!;
    expect(now.byDiscipline.portugues.map((c) => c.content)[0]).toBe("Caderno: lição seguinte");
  });
});

describe("lição seguinte com índice: ritmo estimado (Elton, 23 nov)", () => {
  const weeks = weeksFor(new Date("2026-11-23T12:00:00"));
  const lessons = Array.from({ length: 50 }, (_, i) => ({ title: `Lição ${i + 1}` }));
  it("as lições que faltam repartem-se pelas semanas que faltam, a contar da semana atual", () => {
    const entries = withNextLesson(lessons.map((e, i) => (i < 10 ? { ...e, done: true } : e)));
    expect(hasNextLesson(entries)).toBe(true);
    expect(isNextLesson(entries)).toBe(false);
    expect(indexEntries(entries)).toHaveLength(50);
    const now = new Date("2026-11-23T12:00:00");
    const plan = buildAnnualPlan([], weeks, [{ discipline: "matematica", title: "Mat", entries, start_date: "2026-09-14" }], now);
    const thisWeek = planWeekFor(plan, now)!.byDiscipline.matematica;
    expect(thisWeek[0].content).toBe("Lição seguinte · Lição 11");
    expect(thisWeek[0].id).toBe("manual:matematica:0:10:1"); // a linha do índice, para o fecho e o ritmo
    expect(thisWeek.length).toBeGreaterThanOrEqual(1);
    // as semanas passadas não ficam com lições por dar
    expect(planWeekFor(plan, new Date("2026-11-16T12:00:00"))?.byDiscipline.matematica ?? []).toEqual([]);
  });
  it("ao confirmar mais lições, a semana seguinte começa na seguinte", () => {
    const now = new Date("2026-11-30T12:00:00");
    const entries = withNextLesson(lessons.map((e, i) => (i < 14 ? { ...e, done: true } : e)));
    const plan = buildAnnualPlan([], weeks, [{ discipline: "matematica", title: "Mat", entries, start_date: "2026-09-14" }], now);
    expect(planWeekFor(plan, now)!.byDiscipline.matematica[0].content).toBe("Lição seguinte · Lição 15");
  });
  it("com menos lições do que semanas, cada semana tem lições inteiras (sem «parte 1 de 2» que nunca fecha)", () => {
    // Nota do Elton (29 nov): a mesma matéria voltava semana após semana
    const now = new Date("2026-11-30T12:00:00");
    const few = withNextLesson(Array.from({ length: 8 }, (_, i) => ({ title: `Lição ${i + 1}` })));
    const plan = buildAnnualPlan([], weeks, [{ discipline: "portugues", title: "Port", entries: few, start_date: "2026-09-14" }], now);
    const slices = plan.weeks.flatMap((w) => w.byDiscipline.portugues ?? []);
    expect(slices.every((c) => !/parte \d+ de \d+/.test(c.content))).toBe(true);
    expect(slices).toHaveLength(8);
    expect(planWeekFor(plan, now)!.byDiscipline.portugues[0].content).toBe("Lição seguinte · Lição 1");
  });
  it("ritmo por semana", () => {
    expect(lessonsPerWeek(40, 25)).toBe(2);
    expect(lessonsPerWeek(3, 25)).toBe(1);
    expect(lessonsPerWeek(0, 25)).toBe(0);
  });
});

describe("fecho da semana com páginas (nota do Elton, 29 nov)", () => {
  it("cada fatia com páginas leva a última página, para o rumo retomar a seguir", () => {
    const weeks = weeksFor(new Date("2026-11-23T12:00:00"));
    const plan = buildAnnualPlan([], weeks, [{ discipline: "portugues", title: "Port", entries: parseIndex("Unidade 1 ... 5\nUnidade 2 ... 90"), start_date: "2026-11-23" }]);
    const first = plan.weeks.flatMap((w) => w.byDiscipline.portugues ?? [])[0];
    expect(first.pageTo).toBeGreaterThanOrEqual(5);
    // retomar a seguir à página dada: o que falta começa aí
    const resumed = parseIndex("Unidade 1 ... 5\nUnidade 2 ... 90").map((e, i) => (i === 0 ? { ...e, from: first.pageTo! + 1 } : e));
    expect(remainingEntries(resumed)[0].entry.page).toBe(first.pageTo! + 1);
  });
});

describe("unidade inteira numa linha (nota de 30 nov)", () => {
  const u0 = "Unidade 0: Ditongos (p. 6) · al, el, il (p. 7) · Sons da letra r (p. 8) · Sons da letra x · p. 17";
  const u1 = "Unidade 1: Texto de abertura (p. 20) · Ordem alfabética (p. 21) · Testa os teus conhecimentos! · p. 46";

  it("parte cada tema numa linha, com a unidade à frente e a sua página", () => {
    const e = parseIndex(`${u0}\n${u1}`);
    expect(e).toHaveLength(7);
    expect(e[0]).toEqual({ title: "Unidade 0: Ditongos", page: 6 });
    expect(e[1]).toEqual({ title: "Unidade 0 — al, el, il", page: 7 });
    expect(e[3]).toEqual({ title: "Unidade 0 — Sons da letra x", page: 17 });
    expect(e[6]).toEqual({ title: "Unidade 1 — Testa os teus conhecimentos!", page: 46 });
    expect(countGroups(e)).toBe(2);
    expect(hasUsablePages(e)).toBe(true);
  });

  it("não parte títulos com '·' que não são temas com página", () => {
    expect(parseIndex("Frações · Decimais · Percentagens")).toHaveLength(1);
    expect(parseIndex("Cap. 1 · Leitura, p. 3")).toEqual([{ title: "Cap. 1 · Leitura", page: 3 }]);
  });

  it("manuais já guardados partem-se ao ler, mantendo o que estava feito", () => {
    const stored = [
      { title: u0.replace(" · p. 17", ""), page: 17, done: true },
      { title: u1.replace(" · p. 46", ""), page: 46, from: 22 },
    ];
    const s = splitStoredEntries(stored);
    expect(s).toHaveLength(7);
    expect(s.slice(0, 4).every((x) => x.done)).toBe(true);
    expect(s[4].done).toBe(true); // p. 20, a seguinte começa na 21
    expect(s[5]).toEqual({ title: "Unidade 1 — Ordem alfabética", page: 21, from: 22 });
    expect(s[6].done).toBeUndefined();
    const plain = [{ title: "Números", page: 3 }];
    expect(splitStoredEntries(plain)).toBe(plain);
  });

  it("topicGroup separa a unidade do tema", () => {
    expect(topicGroup("Unidade 1 — Ordem alfabética")).toEqual({ group: "Unidade 1", rest: "Ordem alfabética" });
    expect(topicGroup("Unidade 0: Ditongos")).toEqual({ group: "Unidade 0", rest: "Ditongos" });
    expect(topicGroup("Frações")).toEqual({ group: null, rest: "Frações" });
  });
});

describe("tema onde vão fica escolhido (T-24)", () => {
  const plain = parseIndex("Sílabas\nDitongos\nLeitura em voz alta\nRimas\nFrases");
  const weeks = weeksFor(new Date("2026-11-23T12:00:00"));
  const remaining = (entries: ReturnType<typeof parseIndex>) => remainingEntries(entries).map((r) => r.entry.title);

  it("o 1.º tema fica guardado e nada fica feito", () => {
    const entries = applyCurrentTopic(plain, 0);
    expect(entries.some((e) => e.done)).toBe(false);
    expect(currentTopicOf(entries)).toBe(0);
    expect(remaining(entries)).toEqual(plain.map((e) => e.title));
  });

  it("um tema do meio: os anteriores feitos e o escolhido guardado", () => {
    const entries = applyCurrentTopic(plain, 2);
    expect(entries.slice(0, 2).every((e) => e.done)).toBe(true);
    expect(entries[2].current).toBe(true);
    expect(currentTopicOf(entries)).toBe(2);
  });

  it("voltar a «Ainda não começámos» limpa a escolha", () => {
    const entries = applyCurrentTopic(applyCurrentTopic(plain, 2), null);
    expect(entries.some((e) => e.done || e.current)).toBe(false);
    expect(currentTopicOf(entries)).toBeNull();
  });

  it("«Já demos» sem marcar o tema escolhido mantém-no; marcá-lo passa ao seguinte por fazer", () => {
    const chosen = applyCurrentTopic(plain, 0);
    const salteado = applyDoneMarks(chosen, new Set([2]));
    expect(currentTopicOf(salteado)).toBe(0);
    expect(salteado[2].done).toBe(true);
    const deu = applyDoneMarks(salteado, new Set([0, 2]));
    expect(deu.some((e) => e.current)).toBe(false);
    expect(currentTopicOf(deu)).toBe(1);
  });

  it("«Lição seguinte» com índice guarda a escolha antes da linha marcadora", () => {
    const entries = withNextLesson(applyCurrentTopic(plain, 0));
    expect(currentTopicOf(indexEntries(entries))).toBe(0);
    expect(entries[entries.length - 1].next).toBe(true);
  });

  it("o rumo do ano ignora a marca e continua no tema escolhido", () => {
    const entries = applyCurrentTopic(plain, 0);
    const plan = buildAnnualPlan([], weeks, [{ discipline: "portugues", title: "Manual", entries, start_date: "2026-11-23" }]);
    const now = (planWeekFor(plan, new Date("2026-11-23T12:00:00"))?.byDiscipline.portugues ?? []).map((c) => c.content).join(" | ");
    expect(now).toContain("Sílabas");
    expect(distributeManual(entries, 5).flat().map((s) => s.title)).toEqual(plain.map((e) => e.title));
  });

  it("um índice guardado numa só linha com vários temas mantém a escolha ao ser partido", () => {
    const stored = [{ title: "Unidade 0: Ditongos (p. 6) · al, el, il (p. 7)", current: true }, { title: "Rimas" }];
    expect(currentTopicOf(splitStoredEntries(stored))).toBe(0);
  });
});
