// P-17 · Horas do plano (docs/specs/P-17.md).
//
// As horas são só para mostrar: calculam-se depois de gerado o plano e nunca
// mexem no time_slot guardado nem no pedido à IA. Duas regras:
//   (a) modo "horas": cada atividade começa à hora de sempre, mas dura o que a
//       idade e o tempo da criança pedem (P-04); se não couber, as seguintes
//       (e os blocos fixos) passam para depois, sem se sobreporem;
//   (b) hora fixa (A nossa semana): a família põe uma atividade a uma hora, em
//       certos dias. Vale nos dois modos; as outras arrumam-se à volta. Duas
//       horas fixas que se sobrepõem: fica a primeira, a outra vem logo a seguir.
// Sem horas fixas e no modo "blocos", nada muda (planDayHours devolve null).
import { activityMinutes, childDailyMinutes, type DailyMinutes } from "./essentialPlan";
import type { WeekRoutine } from "./familyRoutine";

/** Atividades a que se pode dar uma hora fixa (a leitura é a da família). */
export const PINNABLE_DISCIPLINES = ["language", "math", "world", "project", "expression", "english", "reading"] as const;
export type PinDiscipline = (typeof PINNABLE_DISCIPLINES)[number];

export const PIN_LABELS: Record<PinDiscipline, string> = {
  language: "Português",
  math: "Matemática",
  world: "Estudo do Meio",
  project: "Projeto",
  expression: "Expressão",
  english: "Inglês",
  reading: "Leitura em família",
};

/** Horas fixas de um dia: atividade → "HH:MM". */
export type DayPins = Partial<Record<PinDiscipline, string>>;

/** Uma hora aceite: das 07:00 às 21:55. */
export function validPinHour(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{2}:\d{2}$/.test(v)) return false;
  const [h, m] = v.split(":").map(Number);
  return h >= 7 && h <= 21 && m >= 0 && m <= 59;
}

/** Lê as horas fixas de um dia; o que não for válido fica de fora. Vazio = null. */
export function normalizeDayPins(v: unknown): DayPins | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out: DayPins = {};
  for (const d of PINNABLE_DISCIPLINES) {
    const h = (v as Record<string, unknown>)[d];
    if (validPinHour(h)) out[d] = h;
  }
  return Object.keys(out).length ? out : null;
}

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};
export const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

const slotStart = (slot: string) => toMin(slot.split("-")[0]);
const slotLength = (slot: string) => {
  const [a, b] = slot.split("-");
  return b ? Math.max(5, toMin(b) - toMin(a)) : 30;
};

export interface HoursItem {
  time_slot: string;
  discipline: string;
  is_fixed?: boolean;
  is_friday_world?: boolean | null;
  sort_order?: number;
}

export interface ItemHours {
  start: string;
  end: string;
  /** Tem hora fixa da família */
  pinned: boolean;
  /** Hora fixa pedida, quando não coube (outra hora fixa estava antes) */
  wanted?: string;
}

/** Atividade da criança (dura pela idade); o resto mantém a duração da grelha. */
const isChildBlock = (i: HoursItem) => !i.is_fixed && !i.is_friday_world && i.discipline !== "reading";

/**
 * As horas de um dia de uma criança (atividades e blocos fixos juntos).
 * Devolve null quando não há nada a mostrar diferente de hoje (modo "blocos"
 * sem horas fixas). Os itens voltam pela ordem das horas calculadas.
 */
export function planDayHours<T extends HoursItem>(
  items: T[],
  opts: { schoolYear: string; daily?: DailyMinutes | null; hours: boolean; pins?: DayPins | null },
): { order: T[]; hours: Map<T, ItemHours> } | null {
  const pins = opts.pins ?? null;
  if (!opts.hours && !pins) return null;
  const minutes = activityMinutes(opts.schoolYear, opts.daily ?? null);
  const dur = (i: T) => (isChildBlock(i) ? minutes : slotLength(i.time_slot));
  const byGrid = [...items].sort((a, b) => slotStart(a.time_slot) - slotStart(b.time_slot) || (a.sort_order ?? 0) - (b.sort_order ?? 0));

  // 1) Horas fixas: a primeira atividade de cada disciplina com hora (pela grelha)
  const pinnedOf = new Map<T, number>();
  const seen = new Set<string>();
  for (const i of byGrid) {
    if (i.is_fixed || i.is_friday_world || seen.has(i.discipline)) continue;
    const h = pins?.[i.discipline as PinDiscipline];
    if (!h) continue;
    seen.add(i.discipline);
    pinnedOf.set(i, toMin(h));
  }
  const out = new Map<T, ItemHours>();
  const taken: [number, number][] = [];
  const pinned = [...pinnedOf.entries()].sort((a, b) => a[1] - b[1] || byGrid.indexOf(a[0]) - byGrid.indexOf(b[0]));
  for (const [i, want] of pinned) {
    let start = want;
    for (const [s, e] of [...taken].sort((a, b) => a[0] - b[0])) if (start < e && start + dur(i) > s) start = e;
    taken.push([start, start + dur(i)]);
    out.set(i, { start: fmt(start), end: fmt(start + dur(i)), pinned: true, ...(start !== want ? { wanted: fmt(want) } : {}) });
  }

  // 2) O resto, pela ordem de sempre: à hora de sempre ou logo depois do anterior,
  //    sem cair em cima de uma hora fixa
  let cursor = 0;
  for (const i of byGrid) {
    if (pinnedOf.has(i)) continue;
    const d = dur(i);
    let start = Math.max(slotStart(i.time_slot), cursor);
    let moved = true;
    while (moved) {
      moved = false;
      for (const [s, e] of taken) if (start < e && start + d > s) { start = e; moved = true; }
    }
    out.set(i, { start: fmt(start), end: fmt(start + d), pinned: false });
    cursor = start + d;
  }

  const order = [...items].sort((a, b) => toMin(out.get(a)!.start) - toMin(out.get(b)!.start) || byGrid.indexOf(a) - byGrid.indexOf(b));
  return { order, hours: out };
}

