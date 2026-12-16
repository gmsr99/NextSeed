import { describe, expect, it } from "vitest";
import {
  ALIASES, CUT_REDIRECTS, MAIN_NAV, NAV_V2_FAMILIAS, PROFILE_MENU, TEAM_MENU, activeMain, aliasTarget, navV2Enabled, sectionFor,
} from "../navV2";

describe("I-55 · flag nav_v2", () => {
  it("hoje: só a equipa; as famílias não veem nada de novo", () => {
    expect(NAV_V2_FAMILIAS).toBe(false);
    expect(navV2Enabled(false, null)).toBe(false);
    expect(navV2Enabled(true, null)).toBe(true);
    expect(navV2Enabled(true, "v1")).toBe(false); // a equipa pode voltar à antiga para comparar
    expect(navV2Enabled(false, "v2")).toBe(false); // uma família não a liga por localStorage
  });
});

describe("I-55 · estrutura", () => {
  it("cinco entradas, pela ordem das tarefas", () => {
    expect(MAIN_NAV.map((e) => e.label)).toEqual(["Hoje", "Semana", "Ano", "Registo", "Comunidade"]);
  });
  it("cada página fica na entrada certa", () => {
    expect(activeMain("/")).toBe("hoje");
    expect(activeMain("/weekly-planner")).toBe("semana");
    expect(activeMain("/projects")).toBe("semana");
    expect(activeMain("/world-missions")).toBe("semana");
    expect(activeMain("/roteiro-anual/calendario")).toBe("ano");
    expect(activeMain("/portfolio")).toBe("registo");
    expect(activeMain("/reports")).toBe("registo");
    expect(activeMain("/forum/conversa/x")).toBe("comunidade");
    expect(activeMain("/calendar")).toBe("comunidade");
    expect(activeMain("/settings")).toBeNull();
  });
  it("separadores: Registo, Ideias para a semana e Comunidade (Fórum só quando se pode usar)", () => {
    expect(sectionFor("/portfolio", { forumOn: false })?.tabs.map((t) => t.label)).toEqual(["Diário", "Portefólio", "Relatórios", "Documentos para a escola"]);
    expect(sectionFor("/creative-engine", { forumOn: false })?.back?.url).toBe("/weekly-planner");
    expect(sectionFor("/calendar", { forumOn: false })).toBeNull();
    expect(sectionFor("/calendar", { forumOn: true })?.tabs.map((t) => t.label)).toEqual(["Fórum", "Agenda"]);
    expect(sectionFor("/forum/moderacao", { forumOn: true })).toBeNull();
    expect(sectionFor("/", { forumOn: true })).toBeNull();
  });
  it("atalhos curtos levam aos endereços de sempre", () => {
    expect(ALIASES.map((a) => aliasTarget(a, { forumOn: false }))).toEqual([
      "/", "/weekly-planner", "/projects", "/roteiro-anual", "/activities", "/portfolio", "/reports", "/calendar",
    ]);
    expect(aliasTarget("/comunidade", { forumOn: true })).toBe("/forum");
  });
  it("o que sai do caminho continua a abrir (redirecionamento, nada apagado)", () => {
    expect(CUT_REDIRECTS["/digital-literacy"]).toBe("/projects");
  });
  it("menu do perfil com a configuração; equipa à parte", () => {
    expect(PROFILE_MENU.map((l) => l.label)).toEqual(["Crianças", "Metodologias", "Extracurriculares", "Definições", "Ajuda"]);
    expect(TEAM_MENU.every((l) => l.url.startsWith("/admin") || l.url.startsWith("/equipa") || l.url.startsWith("/agenda/triagem") || l.url.startsWith("/forum/moderacao"))).toBe(true);
  });
});
