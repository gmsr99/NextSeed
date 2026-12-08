// I-52 · Da agenda da família para eventos iCalendar. Função pura (sem
// rede): a edge function calendar-feed lê os dados e chama buildFeed().
// Minimização: sem notas dos eventos; crianças só pela inicial, a não ser que
// o adulto ligue "Mostrar os nomes das crianças".
import { buildCalendar, nextDay, type IcsEvent } from "./ics.ts";

export const WINDOW_PAST_DAYS = 60;
export const WINDOW_FUTURE_DAYS = 365;
export const MAX_EVENTS = 2000;
const DESCRIPTION = "Da agenda da família na NexSeed.";

export interface FeedChild { id: string; name: string }
export interface FeedEvent {
  id: string;
  title: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  child_id: string | null;
  community_event_id: string | null;
  created_at: string | null;
}
export interface FeedCommunity { status: string; venue: string | null }
export interface FeedExtra {
  id: string;
  name: string;
  child_id: string | null;
  day_of_week: number | null;
  start_time: string | null;
  end_time: string | null;
  is_active: boolean;
  created_at: string | null;
}
export interface FeedData {
  familyId: string;
  now: Date;
  children: FeedChild[];
  events: FeedEvent[];
  community: Record<string, FeedCommunity>;
  extracurricular: FeedExtra[];
  breaks: { from: string; to: string }[];
  yearEnd: string | null;
  studyDays: string[];
  showChildNames: boolean;
  includeStudyDays: boolean;
}

const BYDAY = ["", "MO", "TU", "WE", "TH", "FR", "SA", "SU"];
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);
const hhmm = (t: string | null | undefined) => (t && /^\d{2}:\d{2}/.test(t) ? t.slice(0, 5) : null);
const stamp = (iso: string | null, fallback: Date) => {
  const d = iso ? new Date(iso) : fallback;
  return Number.isNaN(d.getTime()) ? fallback : d;
};

/** "C." por omissão; o primeiro nome com a opção ligada. Nunca o apelido. */
export function childLabel(name: string | undefined, showNames: boolean): string | null {
  const first = (name ?? "").trim().split(/\s+/)[0];
  if (!first) return null;
  if (showNames) return first;
  return `${[...first][0].toLocaleUpperCase("pt-PT")}.`;
}

/** Primeira data com o dia da semana dado (1 = segunda … 7 = domingo) a partir de `from`. */
export function firstWeekday(from: string, dow: number): string {
  let d = from;
  for (let i = 0; i < 7; i++) {
    const js = new Date(`${d}T12:00:00Z`).getUTCDay(); // 0 = domingo
    if ((js === 0 ? 7 : js) === dow) return d;
    d = nextDay(d);
  }
  return from;
}

export function buildFeedEvents(data: FeedData): IcsEvent[] {
  const from = isoDay(addDays(data.now, -WINDOW_PAST_DAYS));
  const to = isoDay(addDays(data.now, WINDOW_FUTURE_DAYS));
  const kids = new Map(data.children.map((c) => [c.id, c.name]));
  const withChild = (title: string, childId: string | null) => {
    const label = childId ? childLabel(kids.get(childId), data.showChildNames) : null;
    return label ? `${label} · ${title}` : title;
  };
  const out: IcsEvent[] = [];

  // 1. Eventos da família e da comunidade juntados
  for (const e of data.events) {
    if (e.date < from || e.date > to) continue;
    const start = hhmm(e.start_time);
    const end = hhmm(e.end_time);
    const community = e.community_event_id ? data.community[e.community_event_id] : undefined;
    const cancelled = community?.status === "cancelado";
    out.push({
      uid: `evento-${e.id}@nexseed.pt`,
      summary: withChild(cancelled ? `${e.title} (cancelado)` : e.title, e.child_id),
      start: start ? { date: e.date, time: start } : { date: e.date },
      end: start && end ? { date: e.date, time: end } : undefined,
      description: community ? `${DESCRIPTION} Evento da Agenda da comunidade.` : DESCRIPTION,
      location: community?.venue ?? undefined,
      status: cancelled ? "CANCELLED" : "CONFIRMED",
      dtstamp: stamp(e.created_at, data.now),
    });
  }

  // 2. Extracurriculares semanais (recorrência)
  const until = (data.yearEnd && data.yearEnd > isoDay(data.now) ? data.yearEnd : to).replace(/-/g, "");
  for (const x of data.extracurricular) {
    if (!x.is_active || !x.day_of_week || x.day_of_week < 1 || x.day_of_week > 7) continue;
    const first = firstWeekday(from, x.day_of_week);
    const start = hhmm(x.start_time);
    const end = hhmm(x.end_time);
    out.push({
      uid: `extra-${x.id}@nexseed.pt`,
      summary: withChild(x.name, x.child_id),
      start: start ? { date: first, time: start } : { date: first },
      end: start && end ? { date: first, time: end } : undefined,
      rrule: `FREQ=WEEKLY;BYDAY=${BYDAY[x.day_of_week]};UNTIL=${until}T235959Z`,
      description: DESCRIPTION,
      dtstamp: stamp(x.created_at, data.now),
    });
  }

  // 3. Pausas e férias do calendário da família (dias inteiros)
  for (const b of data.breaks) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.from) || !/^\d{4}-\d{2}-\d{2}$/.test(b.to)) continue;
    if (b.to < from || b.from > to) continue;
    out.push({
      uid: `pausa-${data.familyId}-${b.from}@nexseed.pt`,
      summary: "Pausa",
      start: { date: b.from },
      end: { date: b.to },
      description: `${DESCRIPTION} Pausa no calendário da família.`,
      dtstamp: data.now,
    });
  }

  // 4. Dias de estudo (só com a opção ligada), com título neutro
  if (data.includeStudyDays) {
    for (const d of new Set(data.studyDays)) {
      if (d < from || d > to) continue;
      out.push({
        uid: `estudo-${data.familyId}-${d}@nexseed.pt`,
        summary: "Dia de estudo",
        start: { date: d },
        description: DESCRIPTION,
        dtstamp: data.now,
      });
    }
  }

  return out.slice(0, MAX_EVENTS);
}

export function buildFeed(data: FeedData): string {
  return buildCalendar({
    name: "NexSeed · Agenda da família",
    description: "Agenda da família na NexSeed (só leitura).",
    events: buildFeedEvents(data),
  });
}

/** Token do endereço: 43 caracteres base64url (32 bytes). */
export const isFeedToken = (t: string | null | undefined): t is string => !!t && /^[A-Za-z0-9_-]{43}$/.test(t);

export async function sha256Hex(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** O token vem no caminho (/calendar-feed/<token>.ics) ou em ?t=. */
export function tokenFromUrl(url: string): string | null {
  const u = new URL(url);
  const last = u.pathname.split("/").filter(Boolean).pop() ?? "";
  const fromPath = last.replace(/\.ics$/i, "");
  if (isFeedToken(fromPath)) return fromPath;
  const q = u.searchParams.get("t");
  return isFeedToken(q) ? q : null;
}
