import { describe, it, expect } from "vitest";
import { buildAnnualPlan, weekFocus, weeksFor, type AnnualContent } from "../annualPlan";
import { NEXT_LESSON_ENTRIES, parseIndex, withNextLesson } from "../manualIndex";
import { MANUAL_WEEK_KEY, joinWeeklyContent, manualWeekLines, pdfManualLine, splitWeeklyContent } from "../manualWeek";

// P-47: a linha "📖 manual: tema (pp. …)" é feita pela app a partir do rumo do ano
const day = new Date("2027-01-11T12:00:00");
const weeks = weeksFor(day);
const lines = (manuals: Parameters<typeof buildAnnualPlan>[2]) =>
  manualWeekLines(weekFocus(buildAnnualPlan([], weeks, manuals, day), day));
const paged = parseIndex(Array.from({ length: 30 }, (_, i) => `Tema ${i + 1} ... ${6 + i * 5}`).join("\n"));
const plain = parseIndex(Array.from({ length: 20 }, (_, i) => `Lição ${i + 1}`).join("\n"));

describe("manualWeekLines (P-47)", () => {
  it("pelo índice com páginas: o nome do manual, o tema e as páginas desta semana", () => {
    const out = lines([{ discipline: "matematica", title: "Matemática 2", entries: paged, start_date: "2027-01-04" }]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatch(/^📖 Matemática 2: Tema \d+ \(pp\. \d+–\d+\)/);
  });

  it("lição seguinte sem índice: «lição seguinte»", () => {
    expect(lines([{ discipline: "portugues", title: "Português 2", entries: NEXT_LESSON_ENTRIES, start_date: "2027-01-04" }]))
      .toEqual(["📖 Português 2: lição seguinte"]);
  });

  it("lição seguinte com índice: as lições previstas", () => {
    const out = lines([{ discipline: "estudo_do_meio", title: "Meio", entries: withNextLesson(plain), start_date: "2027-01-11" }]);
    expect(out).toEqual(["📖 Meio: lição seguinte (previstas: Lição 1)"]);
  });

  it("uma linha por manual, pela ordem das disciplinas, também com dois manuais na mesma", () => {
    const out = lines([
      { discipline: "estudo_do_meio", title: "Meio", entries: NEXT_LESSON_ENTRIES, start_date: "2027-01-04" },
      { discipline: "matematica", title: "Caderno", entries: NEXT_LESSON_ENTRIES, start_date: "2027-01-04" },
      { discipline: "matematica", title: "Matemática 2", entries: paged, start_date: "2027-01-04" },
      { discipline: "portugues", title: "Português 2", entries: NEXT_LESSON_ENTRIES, start_date: "2027-01-04" },
    ]);
    expect(out.map((l) => l.split(":")[0])).toEqual(["📖 Português 2", "📖 Caderno", "📖 Matemática 2", "📖 Meio"]);
    expect(out[2]).not.toContain("Matemática 2: Matemática 2");
  });

  it("sem manuais, semana de balanço ou sem foco: nenhuma linha", () => {
    const curriculum: AnnualContent = { id: "c1", discipline: "portugues", period: "2", domain: "Leitura", content: "Ler", sort_order: 1 };
    expect(manualWeekLines({ portugues: [curriculum] })).toEqual([]);
    expect(manualWeekLines(null)).toEqual([]);
    const review = weeks.find((w) => w.isReview)!.monday;
    const plan = buildAnnualPlan([], weeks, [{ discipline: "matematica", title: "M", entries: paged, start_date: null }], review);
    expect(manualWeekLines(weekFocus(plan, review))).toEqual([]);
  });

  it("só títulos e páginas: nada do conteúdo do manual além do índice (INS-05)", () => {
    const out = lines([{ discipline: "matematica", title: "Matemática 2", entries: paged, start_date: "2027-01-04" }]);
    expect(out[0].replace(/^📖 Matemática 2: /, "")).toMatch(/^(Tema \d+ \(pp?\. [\d–]+\)( · parte \d de \d)?( · )?)+$/);
  });
});

describe("guardar com o plano, sem migração (P-47)", () => {
  it("as linhas ficam numa chave à parte do que a família escreve, e voltam iguais", () => {
    const content = { c1: { portugues: "Ditongos" } };
    const saved = joinWeeklyContent(content, { c1: ["📖 M: Tema 1 (pp. 6–10)", "📖 P: lição seguinte"] });
    expect(saved).toEqual({ c1: { portugues: "Ditongos" }, [MANUAL_WEEK_KEY]: { c1: "📖 M: Tema 1 (pp. 6–10)\n📖 P: lição seguinte" } });
    const back = splitWeeklyContent(saved);
    expect(back.content).toEqual(content);
    expect(back.manuals).toEqual({ c1: ["📖 M: Tema 1 (pp. 6–10)", "📖 P: lição seguinte"] });
  });

  it("planos guardados antes desta mudança abrem sem erro, sem linhas", () => {
    expect(splitWeeklyContent(null)).toEqual({ content: {}, manuals: {} });
    expect(splitWeeklyContent({ c1: { portugues: "x" } })).toEqual({ content: { c1: { portugues: "x" } }, manuals: {} });
    expect(splitWeeklyContent([] as unknown as Record<string, unknown>)).toEqual({ content: {}, manuals: {} });
  });

  it("sem nada escrito e sem manuais guarda null, como antes", () => {
    expect(joinWeeklyContent({ c1: { portugues: "  " } }, {})).toBeNull();
    expect(joinWeeklyContent({}, { c1: [] })).toBeNull();
  });

  it("no PDF a linha vai sem o emoji", () => {
    expect(pdfManualLine("📖 Matemática 2: Tema 1 (pp. 6–10)")).toBe("Matemática 2: Tema 1 (pp. 6–10)");
  });
});
