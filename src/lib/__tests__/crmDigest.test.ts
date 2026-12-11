import { describe, expect, it } from "vitest";
import { digestHtml, digestText, isFirstWeekOfQuarter, type DigestData } from "../../../supabase/functions/_shared/crmDigest";

const base: DigestData = { semana: "2026-12-14", semana_tarefas: [], atrasadas: [], pausas: [], arrefecer: [], parceiros: [] };

describe("boletim de segunda do CRM (I-56)", () => {
  it("sem nada: diz que não há nada e porque o recebem", () => {
    const t = digestText(base);
    expect(t).toContain("Nada para esta semana");
    expect(t).toContain("Recebes isto porque és da equipa NexSeed.");
  });
  it("até 5 linhas por bloco, com 'e mais N'", () => {
    const tarefas = Array.from({ length: 8 }, (_, i) => ({ org: `Comunidade Exemplo ${i}`, o_que: "Novo contacto", prazo: "2026-12-16" }));
    const t = digestText({ ...base, semana_tarefas: tarefas, parceiros: [{ org: "Comunidade Exemplo", registos: 3, ativacoes: 1 }] });
    expect(t.match(/^• /gm)).toHaveLength(6);
    expect(t).toContain("e mais 3");
    expect(t).toContain("Comunidade Exemplo: 3 registos, 1 ativações");
  });
  it("o HTML escapa os nomes e leva a ligação ao CRM", () => {
    const h = digestHtml({ ...base, atrasadas: [{ org: "<b>x</b>", o_que: "Ligar", prazo: "2026-12-10" }] });
    expect(h).not.toContain("<b>x</b>");
    expect(h).toContain("&lt;b&gt;");
    expect(h).toContain("https://nexseed.pt/equipa/crm");
  });
  it("revisão anual só na 1.ª semana do trimestre", () => {
    expect(isFirstWeekOfQuarter("2027-01-04")).toBe(true);
    expect(isFirstWeekOfQuarter("2027-01-11")).toBe(false);
    expect(isFirstWeekOfQuarter("2027-02-01")).toBe(false);
    expect(digestText({ ...base, revisao: 4 })).toContain("4 pessoas sem contacto há 24 meses");
  });
});
