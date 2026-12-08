// I-52 · Gerador iCalendar (RFC 5545) próprio e pequeno, sem bibliotecas.
// Sem Deno nem rede: testado com o vitest e validado com um parser
// independente (ical.js, só nos testes).
//
// Regras seguidas: linhas terminadas em CRLF; linhas dobradas a 75 octetos
// (UTF-8) sem partir caracteres; texto escapado (\\ ; , e quebras de linha);
// dias inteiros com VALUE=DATE e DTEND exclusivo; horas locais com
// TZID=Europe/Lisbon e o VTIMEZONE correspondente; UID estáveis.

export const TZID = "Europe/Lisbon";

export type IcsDate = { date: string } | { date: string; time: string };

export interface IcsEvent {
  uid: string;
  summary: string;
  /** "AAAA-MM-DD" (dia inteiro) ou com time "HH:MM" (hora local de Lisboa) */
  start: IcsDate;
  /** Dia inteiro: último dia INCLUSIVO (o gerador põe o DTEND exclusivo). Hora: fim. Sem fim: 1 h ou 1 dia. */
  end?: IcsDate;
  description?: string;
  location?: string;
  /** Ex.: "FREQ=WEEKLY;BYDAY=TU;UNTIL=20270731T225959Z" */
  rrule?: string;
  status?: "CONFIRMED" | "CANCELLED" | "TENTATIVE";
  categories?: string[];
  /** Instante de criação (UTC); estável para o mesmo evento */
  dtstamp: Date;
}

export interface IcsCalendar {
  name: string;
  description?: string;
  events: IcsEvent[];
}

const VTIMEZONE_LISBON = [
  "BEGIN:VTIMEZONE",
  `TZID:${TZID}`,
  "X-LIC-LOCATION:Europe/Lisbon",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0000",
  "TZOFFSETTO:+0100",
  "TZNAME:WEST",
  "DTSTART:19700329T010000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0000",
  "TZNAME:WET",
  "DTSTART:19701025T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

/** Escapa texto (TEXT, RFC 5545 §3.3.11). */
export function escapeText(s: string): string {
  return s
    .replace(/\r\n?/g, "\n")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/** Dobra uma linha em pedaços de até 75 octetos (UTF-8), sem partir caracteres. */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let cur = "";
  let bytes = 0;
  let limit = 75;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > limit) {
      parts.push(cur);
      cur = "";
      bytes = 0;
      limit = 74; // as continuações começam por um espaço
    }
    cur += ch;
    bytes += b;
  }
  parts.push(cur);
  return parts.join("\r\n ");
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const isTime = (s: string) => /^\d{2}:\d{2}(:\d{2})?$/.test(s);
const compactDate = (d: string) => d.replace(/-/g, "");
const compactTime = (t: string) => (t.length === 5 ? `${t}:00` : t).replace(/:/g, "");

/** Dia seguinte de "AAAA-MM-DD" (sem fusos: aritmética de calendário). */
export function nextDay(d: string): string {
  const [y, m, day] = d.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, day + 1));
  return dt.toISOString().slice(0, 10);
}

/** Soma minutos a uma hora local "HH:MM" no mesmo dia (vira o dia se passar da meia-noite). */
function plusMinutes(date: string, time: string, minutes: number): { date: string; time: string } {
  const [h, mi] = time.split(":").map(Number);
  const total = h * 60 + mi + minutes;
  const days = Math.floor(total / 1440);
  const rest = total - days * 1440;
  let d = date;
  for (let i = 0; i < days; i++) d = nextDay(d);
  return { date: d, time: `${String(Math.floor(rest / 60)).padStart(2, "0")}:${String(rest % 60).padStart(2, "0")}` };
}

export const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

function eventLines(e: IcsEvent): string[] {
  if (!isDate(e.start.date)) throw new Error("data inválida");
  const lines = ["BEGIN:VEVENT", `UID:${e.uid}`, `DTSTAMP:${utcStamp(e.dtstamp)}`];
  if ("time" in e.start) {
    if (!isTime(e.start.time)) throw new Error("hora inválida");
    lines.push(`DTSTART;TZID=${TZID}:${compactDate(e.start.date)}T${compactTime(e.start.time)}`);
    let end = e.end && "time" in e.end && isDate(e.end.date) && isTime(e.end.time) ? e.end : plusMinutes(e.start.date, e.start.time, 60);
    // fim antes do início (dados estranhos): 1 h
    if (`${end.date}T${end.time}` <= `${e.start.date}T${e.start.time}`) end = plusMinutes(e.start.date, e.start.time, 60);
    lines.push(`DTEND;TZID=${TZID}:${compactDate(end.date)}T${compactTime(end.time)}`);
  } else {
    lines.push(`DTSTART;VALUE=DATE:${compactDate(e.start.date)}`);
    const lastInclusive = e.end && isDate(e.end.date) && e.end.date >= e.start.date ? e.end.date : e.start.date;
    lines.push(`DTEND;VALUE=DATE:${compactDate(nextDay(lastInclusive))}`);
  }
  if (e.rrule) lines.push(`RRULE:${e.rrule}`);
  lines.push(`SUMMARY:${escapeText(e.summary)}`);
  if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`);
  if (e.location) lines.push(`LOCATION:${escapeText(e.location)}`);
  if (e.categories?.length) lines.push(`CATEGORIES:${e.categories.map(escapeText).join(",")}`);
  lines.push(`STATUS:${e.status ?? "CONFIRMED"}`, "TRANSP:TRANSPARENT", "END:VEVENT");
  return lines;
}

export function buildCalendar(cal: IcsCalendar): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NexSeed//Agenda da familia//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(cal.name)}`,
    `X-WR-TIMEZONE:${TZID}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT6H",
    "X-PUBLISHED-TTL:PT6H",
  ];
  if (cal.description) lines.push(`X-WR-CALDESC:${escapeText(cal.description)}`);
  lines.push(...VTIMEZONE_LISBON);
  for (const e of cal.events) {
    try {
      lines.push(...eventLines(e));
    } catch {
      /* evento com dados inválidos: fica de fora, o resto do calendário segue */
    }
  }
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