/** O texto da hora: "09:45–10:03" no modo horas; "às 10:00" com hora fixa no modo blocos. */
export function hoursText(h: ItemHours | undefined, hoursMode: boolean): string {
  if (!h) return "";
  const base = hoursMode ? `${h.start}-${h.end}` : `às ${h.start}`;
  return h.wanted ? `${base} · marcado para as ${h.wanted}` : base;
}

/**
 * As horas de uma criança num dia, a partir da semana da família (modo e horas
 * fixas). `items` pode trazer o plano todo e os blocos fixos: filtra-se aqui.
 * Null = mostrar como hoje.
 */
export function childDayHours<T extends HoursItem & { child_id: string; day_of_week: number }>(
  child: { id: string; school_year: string; daily_minutes?: unknown },
  day: number,
  items: T[],
  routine: WeekRoutine | null | undefined,
  hoursMode = routine?.hours === true,
): { order: T[]; hours: Map<T, ItemHours> } | null {
  const pins = routine?.pins && routine.days[day - 1] !== "off" ? normalizeDayPins(routine.pins[day - 1]) : null;
  if (!hoursMode && !pins) return null;
  return planDayHours(items.filter((i) => i.child_id === child.id && i.day_of_week === day), {
    schoolYear: child.school_year, daily: childDailyMinutes(child), hours: hoursMode, pins,
  });
}

/**
 * O texto que aparece onde estava a hora. `fallback` é o de hoje (slotText):
 * no modo horas, a hora calculada; no modo blocos, "às 10:00 · cerca de 18 min"
 * só para as horas fixas.
 */
export function timeLabel(h: ItemHours | undefined, hoursMode: boolean, fallback: string): string {
  if (!h) return fallback;
  if (hoursMode) return hoursText(h, true);
  if (!h.pinned) return fallback;
  return fallback ? `${hoursText(h, false)} · ${fallback}` : hoursText(h, false);
}

// ─── Para "A nossa semana": lista, juntar e tirar horas fixas ────────────────

export interface PinRow { discipline: PinDiscipline; hour: string; days: number[] }

/** As horas fixas agrupadas: "Matemática às 10:00 · segunda, terça". */
export function pinRows(pins: (DayPins | null)[] | undefined): PinRow[] {
  const rows: PinRow[] = [];
  (pins ?? []).forEach((p, i) => {
    const day = normalizeDayPins(p);
    if (!day) return;
    for (const d of PINNABLE_DISCIPLINES) {
      const hour = day[d];
      if (!hour) continue;
      const row = rows.find((r) => r.discipline === d && r.hour === hour);
      if (row) row.days.push(i + 1); else rows.push({ discipline: d, hour, days: [i + 1] });
    }
  });
  return rows.sort((a, b) => a.hour.localeCompare(b.hour) || PINNABLE_DISCIPLINES.indexOf(a.discipline) - PINNABLE_DISCIPLINES.indexOf(b.discipline));
}

/** Põe uma atividade a uma hora nos dias escolhidos (substitui a hora que já tivesse nesses dias). */
export function setPin(pins: (DayPins | null)[] | undefined, discipline: PinDiscipline, hour: string, days: number[]): (DayPins | null)[] {
  const out = [0, 1, 2, 3, 4].map((i) => ({ ...(normalizeDayPins(pins?.[i]) ?? {}) }) as DayPins);
  if (validPinHour(hour)) for (const d of days) if (d >= 1 && d <= 5) out[d - 1][discipline] = hour;
  return out.map((p) => (Object.keys(p).length ? p : null));
}

/** Tira uma hora fixa (essa atividade a essa hora, em todos os dias). */
export function removePin(pins: (DayPins | null)[] | undefined, discipline: PinDiscipline, hour: string): (DayPins | null)[] {
  return [0, 1, 2, 3, 4].map((i) => {
    const p = { ...(normalizeDayPins(pins?.[i]) ?? {}) } as DayPins;
    if (p[discipline] === hour) delete p[discipline];
    return Object.keys(p).length ? p : null;
  });
}

/** Dias em que duas horas fixas ficam a menos de 20 min uma da outra (aviso, não erro). */
export function closePins(pins: (DayPins | null)[] | undefined): { day: number; a: PinDiscipline; b: PinDiscipline }[] {
  const out: { day: number; a: PinDiscipline; b: PinDiscipline }[] = [];
  (pins ?? []).forEach((p, i) => {
    const list = Object.entries(normalizeDayPins(p) ?? {}).sort((x, y) => x[1].localeCompare(y[1])) as [PinDiscipline, string][];
    for (let k = 1; k < list.length; k++) {
      if (toMin(list[k][1]) - toMin(list[k - 1][1]) < 20) out.push({ day: i + 1, a: list[k - 1][0], b: list[k][0] });
    }
  });
  return out;
}

/** Sem nenhuma hora fixa, a semana não guarda "pins" (fica como antes). */
export const hasPins = (pins: (DayPins | null)[] | undefined) => (pins ?? []).some((p) => normalizeDayPins(p));
