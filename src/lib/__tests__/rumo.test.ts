import { describe, expect, it } from "vitest";
import { lastRumoView, legacyAreasTarget, rememberRumoView, rhythmLine, rumoPath, toRumoOrigin } from "../rumo";
import { routeSpace } from "../spaces";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("Rumo do ano unificado (P-46)", () => {
  it("caminhos das vistas mantêm os parâmetros", () => {
    expect(rumoPath("areas", "?crianca=c1")).toBe("/roteiro-anual/areas?crianca=c1");
    expect(rumoPath("calendario", "crianca=c1")).toBe("/roteiro-anual/calendario?crianca=c1");
    expect(rumoPath("calendario")).toBe("/roteiro-anual/calendario");
  });
  it("última vista: Calendário por omissão; lembra a usada; aguenta armazenamento avariado", () => {
    const s = mem();
    expect(lastRumoView(s)).toBe("calendario");
    rememberRumoView("areas", s);
    expect(lastRumoView(s)).toBe("areas");
    s.setItem("nexseed:rumo-vista", "lixo");
    expect(lastRumoView(s)).toBe("calendario");
    const broken = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } };
    expect(lastRumoView(broken)).toBe("calendario");
    expect(() => rememberRumoView("areas", broken)).not.toThrow();
    expect(lastRumoView(null)).toBe("calendario");
  });
  it("rota antiga das Áreas → vista Áreas, com parâmetros e âncora", () => {
    expect(legacyAreasTarget("", "")).toBe("/roteiro-anual/areas?origem=redirect");
    expect(legacyAreasTarget("?child=c2&discipline=MAT", "#d3"))
      .toBe("/roteiro-anual/areas?crianca=c2&disciplina=MAT&origem=redirect#d3");
    expect(legacyAreasTarget("?crianca=c1&origem=email", "")).toBe("/roteiro-anual/areas?crianca=c1&origem=email");
  });
  it("origem desconhecida conta como link", () => {
    expect(toRumoOrigin("menu")).toBe("menu");
    expect(toRumoOrigin("x")).toBe("link");
    expect(toRumoOrigin(null)).toBe("link");
  });
  it("as vistas são do espaço NexSeed (I-45)", () => {
    expect(routeSpace("/roteiro-anual/areas")).toBe("nexseed");
    expect(routeSpace("/learning-areas")).toBe("nexseed");
  });
});

const clock = (elapsed: number, left: number) => ({ elapsed, left, current: elapsed + 1, totalWeeks: 36 });
const steps = (total: number, given: number, plannedByNow: number) => ({ total, given, consolidating: 0, plannedByNow, recent: null });

describe("faixa Ritmo do ano (P-46)", () => {
  it("bom ritmo: uma linha, com cor", () => {
    const r = rhythmLine(steps(100, 40, 40), clock(12, 24));
    expect(r).toEqual({ state: "bom", colored: true, text: "Bom ritmo · faltam cerca de 3 temas por semana até 30 de junho" });
  });
  it("menos de 4 semanas: a ganhar ritmo, sem cor", () => {
    const r = rhythmLine(steps(100, 2, 6), clock(2, 34));
    expect(r.colored).toBe(false);
    expect(r.text).toBe("A ganhar ritmo · o ritmo ganha forma ao fim de 4 semanas");
  });
  it("sem metas no rumo até hoje: sem cor de atraso", () => {
    const r = rhythmLine(steps(100, 1, 0), clock(10, 26));
    expect(r.colored).toBe(false);
    expect(r.state).toBe("a_ganhar");
  });
  it("nada marcado: convida a marcar, sem cor", () => {
    expect(rhythmLine(steps(100, 0, 30), clock(10, 26))).toEqual({ state: "sem_marcas", colored: false, text: "Por começar · marquem o que já deram para ver o ritmo" });
  });
  it("nunca usa palavras de culpa", () => {
    const all = [rhythmLine(steps(100, 5, 60), clock(20, 10)), rhythmLine(steps(10, 10, 10), clock(20, 10)), rhythmLine(steps(100, 50, 60), clock(30, 0))];
    for (const r of all) expect(r.text).not.toMatch(/atrasad|em falta|deve/i);
  });
});

