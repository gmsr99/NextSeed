import { describe, expect, it } from "vitest";
import ICAL from "ical.js";
import { buildCalendar, escapeText, foldLine, nextDay, type IcsEvent } from "../../../supabase/functions/_shared/ics";
import {
  buildFeed, buildFeedEvents, childLabel, firstWeekday, isFeedToken, sha256Hex, tokenFromUrl, type FeedData,
} from "../../../supabase/functions/_shared/calendarFeed";
import { createRateLimiter } from "../../../supabase/functions/_shared/rateLimit";
import { canSeeCalendarSync, feedUrls, newFeedToken, tokenHash } from "../calendarFeed";

const NOW = new Date("2026-12-08T12:00:00Z");
const STAMP = new Date("2026-12-01T09:00:00Z");

const base: FeedData = {
  familyId: "fam-1",
  now: NOW,
  children: [{ id: "c1", name: "Carolina Exemplo" }, { id: "c2", name: "Duarte" }],
  events: [
    { id: "e1", title: "Consulta; dentista, às 10h", date: "2026-12-15", start_time: "10:00:00", end_time: "11:30:00", child_id: "c1", community_event_id: null, created_at: STAMP.toISOString() },
    { id: "e2", title: "Visita ao museu 🏛️", date: "2026-12-20", start_time: null, end_time: null, child_id: null, community_event_id: null, created_at: null },
    { id: "e3", title: "Encontro no parque", date: "2026-12-18", start_time: "15:00", end_time: null, child_id: null, community_event_id: "ce1", created_at: null },
    { id: "e4", title: "Teatro", date: "2026-12-19", start_time: "16:00", end_time: "17:00", child_id: "c2", community_event_id: "ce2", created_at: null },
    { id: "velho", title: "Muito antigo", date: "2025-01-01", start_time: null, end_time: null, child_id: null, community_event_id: null, created_at: null },
  ],
  community: { ce1: { status: "publicado", venue: "Parque D. Carlos I, Caldas da Rainha" }, ce2: { status: "cancelado", venue: null } },
  extracurricular: [
    { id: "x1", name: "Natação", child_id: "c1", day_of_week: 2, start_time: "18:00", end_time: "19:00", is_active: true, created_at: null },
    { id: "x2", name: "Desligada", child_id: null, day_of_week: 3, start_time: null, end_time: null, is_active: false, created_at: null },
  ],
  breaks: [{ from: "2026-12-21", to: "2027-01-03" }],
  yearEnd: "2027-06-30",
  studyDays: ["2026-12-09", "2026-12-10", "2026-12-10"],
  showChildNames: false,
  includeStudyDays: false,
};

function parse(ics: string) {
  const comp = new ICAL.Component(ICAL.parse(ics));
  // o fuso do próprio ficheiro (VTIMEZONE), como um calendário faria
  const tz = comp.getFirstSubcomponent("vtimezone");
  if (tz && !ICAL.TimezoneService.has("Europe/Lisbon")) ICAL.TimezoneService.register(tz);
  return { comp, events: comp.getAllSubcomponents("vevent").map((v) => new ICAL.Event(v)) };
}

