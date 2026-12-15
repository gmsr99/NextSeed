// A nossa semana (P-18, versão mínima do P-04): como é a semana de estudo de
// cada família. Para cada dia, de segunda a sexta: dia completo, dia curto
// (cerca de 1 hora, só a manhã), dia livre (P-29: sem currículo, só o bloco da
// manhã e a leitura em voz alta, como no plano da F-01) ou sem estudo; e a
// "Ver Mundo" (P-31): em qualquer dia, as vezes que quiserem, de manhã, à
// tarde ou o dia todo, preparada pela IA; essa parte do dia fica sem currículo.
// Sem configuração, a semana é de segunda a sexta, sem Ver Mundo: cada família
// escolhe (Elton, 27 nov). "A vossa semana" é o ponto de partida; no Planeador
// decide-se cada semana. Os planos já guardados ficam como estão.
//
// Guarda-se sem migração: em family_week_routines.days (jsonb, 5 posições) um
// dia com Ver Mundo fica {"m": modo, "o": parte}; sem ela, só o modo (texto).
// A coluna outing continua a dizer se há "Ver Mundo" à sexta o dia todo
// (rotinas antigas sem {m, o} leem-na assim: o histórico mantém-se).

import { normalizeDayPins, type DayPins } from "./planHours";

export type DayMode = "full" | "short" | "free" | "off";
/** Ver Mundo nesse dia: nenhuma, de manhã, à tarde ou o dia todo. */
export type OutingPart = "none" | "morning" | "afternoon" | "day";

export interface WeekRoutine {
  /** Segunda a sexta */
  days: DayMode[];
  /** Ver Mundo à sexta o dia todo (compatibilidade com a coluna outing) */
  outing: boolean;
  /** Ver Mundo de segunda a sexta (P-31: em qualquer dia, de manhã, à tarde ou o dia todo). */
  outings?: OutingPart[];
  /** P-27: mostrar horas no horário (por omissão, não: só a ordem e a duração) */
  hours?: boolean;
  /** P-04: no verão, menos tempo (family_week_routines.summer, migração 060). Null = desligado. */
  summer?: SummerRule | null;
  /** P-17: horas fixas de cada dia (segunda a sexta), guardadas em days como {"m", "h"}. Só existe quando há alguma. */
  pins?: (DayPins | null)[];
}

/** P-04: entre duas datas do ano (MM-DD, inclusive), os blocos de cada criança descem por este fator. */
export interface SummerRule {
  from: string;
  to: string;
  /** 0.66 = menos um terço; 0.5 = menos metade */
  factor: 0.66 | 0.5;
}

export const DEFAULT_SUMMER: SummerRule = { from: "06-15", to: "09-15", factor: 0.66 };

export const SUMMER_FACTOR_LABELS: Record<SummerRule["factor"], string> = {
  0.66: "Menos um terço",
  0.5: "Menos metade",
};

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const validMonthDay = (v: unknown): v is string => {
  if (typeof v !== "string" || !/^\d{2}-\d{2}$/.test(v)) return false;
  const [m, d] = v.split("-").map(Number);
  return m >= 1 && m <= 12 && d >= 1 && d <= DAYS_IN_MONTH[m - 1];
};

/** Lê o verão guardado; qualquer formato inválido = sem verão (o plano fica como sem ele). */
export function normalizeSummer(v: unknown): SummerRule | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const { from, to, factor } = v as { from?: unknown; to?: unknown; factor?: unknown };
  if (!validMonthDay(from) || !validMonthDay(to)) return null;
  if (factor !== 0.66 && factor !== 0.5) return null;
  return { from, to, factor };
}

/**
 * O fator do verão num dia da semana (dayIndex 0 = segunda), ou null fora do
 * verão. As datas são inclusive; um intervalo que passa o fim do ano (ex.:
 * 11-01 a 02-28) também funciona.
 */
