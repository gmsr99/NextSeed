import { describe, expect, it } from "vitest";
import { areaEvidence, composeProject, composeReport, curriculumRows, hasTodo, photoCandidates, schoolYearLong, type ReportInput } from "../compose";
import { EMPTY_SHEET } from "../types";

// Família fictícia (C1). Nunca dados reais.
const input: ReportInput = {
  child: { name: "C1", birth_date: "2019-03-10", school_year: "1º ano", interests: ["Leitura", "Natureza"] },
  activities: [
    { id: "a1", title: "Leitura em voz alta", description: "leu sozinho um livro de 20 páginas", discipline: "language", activity_date: "2026-10-02", photos: ["u1"] },
    { id: "a2", title: "Contagens até 100", description: "usou a reta numérica", discipline: "math", extra_disciplines: ["world"], activity_date: "2026-10-05", photos: [] },
    { id: "a3", title: "Visita à quinta", description: null, discipline: "world_visit", activity_date: "2026-11-12", photos: ["u2", "u3"] },
    { id: "a4", title: "Fora do período", description: "não deve entrar", discipline: "language", activity_date: "2027-02-01", photos: ["u4"] },
  ],
  milestones: [{ date: "2026-11-20", title: "Apresentou um livro ao clube de leitura", description: null, category: "projeto" }],
  contents: [
    { id: "c1", discipline: "portugues", domain: "Leitura", content: "Ler palavras e frases simples" },
    { id: "c2", discipline: "matematica", domain: "Números", content: "Contar até 100" },
    { id: "c3", discipline: "matematica", domain: "Geometria", content: "Reconhecer figuras" },
  ],
  progress: [
    { content_id: "c1", status: "dominado", taught_on: "2026-10-01", updated_at: "2026-10-01T10:00:00Z" },
    { content_id: "c2", status: "em_progresso", taught_on: null, updated_at: "2026-10-06T10:00:00Z" },
    { content_id: "c3", status: "a_aprender", taught_on: null, updated_at: "2026-10-06T10:00:00Z" },
  ],
  manuals: [{ discipline: "portugues", title: "Manual Fictício 1", entries: [{ title: "Vogais", done: true }, { title: "Consoantes", current: true }] }],
  extras: [{ name: "Natação", type: "desporto", location: null, day_of_week: 2 }],
  methodologies: ["Aprendizagem por projetos"],
  periodLabel: "1.º período",
  startDate: "2026-09-01",
  endDate: "2026-12-19",
};

describe("documentos para a escola (R-19)", () => {
  it("só usa aprendizagens dadas no período e com estado em progresso ou consolidado", () => {
    const ev = areaEvidence(input);
    expect(ev.portugues.aprendizagens).toEqual([{ text: "Ler palavras e frases simples", consolidated: true }]);
    expect(ev.matematica.aprendizagens).toEqual([{ text: "Contar até 100", consolidated: false }]);
    expect(ev.portugues.manuais[0]).toContain("já trabalhado: Vogais");
    expect(ev.portugues.manuais[0]).toContain("em curso: Consoantes");
  });

  it("o texto de cada área parte das notas do portefólio do período", () => {
    const d = composeReport(input, { ...EMPTY_SHEET, studentFullName: "C1 Apelido" });
    expect(d.areas.portugues).toContain("Leu sozinho um livro de 20 páginas.");
    expect(d.areas.portugues).not.toContain("não deve entrar");
    expect(d.areas.estudo_do_meio).toContain("usou a reta numérica".replace(/^u/, "U"));
    expect(d.areas.matematica).toContain("números");
    expect(d.texts.projetos).toContain("Apresentou um livro");
    expect(d.texts.projetos).toContain("Visita à quinta");
    expect(d.includePhotos).toBe(false);
    expect(hasTodo(d.areas.portugues)).toBe(true);
  });

  it("fotos: só do período, ligadas à área da atividade", () => {
    const ph = photoCandidates(input.activities, input.startDate, input.endDate);
    expect(ph.map((p) => p.id)).toEqual(["a1:0", "a3:0", "a3:1"]);
    expect(ph[0].area).toBe("portugues");
    expect(ph[1].area).toBe("projetos");
  });

  it("projeto educativo: cita o DL 70/2021, Cidadania e o currículo do ano", () => {
    const p = composeProject({ child: input.child, manuals: input.manuals, extras: input.extras, methodologies: [], anoLetivo: "2026/2027" }, EMPTY_SHEET);
    expect(p.texts.enquadramento).toContain("Decreto-Lei n.º 70/2021");
    expect(p.texts.cidadania).toContain("Literacia Financeira e Empreendedorismo");
    expect(p.curriculo.map((r) => r.disciplina)).toContain("Cidadania e Desenvolvimento");
    expect(p.curriculo.find((r) => r.disciplina === "Português")?.como).toContain("Manual Fictício 1");
  });

  it("registo de relatório: terceira pessoa, atividades expressivas em Expressões, legendas com data", () => {
    const d = composeReport(input, { ...EMPTY_SHEET, studentFullName: "C1 Apelido" });
    expect(d.areas.matematica).toContain("Em Matemática, C1 trabalhou");
    expect(Object.values(d.areas).join(" ")).not.toMatch(/Trabalhámos/);
    expect(d.areas.expressoes).toContain("Natação");
    expect(d.texts.socializacao).not.toContain("Natação");
    expect(photoCandidates(input.activities, input.startDate, input.endDate)[0].caption).toBe("Leitura em voz alta, 2 de outubro");
    const p = composeProject({ child: input.child, manuals: [], extras: input.extras, methodologies: [], anoLetivo: "2026/2027" }, EMPTY_SHEET);
    expect(p.texts.projetos).toContain("Natação");
    expect(p.texts.perfil).toContain("Competências a desenvolver");
  });

  it("Inglês é disciplina a partir do 3.º ano e sensibilização antes", () => {
    expect(curriculumRows("3º ano", []).some((r) => r.disciplina === "Inglês")).toBe(true);
    expect(curriculumRows("1º ano", []).some((r) => r.disciplina.startsWith("Inglês (sens"))).toBe(true);
    expect(schoolYearLong("1º ano")).toBe("1.º ano do 1.º Ciclo do Ensino Básico");
  });
});
