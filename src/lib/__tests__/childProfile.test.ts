import { describe, expect, it } from "vitest";
import { CHILD_DELETION, childUpdate, deleteWarning, schoolYearOptions, type ChildForm } from "../childProfile";

const form: ChildForm = {
  name: " C1 ", birthDate: new Date(2019, 4, 2), schoolYear: "1º ano",
  school: "", curriculum: "Nacional", manuals: "Alfa", interests: ["Arte"], learningPreferences: "", learningPace: "Calmo",
};

// As tabelas que a cascata de children toca na produção (consulta de 5 dez 2026)
const CASCADE = ["activities", "child_content_progress", "child_manuals", "child_milestones", "curriculum_coverage",
  "fin_lessons", "fin_profiles", "fin_rituals", "fin_signals", "fin_skill_events", "fin_snapshots", "literacy_progress",
  "mission_completions", "projects", "reward_redemptions", "weekly_plan_items"];
const SET_NULL = ["calendar_events", "extracurricular_activities"];

describe("ficha da criança por espaço (I-45, revisão)", () => {
  it("no espaço Financinhas grava só nome, data e ano: nunca apaga os campos da NexSeed", () => {
    const u = childUpdate(form, "financinhas");
    expect(u).toEqual({ name: "C1", birth_date: "2019-05-02", school_year: "1º ano" });
    for (const k of ["school", "curriculum", "manuals", "interests", "learning_preferences", "learning_pace"]) expect(u).not.toHaveProperty(k);
  });
  it("no espaço NexSeed grava a ficha toda, como antes", () => {
    expect(childUpdate(form, "nexseed")).toMatchObject({ curriculum: "Nacional", manuals: "Alfa", school: null, learning_pace: "Calmo", interests: ["Arte"] });
  });
  it("P-04: o tempo de estudo grava-se no espaço NexSeed; vazio = sem escolha; antes da 060 não se envia", () => {
    expect(childUpdate({ ...form, dailyMinutes: "30" }, "nexseed")).toMatchObject({ daily_minutes: 30 });
    expect(childUpdate({ ...form, dailyMinutes: "" }, "nexseed")).toMatchObject({ daily_minutes: null });
    expect(childUpdate(form, "nexseed")).not.toHaveProperty("daily_minutes");
    expect(childUpdate({ ...form, dailyMinutes: "30" }, "financinhas")).not.toHaveProperty("daily_minutes");
  });
  it("anos escolares: os do CHECK e o valor antigo da criança", () => {
    expect(schoolYearOptions("2º ano")).not.toContain("Pré-escolar");
    expect(schoolYearOptions("Pré-escolar")[0]).toBe("Pré-escolar");
  });
  it("o aviso de eliminar cobre todas as tabelas da cascata", () => {
    const covered = [...Object.keys(CHILD_DELETION.nexseed), ...Object.keys(CHILD_DELETION.financinhas)].sort();
    expect(covered).toEqual([...CASCADE].sort());
    expect(Object.keys(CHILD_DELETION.kept).sort()).toEqual(SET_NULL);
  });
  it("o aviso começa pelo espaço em que está e diz as duas partes", () => {
    const fin = deleteWarning("financinhas");
    expect(fin[1]).toMatch(/^Da Financinhas: o perfil da Financinhas, /);
    expect(fin[2]).toMatch(/^Da NexSeed \(se a família a usou\): /);
    expect(fin.join(" ")).toContain("permanente");
    expect(deleteWarning("nexseed")[1]).toMatch(/^Da NexSeed: as atividades do Diário/);
    expect(fin[3]).toContain("eventos do calendário");
  });
});
