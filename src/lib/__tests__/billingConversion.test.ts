import { describe, expect, it } from "vitest";
import { conversionFor, dismissKey, inTrial, periodEndingSoon, trialDay, CONVERSION_TEXT, type ConversionContext } from "../billing/conversion";
import { retentionEmail, RETENTION, EXPORT_LINK } from "../billing/retention";

const NOW = new Date("2027-01-20T10:00:00Z");
const days = (n: number) => new Date(NOW.getTime() - n * 86_400_000);
const base: ConversionContext = { billingEnabled: true, paidPlan: "comunidade", trialStart: null, now: NOW, where: "portefolio", dismissed: new Set() };
const weeks = (mondays: string[], periods: string[]) => mondays.map((m, i) => ({ monday: new Date(`${m}T00:00:00Z`), period: periods[i] }));

describe("semana de experiência", () => {
  it("dia 1 a 7; fora disso, null", () => {
    expect(trialDay(NOW, NOW)).toBe(1);
    expect(trialDay(days(5.5), NOW)).toBe(6);
    expect(trialDay(days(6.9), NOW)).toBe(7);
    expect(trialDay(days(7), NOW)).toBeNull();
    expect(inTrial(null, NOW)).toBe(false);
  });
});

describe("pontos de conversão (desligados com a faturação)", () => {
  it("com a faturação desligada nunca aparecem", () => {
    for (const where of ["inicio", "planeador", "portefolio", "relatorios"] as const) {
      expect(conversionFor({ ...base, billingEnabled: false, where, requestedWeek: "2027-01-25", trialWeek: "2027-01-18" })).toBeNull();
    }
  });
  it("a quem paga o Família nunca aparecem", () => {
    expect(conversionFor({ ...base, paidPlan: "familia" })).toBeNull();
  });
  it("6.º dia da experiência, só no Início", () => {
    const t = { ...base, trialStart: days(5.5) };
    expect(conversionFor({ ...t, where: "inicio" })).toBe("trial_dia_6");
    expect(conversionFor({ ...t, where: "portefolio" })).toBeNull();
    expect(conversionFor({ ...t, trialStart: days(2), where: "inicio" })).toBeNull();
  });
  it("pedir o plano de outra semana; a da experiência não", () => {
    expect(conversionFor({ ...base, where: "planeador", requestedWeek: "2027-01-25", trialWeek: "2027-01-18" })).toBe("outra_semana");
    expect(conversionFor({ ...base, where: "planeador", requestedWeek: "2027-01-18", trialWeek: "2027-01-18" })).toBeNull();
  });
  it("abrir Portefólio ou Relatórios", () => {
    expect(conversionFor({ ...base, where: "portefolio" })).toBe("portefolio");
    expect(conversionFor({ ...base, where: "relatorios" })).toBe("relatorios");
  });
  it("3 semanas antes do fim do período, no Início", () => {
    const ws = weeks(["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08"], ["2", "2", "2", "2", "2", "3"]);
    // 20 jan: semana 3 de 5 do 2.º período → faltam 2 semanas depois desta
    expect(periodEndingSoon(ws, NOW)).toBe("2");
    expect(conversionFor({ ...base, where: "inicio", weeks: ws })).toBe("fim_periodo");
    const early = weeks(["2027-01-11", "2027-01-18", "2027-01-25", "2027-02-01", "2027-02-08", "2027-02-15"], ["2", "2", "2", "2", "2", "2"]);
    expect(periodEndingSoon(early, NOW)).toBeNull();
  });
  it("'Agora não' dispensa até à semana ou ao período seguinte", () => {
    const ctx = { ...base, where: "relatorios" as const };
    const k = dismissKey("relatorios", ctx);
    expect(conversionFor({ ...ctx, dismissed: new Set([k]) })).toBeNull();
    const pl = { ...base, where: "planeador" as const, requestedWeek: "2027-01-25", trialWeek: "2027-01-18" };
    expect(conversionFor({ ...pl, dismissed: new Set([dismissKey("outra_semana", pl)]) })).toBeNull();
    expect(conversionFor({ ...pl, requestedWeek: "2027-02-01", dismissed: new Set([dismissKey("outra_semana", pl)]) })).toBe("outra_semana");
  });
  it("textos calmos: sem urgência falsa nem medo", () => {
    for (const t of Object.values(CONVERSION_TEXT)) {
      const all = `${t.title} ${t.body}`;
      expect(all).not.toMatch(/últim|já!|não percas|perder|apressa|!|incrível/i);
    }
    expect(CONVERSION_TEXT.portefolio.body).toMatch(/continua aqui/);
  });
});

describe("retenção em ensaio: o texto do aviso", () => {
  it("9 meses, 30 dias, só as fotos, e a ligação para exportar", () => {
    expect(RETENTION).toEqual({ meses: 9, diasAteApagarFotos: 30 });
    const e = retentionEmail("https://nexseed.pt/", "2027-10-01");
    expect(e.text).toContain("Há 9 meses");
    expect(e.text).toContain("apagamos as fotos do Diário");
    expect(e.text).toContain(`https://nexseed.pt${EXPORT_LINK}`);
    expect(e.text).toContain("Se voltarem a entrar antes disso, nada é apagado.");
  });
});
