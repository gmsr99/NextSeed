import { describe, expect, it, vi } from "vitest";
vi.mock("../supabase", () => ({ supabase: {} }));
import { filterNear, forumNewsText, splitSnippet } from "../forum";
import { DISTRICT_REGION, FORUM_REGIONS, FORUM_SPACES } from "@/content/forum";
import { forumLine } from "../../../supabase/functions/send-sunday-reminder/lib";
import municipalities from "@/data/municipalities.pt.json";

const T = (id: string, region: string | null, municipality_code: string | null = null) => ({ id, region: region as never, municipality_code });

describe("Fórum fase B · Perto de nós", () => {
  const topics = [T("a", "centro", "1010"), T("b", "centro"), T("c", "norte", "1312"), T("d", null)];
  it("sem filtro: todas", () => {
    expect(filterNear(topics, { region: null, municipality: null })).toHaveLength(4);
  });
  it("por região", () => {
    expect(filterNear(topics, { region: "centro", municipality: null }).map((t) => t.id)).toEqual(["a", "b"]);
  });
  it("por concelho: as desse concelho e as da região que não dizem o concelho", () => {
    expect(filterNear(topics, { region: null, municipality: "1010", regionOfMunicipality: "centro" }).map((t) => t.id)).toEqual(["a", "b"]);
    expect(filterNear(topics, { region: null, municipality: "9999", regionOfMunicipality: null })).toEqual([]);
  });
  it("todos os distritos dos 308 concelhos têm região", () => {
    const ids = new Set(FORUM_REGIONS.map((r) => r.id));
    for (const m of municipalities as { district: string }[]) expect(ids.has(DISTRICT_REGION[m.district]), m.district).toBe(true);
  });
});

describe("Fórum fase B · pesquisa, Início e email", () => {
  it("excerto: as palavras encontradas vêm marcadas", () => {
    expect(splitSnippet("Fazemos «pausa» em «agosto».")).toEqual([
      { text: "Fazemos ", hit: false }, { text: "pausa", hit: true }, { text: " em ", hit: false }, { text: "agosto", hit: true }, { text: ".", hit: false },
    ]);
  });
  it("cartão do Início: singular e plural", () => {
    expect(forumNewsText(1)).toBe("1 conversa com respostas novas no Fórum");
    expect(forumNewsText(3)).toBe("3 conversas com respostas novas no Fórum");
  });
  it("linha do email de domingo: só com novidades, sem títulos nem nomes", () => {
    expect(forumLine(0, "https://nexseed.pt")).toBe("");
    expect(forumLine(-1, "https://nexseed.pt")).toBe("");
    expect(forumLine(2, "https://nexseed.pt")).toContain("2 conversas que seguem têm respostas novas");
    expect(forumLine(1, "https://nexseed.pt")).toContain('href="https://nexseed.pt/forum"');
  });
});

describe("Fórum · textos alinhados com a spec I-47", () => {
  it("os cinco espaços, a região de Lisboa e o Dia a dia", () => {
    expect(FORUM_SPACES.map((s) => s.label)).toEqual(["Apresentações", "Organizar o estudo", "Lei e escola", "Dia a dia", "Perto de nós"]);
    expect(FORUM_REGIONS.find((r) => r.id === "lisboa")?.label).toBe("Área Metropolitana de Lisboa");
    expect(FORUM_SPACES.find((s) => s.id === "dia-a-dia")?.hint).toContain("socialização");
  });
});