describe("gerador iCalendar (RFC 5545)", () => {
  it("escapa texto: barra, ponto e vírgula, vírgula e quebras de linha", () => {
    expect(escapeText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
  });
  it("dobra linhas a 75 octetos sem partir caracteres (acentos e emoji)", () => {
    const long = "SUMMARY:" + "ação 🌳 ".repeat(30);
    const folded = foldLine(long);
    for (const l of folded.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(folded.split("\r\n").map((l, i) => (i ? l.slice(1) : l)).join("")).toBe(long);
  });
  it("dia seguinte atravessa meses e anos", () => {
    expect(nextDay("2026-12-31")).toBe("2027-01-01");
    expect(nextDay("2028-02-28")).toBe("2028-02-29");
  });
  it("linhas em CRLF, VTIMEZONE de Lisboa e lido sem erros pelo ical.js", () => {
    const ics = buildFeed(base);
    expect(ics.endsWith("\r\n")).toBe(true);
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/\n/);
    expect(ics).toContain("BEGIN:VTIMEZONE\r\nTZID:Europe/Lisbon");
    const { comp, events } = parse(ics);
    expect(comp.getFirstPropertyValue("version")).toBe("2.0");
    expect(events.length).toBe(6); // e1 e2 e3 e4, natação, pausa (sem dias de estudo; sem o antigo)
  });
  it("evento inválido fica de fora sem estragar o resto", () => {
    const bad: IcsEvent = { uid: "x@nexseed.pt", summary: "x", start: { date: "ontem" }, dtstamp: STAMP };
    const ok: IcsEvent = { uid: "y@nexseed.pt", summary: "y", start: { date: "2026-12-10" }, dtstamp: STAMP };
    const { events } = parse(buildCalendar({ name: "t", events: [bad, ok] }));
    expect(events.map((e) => e.uid)).toEqual(["y@nexseed.pt"]);
  });
});

describe("fusos e dias inteiros", () => {
  const ICS = buildFeed(base);
  const { events } = parse(ICS);
  const byUid = (u: string) => events.find((e) => e.uid === u)!;

  it("hora de inverno em Lisboa (UTC+0)", () => {
    const e = byUid("evento-e1@nexseed.pt");
    expect(e.component.getFirstProperty("dtstart")!.getParameter("tzid")).toBe("Europe/Lisbon");
    expect(e.startDate.toString()).toBe("2026-12-15T10:00:00");
    expect(e.startDate.toJSDate().toISOString()).toBe("2026-12-15T10:00:00.000Z");
    expect(e.endDate.toString()).toBe("2026-12-15T11:30:00");
  });
  it("hora de verão em Lisboa (UTC+1): a hora local mantém-se", () => {
    const summer = buildFeed({ ...base, now: new Date("2027-06-01T12:00:00Z"), events: [{ ...base.events[0], id: "v", date: "2027-07-01" }] });
    expect(summer).toContain("DTSTART;TZID=Europe/Lisbon:20270701T100000");
    const ev = parse(summer).events.find((e) => e.uid === "evento-v@nexseed.pt")!;
    expect(ev.startDate.toString()).toBe("2027-07-01T10:00:00");
    expect(ev.startDate.toJSDate().toISOString()).toBe("2027-07-01T09:00:00.000Z");
  });
  it("sem hora de fim: uma hora", () => {
    expect(byUid("evento-e3@nexseed.pt").endDate.toString()).toBe("2026-12-18T16:00:00");
  });
  it("dia inteiro: VALUE=DATE e DTEND exclusivo", () => {
    expect(ICS).toContain("DTSTART;VALUE=DATE:20261220\r\nDTEND;VALUE=DATE:20261221");
    expect(byUid("evento-e2@nexseed.pt").startDate.isDate).toBe(true);
  });
  it("pausa de vários dias, até ao último dia inclusive", () => {
    const p = byUid("pausa-fam-1-2026-12-21@nexseed.pt");
    expect(p.summary).toBe("Pausa");
    expect(p.startDate.toString()).toBe("2026-12-21");
    expect(p.endDate.toString()).toBe("2027-01-04");
  });
  it("extracurricular semanal com RRULE até ao fim do ano da família", () => {
    const n = byUid("extra-x1@nexseed.pt");
    expect(n.isRecurring()).toBe(true);
    expect(ICS).toContain("RRULE:FREQ=WEEKLY;BYDAY=TU;UNTIL=20270630T235959Z");
    expect(n.startDate.toJSDate().getUTCDay()).toBe(2);
    const it = n.iterator();
    const first = it.next();
    const second = it.next();
    expect((second.toUnixTime() - first.toUnixTime()) / 86400).toBe(7);
    expect(ICS).not.toContain("Desligada");
  });
  it("evento da comunidade: local público; cancelado sai como CANCELLED", () => {
    expect(byUid("evento-e3@nexseed.pt").location).toBe("Parque D. Carlos I, Caldas da Rainha");
    const t = byUid("evento-e4@nexseed.pt");
    expect(t.component.getFirstPropertyValue("status")).toBe("CANCELLED");
    expect(t.summary).toContain("(cancelado)");
  });
  it("texto com ponto e vírgula, vírgula e emoji volta igual depois de lido", () => {
    expect(byUid("evento-e1@nexseed.pt").summary).toBe("C. · Consulta; dentista, às 10h");
    expect(byUid("evento-e2@nexseed.pt").summary).toBe("Visita ao museu 🏛️");
  });
  it("UID estáveis entre pedidos", () => {
    const again = parse(buildFeed({ ...base, now: new Date("2026-12-09T08:00:00Z") })).events.map((e) => e.uid).sort();
    expect(again).toEqual(events.map((e) => e.uid).sort());
  });
});

describe("privacidade", () => {
  it("por omissão, só a inicial; nunca o apelido; sem notas", () => {
    const ics = buildFeed(base);
    expect(ics).not.toContain("Carolina");
    expect(ics).not.toContain("Duarte");
    expect(ics).not.toContain("Exemplo");
    expect(ics).toContain("C. · Natação");
    expect(ics).toContain("D. · Teatro");
  });
  it("com a opção ligada, o primeiro nome (sem apelido)", () => {
    const ics = buildFeed({ ...base, showChildNames: true });
    expect(ics).toContain("Carolina · Natação");
    expect(ics).not.toContain("Exemplo");
    expect(childLabel("  ", true)).toBeNull();
    expect(childLabel("élio", false)).toBe("É.");
  });
  it("dias de estudo só com a opção, com título neutro e sem repetir", () => {
    expect(buildFeedEvents(base).some((e) => e.summary === "Dia de estudo")).toBe(false);
    const ev = buildFeedEvents({ ...base, includeStudyDays: true }).filter((e) => e.summary === "Dia de estudo");
    expect(ev.map((e) => e.start.date)).toEqual(["2026-12-09", "2026-12-10"]);
  });
  it("família sem nada: calendário vazio mas válido", () => {
    const { events } = parse(buildFeed({ ...base, children: [], events: [], extracurricular: [], breaks: [], studyDays: [] }));
    expect(events).toHaveLength(0);
  });
});

describe("token e endereço", () => {
  it("token de 32 bytes em base64url (43 caracteres), sempre diferente", () => {
    const a = newFeedToken();
    const b = newFeedToken();
    expect(isFeedToken(a)).toBe(true);
    expect(a).not.toBe(b);
  });
  it("o hash do browser é igual ao do servidor (SHA-256 em hex)", async () => {
    const t = newFeedToken();
    expect(await tokenHash(t)).toBe(await sha256Hex(t));
    expect(await tokenHash(t)).toMatch(/^[0-9a-f]{64}$/);
  });
  it("lê o token do caminho ou de ?t=, e recusa o resto", () => {
    const t = "A".repeat(43);
    expect(tokenFromUrl(`https://x.supabase.co/functions/v1/calendar-feed/${t}.ics`)).toBe(t);
    expect(tokenFromUrl(`https://x.supabase.co/functions/v1/calendar-feed?t=${t}`)).toBe(t);
    expect(tokenFromUrl("https://x.supabase.co/functions/v1/calendar-feed/curto.ics")).toBeNull();
    expect(tokenFromUrl(`https://x.supabase.co/functions/v1/calendar-feed/${t}'or'1.ics`)).toBeNull();
  });
  it("endereço webcal e link da Google codificado", () => {
    const u = feedUrls("https://p.supabase.co/", "T".repeat(43));
    expect(u.https).toBe(`https://p.supabase.co/functions/v1/calendar-feed/${"T".repeat(43)}.ics`);
    expect(u.webcal.startsWith("webcal://p.supabase.co/")).toBe(true);
    expect(u.google).toBe(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(u.webcal)}`);
  });
  it("primeiro dia da semana pedido", () => {
    expect(firstWeekday("2026-12-08", 2)).toBe("2026-12-08"); // terça
    expect(firstWeekday("2026-12-08", 1)).toBe("2026-12-14"); // segunda seguinte
    expect(firstWeekday("2026-12-08", 7)).toBe("2026-12-13"); // domingo
  });
  it("só a equipa vê o cartão até abrir", () => {
    expect(canSeeCalendarSync(false, false)).toBe(false);
    expect(canSeeCalendarSync(false, true)).toBe(true);
    expect(canSeeCalendarSync(true, false)).toBe(true);
  });
  it("limite por IP em memória", () => {
    const rl = createRateLimiter(1, 1000);
    expect(rl.take("ip", 0)).toBe(true);
    expect(rl.take("ip", 1)).toBe(false);
  });
});