import { redirectFor, resolveSpaces } from "../spaces";
import { getTour } from "../tours";
import { rumoPath as path } from "../rumo";

describe("Rumo do ano no resto da app (P-46 fase 3)", () => {
  it("quem usa só a Financinhas não chega ao Rumo do ano (nem pelas rotas antigas)", () => {
    const fin = resolveSpaces({ familyFinancinhas: true, chosen: ["financinhas"] });
    for (const p of ["/roteiro-anual", "/roteiro-anual/calendario", "/roteiro-anual/areas", "/learning-areas"]) {
      expect(redirectFor(p, fin)?.to).toBe("/financinhas");
    }
  });
  it("a visita do Rumo do ano arranca no Calendário e mostra a faixa, as vistas e o painel", () => {
    const t = getTour("rumo")!;
    expect(t.route).toBe(path("calendario"));
    expect(t.steps.map((s) => s.target).filter(Boolean)).toEqual(["rumo-ritmo", "rumo-vistas", "rumo-conteudos"]);
    for (const s of t.steps) expect(`${s.title} ${s.body}`).not.toMatch(/atrasad|em falta|deve/i);
  });
});

import { coverageSummary, lastRumoChild, rememberRumoChild, selectRumoChild } from "../rumo";

describe("P-46 fase 4: criança nas Áreas e resumo da cobertura", () => {
  const base = { childIds: ["c1", "c2", "c3"], withPlanIds: ["c2", "c3"], lastChild: null as string | null };
  it("A família no Calendário (com mais de uma criança com rumo)", () => {
    expect(selectRumoChild({ ...base, chosen: "__familia__", view: "calendario" })).toBe("__familia__");
  });
  it("A família → Áreas abre a última criança individual escolhida; sem ela, a primeira com rumo", () => {
    expect(selectRumoChild({ ...base, chosen: "__familia__", view: "areas", lastChild: "c3" })).toBe("c3");
    expect(selectRumoChild({ ...base, chosen: "__familia__", view: "areas" })).toBe("c2");
    // uma criança lembrada que já não existe não conta
    expect(selectRumoChild({ ...base, chosen: "__familia__", view: "areas", lastChild: "x" })).toBe("c2");
  });
  it("criança escolhida mantém-se; desconhecida → a primeira com rumo", () => {
    expect(selectRumoChild({ ...base, chosen: "c1", view: "areas" })).toBe("c1");
    expect(selectRumoChild({ ...base, chosen: "zz", view: "calendario" })).toBe("c2");
  });
  it("lembra só crianças individuais e tolera armazenamento sem acesso", () => {
    const m = new Map<string, string>();
    const st = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    rememberRumoChild("__familia__", st);
    expect(lastRumoChild(st)).toBeNull();
    rememberRumoChild("c3", st);
    expect(lastRumoChild(st)).toBe("c3");
    const broken = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } };
    expect(() => rememberRumoChild("c1", broken)).not.toThrow();
    expect(lastRumoChild(broken)).toBeNull();
  });
  it("o resumo diz o que já foi tocado, nunca o que falta", () => {
    expect(coverageSummary("C1", { a: "a_aprender", b: "em_progresso", c: "dominado", d: "dominado" }))
      .toBe("C1 já tocou em 3 conteúdos das Aprendizagens Essenciais, 2 deles dominados.");
    expect(coverageSummary("C1", { b: "em_progresso" })).toBe("C1 já tocou em 1 conteúdo das Aprendizagens Essenciais.");
    expect(coverageSummary("C2", {})).toBe("Quando marcarem conteúdos de C2, a cobertura aparece aqui.");
    expect(coverageSummary("C1", { a: "a_aprender" })).not.toMatch(/falta|por dar|atras/i);
  });
});