export function summerFactor(r: WeekRoutine | null | undefined, weekStart: string, dayIndex: number): number | null {
  const s = normalizeSummer(r?.summer);
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(weekStart);
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + dayIndex));
  const md = `${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
  const inside = s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to;
  return inside ? s.factor : null;
}

/** P-31: sem configuração, segunda a sexta sem Ver Mundo (cada família escolhe). */
export const DEFAULT_ROUTINE: WeekRoutine = {
  days: ["full", "full", "full", "full", "full"], outing: false, outings: ["none", "none", "none", "none", "none"],
};

export const OUTING_LABELS: Record<OutingPart, string> = {
  none: "Sem Ver Mundo",
  morning: "Ver Mundo de manhã",
  afternoon: "Ver Mundo à tarde",
  day: "Ver Mundo o dia todo",
};

/** Horas do bloco Ver Mundo de meio dia (a hora real é a da família). */
export const HALF_DAY_SLOTS: Record<"morning" | "afternoon", string> = {
  morning: "09:30-12:30",
  afternoon: "14:00-16:30",
};
const MORNING_END = "12:30";
const AFTERNOON_START = "14:00";

export const DAY_MODE_LABELS: Record<DayMode, string> = {
  full: "Dia completo",
  short: "Dia curto (cerca de 1 hora)",
  free: "Dia livre (só a manhã em família e a leitura)",
  off: "Sem estudo",
};

const WEEKDAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];

/** Um dia curto fica com o que começa antes desta hora: português e matemática da manhã. */
const SHORT_DAY_CUTOFF = "10:42";

/** P-29: o que fica num dia livre: o bloco da manhã (ou as orações, com a tradição), o almoço e a leitura. */
const FREE_DAY_KEEP = new Set(["ritual", "lunch", "reading"]);

/** Lê o que vem da base de dados; qualquer valor estranho volta ao de sempre. */
export function normalizeRoutine(days: unknown, outing: unknown, scheduleMode?: unknown, summer?: unknown): WeekRoutine {
  const r = normalizeRoutineDays(days, outing, scheduleMode);
  // P-04: só aparece quando a família ligou o verão (as rotinas de antes ficam iguais)
  const s = normalizeSummer(summer);
  return s ? { ...r, summer: s } : r;
}

function normalizeRoutineDays(days: unknown, outing: unknown, scheduleMode?: unknown): WeekRoutine {
  const valid = (d: unknown): d is DayMode => d === "full" || d === "short" || d === "free" || d === "off";
  const validPart = (o: unknown): o is OutingPart => o === "none" || o === "morning" || o === "afternoon" || o === "day";
  const fridayWorld = typeof outing === "boolean" ? outing : false;
  const parsed = Array.isArray(days) && days.length === 5
    ? days.map((d) => (valid(d) ? { m: d, o: null as OutingPart | null, h: null as DayPins | null }
        : d && typeof d === "object" && valid((d as { m?: unknown }).m)
          ? {
              m: (d as { m: DayMode }).m,
              o: validPart((d as { o?: unknown }).o) ? (d as { o: OutingPart }).o : null,
              h: normalizeDayPins((d as { h?: unknown }).h),
            }
          : null))
    : null;
  if (!parsed || parsed.some((x) => x === null)) {
    return { days: [...DEFAULT_ROUTINE.days], outing: fridayWorld, outings: ["none", "none", "none", "none", fridayWorld ? "day" : "none"], hours: scheduleMode === "horas" };
  }
  const list = parsed as { m: DayMode; o: OutingPart | null; h: DayPins | null }[];
  const outings = list.map((x, i) => (x.o ?? (i === 4 && fridayWorld ? "day" : "none")));
  const base: WeekRoutine = { days: list.map((x) => x.m), outing: outings[4] === "day", outings, hours: scheduleMode === "horas" };
  // P-17: só aparece quando a família pôs alguma hora fixa (as rotinas de antes ficam iguais)
  return list.some((x) => x.h) ? { ...base, pins: list.map((x) => x.h) } : base;
}

/** As saídas de cada dia (preenche a partir de outing, para rotinas antigas). */
export function routineOutings(r: WeekRoutine | null | undefined): OutingPart[] {
  if (!r) return [...DEFAULT_ROUTINE.outings!];
  if (r.outings?.length === 5) return r.outings.map((o, i) => (r.days[i] === "off" ? "none" : o));
  return ["none", "none", "none", "none", r.outing && r.days[4] !== "off" ? "day" : "none"];
}

/** Para guardar: dias com saída ficam {m, o}; os outros, só o modo. */
export function serializeRoutine(r: WeekRoutine): { days: (DayMode | { m: DayMode; o?: OutingPart; h?: DayPins })[]; outing: boolean } {
  const o = routineOutings(r);
  return {
    days: r.days.map((m, i) => {
      // P-17: horas fixas em "h" (num dia sem estudo não ficam)
      const h = m === "off" ? null : normalizeDayPins(r.pins?.[i]);
      if (o[i] === "none" && !h) return m;
      return { m, ...(o[i] !== "none" ? { o: o[i] } : {}), ...(h ? { h } : {}) };
    }),
    outing: o[4] === "day",
  };
}

/** P-17: as horas fixas de um dia (1 = segunda … 5 = sexta); null = nenhuma. */
export function dayPins(r: WeekRoutine | null | undefined, day: number): DayPins | null {
  if (!r?.pins || r.days[day - 1] === "off") return null;
  return normalizeDayPins(r.pins[day - 1]);
}

/** P-27: o horário mostra horas? Por omissão (sem configuração), não. */
export const showsHours = (r: WeekRoutine | null | undefined) => r?.hours === true;

export function isDefaultRoutine(r: WeekRoutine | null | undefined): boolean {
  if (!r) return true;
  const o = routineOutings(r);
  return r.days.every((d) => d === "full") && o.every((x) => x === "none");
}

/** Há Ver Mundo à sexta o dia todo? (perguntas do guia da sexta) */
export function hasOuting(r: WeekRoutine | null | undefined): boolean {
  return routineOutings(r)[4] === "day";
}

/** Dias com Ver Mundo (1 = segunda … 5 = sexta) e a parte do dia. */
export function verMundoDays(r: WeekRoutine | null | undefined): { day: number; part: Exclude<OutingPart, "none"> }[] {
  return routineOutings(r).flatMap((p, i) => (p === "none" ? [] : [{ day: i + 1, part: p }]));
}

/** A semana da família com a escolha feita no Planeador só para esta semana. */
export function withWeekOutings(r: WeekRoutine | null | undefined, outings: OutingPart[] | null | undefined): WeekRoutine | null {
  if (!outings || outings.length !== 5) return r ?? null;
  const base = r ?? DEFAULT_ROUTINE;
  const o = outings.map((x, i) => (base.days[i] === "off" ? "none" : x));
  return { ...base, days: [...base.days], outings: o, outing: o[4] === "day" };
}

/**
 * As Ver Mundo de um plano já guardado, dia a dia (para o horário e os PDF
 * seguirem o plano, mesmo quando a semana foi escolhida no Planeador).
 * Planos antigos (Ver Mundo à sexta, o dia todo) leem-se como antes.
 */
export function outingsFromPlan(items: { day_of_week: number; time_slot: string; is_friday_world?: boolean | null }[]): OutingPart[] {
  return [1, 2, 3, 4, 5].map((d) => {
    const vm = items.find((i) => i.day_of_week === d && i.is_friday_world);
    if (!vm) return "none";
    if (vm.time_slot === HALF_DAY_SLOTS.morning) return "morning";
    if (vm.time_slot.slice(0, 5) >= HALF_DAY_SLOTS.afternoon.slice(0, 5)) return "afternoon";
    return "day";
  });
}

/** A semana que o plano guardado seguiu: os dias da família com as Ver Mundo do plano. */
export function routineForPlan(r: WeekRoutine | null | undefined, items: { day_of_week: number; time_slot: string; is_friday_world?: boolean | null }[]): WeekRoutine | null {
  if (!items.length) return r ?? null;
  return withWeekOutings(r, outingsFromPlan(items));
}

/** P-29: dia livre (1 = segunda … 5 = sexta). */
export function isFreeDay(r: WeekRoutine | null | undefined, day: number): boolean {
  return !!r && r.days[day - 1] === "free";
}

/** Dias com estudo (1 = segunda … 5 = sexta). */
export function studyDays(r: WeekRoutine | null | undefined): number[] {
  return [1, 2, 3, 4, 5].filter((d) => (r ? r.days[d - 1] !== "off" : true));
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const monthDayLabel = (md: string) => `${Number(md.slice(3))} ${MONTHS[Number(md.slice(0, 2)) - 1]}`;

/** P-04: "no verão (15 jun a 15 set), menos um terço"; vazio se desligado. */
export function summerSummary(r: WeekRoutine | null | undefined): string {
  const s = normalizeSummer(r?.summer);
  if (!s) return "";
  return `no verão (${monthDayLabel(s.from)} a ${monthDayLabel(s.to)}), ${SUMMER_FACTOR_LABELS[s.factor].toLowerCase()}`;
}

/** Resumo curto: "Segunda a quinta, sexta curta, sem saída". */
export function routineSummary(r: WeekRoutine | null | undefined): string {
  const base = routineDaysSummary(r);
  const summer = summerSummary(r);
  return summer ? `${base}; ${summer}` : base;
}

function routineDaysSummary(r: WeekRoutine | null | undefined): string {
  if (isDefaultRoutine(r)) return "Segunda a sexta, sem Ver Mundo";
  const rt = r!;
  const full = rt.days.map((d, i) => (d === "full" ? i : -1)).filter((i) => i >= 0);
  const parts: string[] = [];
  // Dias completos seguidos em intervalo ("segunda a quinta"); senão, lista
  const contiguous = full.length > 1 && full.every((d, k) => k === 0 || d === full[k - 1] + 1);
  if (full.length === 1) parts.push(WEEKDAYS[full[0]]);
  else if (contiguous) parts.push(`${WEEKDAYS[full[0]]} a ${WEEKDAYS[full[full.length - 1]].toLowerCase()}`);
  else if (full.length > 1) parts.push(full.map((i) => WEEKDAYS[i]).join(", "));
  const short = rt.days.map((d, i) => (d === "short" ? WEEKDAYS[i].toLowerCase() : "")).filter(Boolean);
  if (short.length) parts.push(`${short.join(", ")} ${short.length === 1 ? "curta" : "curtas"}`);
  const free = rt.days.map((d, i) => (d === "free" ? WEEKDAYS[i].toLowerCase() : "")).filter(Boolean);
  if (free.length) parts.push(`${free.join(", ")} ${free.length === 1 ? "livre" : "livres"}`);
  const off = rt.days.map((d, i) => (d === "off" ? WEEKDAYS[i].toLowerCase() : "")).filter(Boolean);
  if (off.length && full.length + short.length + free.length > 0 && off.length < 5) parts.push(`sem estudo à ${off.join(", à ")}`);
  if (off.length === 5) return "Sem dias de estudo";
  const o = routineOutings(rt);
  const outs = o.flatMap((p, i) => (p === "none" ? [] : [`${WEEKDAYS[i].toLowerCase()}${p === "morning" ? " de manhã" : p === "afternoon" ? " à tarde" : ""}`]));
  parts.push(outs.length ? `Ver Mundo à ${outs.join(", à ")}` : "sem Ver Mundo");
  const text = parts.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface RoutineItem {
  day_of_week: number;
  discipline: string;
  is_friday_world: boolean;
  time_slot: string;
  episode?: number;
}

/**
 * Aplica a semana da família a uma lista de blocos (esqueleto do plano,
 * atividades geradas ou blocos fixos do horário). A lista chega com a sexta
 * como dia de Ver Mundo (os blocos da sexta são o modelo de um dia de Ver Mundo):
 * - a sexta passa a ser um dia de estudo igual à segunda (sem o episódio de leitura);
 * - dias sem estudo saem; dias curtos ficam só com a manhã (antes das 10:42);
 * - dias livres ficam só com o bloco da manhã, o almoço e a leitura (P-29);
 * - P-31: em cada dia com Ver Mundo, essa parte do dia fica sem currículo e
 *   entram os blocos da Ver Mundo: o dia todo, como a sexta de sempre (com o
 *   registo e o encerramento); meio dia, só o bloco da saída.
 */
export function applyWeekRoutine<T extends RoutineItem>(
  items: T[],
  r: WeekRoutine | null | undefined,
  /** P-04: blocos que o dia curto não corta pela hora (crianças com tempo próprio: corta-os applyChildTime) */
  keepOnShort?: (i: T) => boolean,
): T[] {
  const days = r?.days ?? DEFAULT_ROUTINE.days;
  const o = routineOutings(r);
  const visitTemplate = items.filter((i) => i.day_of_week === 5);
  let out = items.filter((i) => i.day_of_week !== 5);
  if (days[4] !== "off") {
    const monday = items.filter((i) => i.day_of_week === 1 && i.discipline !== "reading");
    out = [
      ...out,
      ...monday.map((i) => {
        const { episode: _episode, ...rest } = i;
        return { ...rest, day_of_week: 5, is_friday_world: false } as T;
      }),
    ];
  }
  out = out.filter((i) => {
    const mode = days[i.day_of_week - 1] ?? "full";
    if (mode === "off") return false;
    const part = o[i.day_of_week - 1];
    const start = i.time_slot.slice(0, 5);
    if (part === "day") return false;
    if (part === "morning" && start < MORNING_END) return false;
    if (part === "afternoon" && start >= AFTERNOON_START) return false;
    if (mode === "short") return start < SHORT_DAY_CUTOFF || !!keepOnShort?.(i);
    if (mode === "free") return FREE_DAY_KEEP.has(i.discipline);
    return true;
  });
  for (const { day, part } of verMundoDays(r)) {
    if (days[day - 1] === "off") continue;
    const blocks = part === "day"
      ? visitTemplate
      : visitTemplate.filter((i) => i.is_friday_world).map((i) => ({ ...i, time_slot: HALF_DAY_SLOTS[part] }));
    out.push(...blocks.map((i) => ({ ...i, day_of_week: day })));
  }
  // Por criança (pela ordem em que chegaram), dia e hora, como o esqueleto de sempre
  const childOrder = new Map<string, number>();
  for (const i of items) {
    const c = (i as { child_id?: string }).child_id ?? "";
    if (!childOrder.has(c)) childOrder.set(c, childOrder.size);
  }
  const rank = (i: T) => childOrder.get((i as { child_id?: string }).child_id ?? "") ?? 0;
  return out
    .map((i, k) => ({ i, k }))
    .sort((a, b) => rank(a.i) - rank(b.i) || a.i.day_of_week - b.i.day_of_week || a.i.time_slot.localeCompare(b.i.time_slot) || a.k - b.k)
    .map(({ i }) => i);
}

/** Renumera os episódios de leitura que ficaram (1…N por criança). Devolve N. */
export function renumberEpisodes<T extends { child_id: string; day_of_week: number; episode?: number }>(items: T[]): number {
  const byChild = new Map<string, T[]>();
  for (const i of items) if (i.episode) (byChild.get(i.child_id) ?? byChild.set(i.child_id, []).get(i.child_id)!).push(i);
  let max = 0;
  for (const list of byChild.values()) {
    list.sort((a, b) => a.day_of_week - b.day_of_week).forEach((i, k) => { i.episode = k + 1; });
    max = Math.max(max, list.length);
  }
  return max;
}
