// Plano essencial (P-27, aprovado pelo Elton a 26 nov).
//
// O plano tinha 5 atividades por criança por dia, cerca de 2 horas e meia
// guiadas pelo adulto, e "ainda não houve um único dia em que tenha
// conseguido fazer tudo". Passa a ter:
//   - um núcleo de 3 atividades por dia (Português, Matemática e a da manhã
//     que roda: Estudo do Meio, Projeto…);
//   - a leitura em família em 3 dias (sai a de terça);
//   - o bloco da tarde marcado "Se houver tempo";
//   - a duração de cada atividade pela idade (regra prática de 2 a 3 minutos
//     por ano de idade nas tarefas guiadas pelo adulto);
//   - o horário sem horas por omissão: a família segue a ordem dos blocos e
//     põe as horas se quiser (opção em "A vossa semana").
import { routineOutings, summerFactor, type WeekRoutine } from "./familyRoutine";

/** Prefixo do título das atividades opcionais (vai para a base de dados com o título). */
export const OPTIONAL_PREFIX = "Se houver tempo · ";
/**
 * P-28: semana difícil (regra do plano da F-01: "se a semana correr mal, só as
 * orações e a leitura; não é uma semana falhada"). O resto da semana fica com
 * este prefixo: não conta para "Em dia" e desfaz-se sem mexer no que já era
 * "se houver tempo".
 */
export const LIGHT_WEEK_PREFIX = "Semana leve · ";

/** Começam a esta hora (ou depois) os blocos da tarde, que passam a opcionais. */
const AFTERNOON = "14:00";

/** Dia da leitura que sai (terça): ficam três histórias por semana. */
const READING_DAY_OFF = 2;

/** Minutos de uma atividade guiada pelo adulto, pela idade. */
export function targetMinutes(schoolYear: string): number {
  const y = schoolYear.toLowerCase();
  if (y.startsWith("pré")) {
    if (y.includes("3 anos")) return 8;
    if (y.includes("4 anos")) return 10;
    return 12;
  }
  const n = parseInt(y, 10);
  if (n <= 1) return 15;
  if (n === 2) return 18;
  if (n === 3) return 20;
  if (n === 4) return 25;
  return 30;
}

export const durationLabel = (schoolYear: string, daily: DailyMinutes | null = null) => `cerca de ${activityMinutes(schoolYear, daily)} min`;

// ─── P-04: tempo de estudo por criança e verão ────────────────────────────────
// Cada criança pode ter "Quanto tempo de estudo por dia?" (ficha da criança) e
// a família pode ter "No verão, menos tempo?" (A nossa semana). Sem escolha e
// sem verão, o plano fica exatamente como antes (teste p04Regressao).
//   - blocos por dia: 30 min → 2; 1 h → 3 (o essencial de sempre); 2 h → 4; 3 h → 5;
//   - dias curtos: metade (arredondada para cima);
//   - verão: os blocos descem pela percentagem (arredondando para cima, nunca menos de 1);
//   - os blocos fixos, a Ver Mundo e a leitura em família não contam.

export type DailyMinutes = 30 | 60 | 120 | 180;

export const DAILY_MINUTES_OPTIONS: { value: DailyMinutes; label: string }[] = [
  { value: 30, label: "Cerca de 30 min" },
  { value: 60, label: "Cerca de 1 h" },
  { value: 120, label: "Cerca de 2 h" },
  { value: 180, label: "3 h ou mais" },
];

const BLOCKS_BY_MINUTES: Record<DailyMinutes, number> = { 30: 2, 60: 3, 120: 4, 180: 5 };
/** Blocos de um dia completo sem escolha (o plano essencial, P-27). */
export const DEFAULT_BLOCKS = 3;

/** Os minutos por dia guardados na ficha (children.daily_minutes); outro valor qualquer = sem escolha. */
export function childDailyMinutes(child: unknown): DailyMinutes | null {
  const v = child && typeof child === "object" ? (child as { daily_minutes?: unknown }).daily_minutes : null;
  return v === 30 || v === 60 || v === 120 || v === 180 ? v : null;
}

/**
 * Minutos de cada atividade guiada: sem escolha (ou 1 h), pela idade, como
 * antes; com escolha, o tempo do dia repartido pelos blocos (30 min → 15,
 * 2 h → 30, 3 h → 35), nunca mais do dobro do tempo de atenção da idade.
 */
export function activityMinutes(schoolYear: string, daily: DailyMinutes | null = null): number {
  const base = targetMinutes(schoolYear);
  if (daily === null || daily === 60) return base;
  const even = Math.round(daily / BLOCKS_BY_MINUTES[daily] / 5) * 5;
  return Math.min(even, base * 2);
}

/** Blocos num dia: pela escolha, pelo verão (fator) e pelo dia curto. */
export function blocksPerDay(daily: DailyMinutes | null, factor: number | null, short: boolean): number {
  let n = BLOCKS_BY_MINUTES[daily ?? 60];
  if (factor !== null) n = Math.max(1, Math.ceil(n * factor - 1e-9));
  if (short) n = Math.max(1, Math.ceil(n / 2));
  return n;
}

/** Por criança com tempo próprio: os blocos de cada dia (null = como antes) e se tem o bloco a mais (3 h). */
export type ChildTimeLimits = Map<string, { days: (number | null)[]; extra: boolean }>;

/**
 * Os limites da semana. Fica de fora quem não escolheu (ou escolheu 1 h) nos
 * dias fora do verão. Os dias livres, sem estudo ou com Ver Mundo o dia todo
 * ficam sempre como antes.
 */
export function childTimeLimits(
  children: { id: string }[],
  routine: WeekRoutine | null | undefined,
  weekStart: string | null | undefined,
): ChildTimeLimits {
  const out: ChildTimeLimits = new Map();
  const outings = routineOutings(routine);
  for (const c of children) {
    const daily = childDailyMinutes(c);
    const days = [0, 1, 2, 3, 4].map((d) => {
      const mode = routine?.days[d] ?? "full";
      if (mode === "off" || mode === "free" || outings[d] === "day") return null;
      const factor = weekStart ? summerFactor(routine, weekStart, d) : null;
      if ((daily === null || daily === 60) && factor === null) return null;
      return blocksPerDay(daily, factor, mode === "short");
    });
    if (days.some((n) => n !== null)) out.set(c.id, { days, extra: daily === 180 });
  }
  return out;
}

const limitFor = (limits: ChildTimeLimits, child: string | undefined, day: number) =>
  limits.get(child ?? "")?.days[day - 1] ?? null;

/** Disciplinas que não são blocos da criança (a leitura é da família). */
const NOT_A_BLOCK = new Set(["reading", "world_visit", "ritual", "lunch", "break", "transition", "practical_life", "meditation"]);

interface ChildSlot extends SlotItem { child_id?: string; extra?: boolean }

const isBlock = (i: ChildSlot) => !i.is_fixed && !i.is_friday_world && !NOT_A_BLOCK.has(i.discipline);

/**
 * Para applyWeekRoutine: um bloco desta criança e deste dia não é cortado
 * pela regra do dia curto (o corte faz-se em applyChildTime, pelo número de blocos).
 */
export function keepOnShortDay(limits: ChildTimeLimits) {
  return (i: ChildSlot) => isBlock(i) && limitFor(limits, i.child_id, i.day_of_week) !== null;
}

/**
 * Aplica o tempo de cada criança: fica com os primeiros N blocos do dia (pela
 * hora) e tira os outros; o bloco a mais (extra) só conta com 3 h. Sem
 * limites, só tira os blocos extra: o plano fica como antes.
 */
export function applyChildTime<T extends ChildSlot>(items: T[], limits: ChildTimeLimits): T[] {
  const drop = new Set<T>();
  const groups = new Map<string, T[]>();
  for (const i of items) {
    const n = limitFor(limits, i.child_id, i.day_of_week);
    if (n === null) { if (i.extra) drop.add(i); continue; }
    if (!isBlock(i)) continue;
    if (i.extra && !limits.get(i.child_id ?? "")!.extra) { drop.add(i); continue; }
    const key = `${i.child_id}|${i.day_of_week}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(i);
  }
  for (const list of groups.values()) {
    const n = limitFor(limits, list[0].child_id, list[0].day_of_week)!;
    const keep = new Set([...list].sort((a, b) => a.time_slot.localeCompare(b.time_slot)).slice(0, n));
    for (const i of list) if (!keep.has(i)) drop.add(i);
  }
  return items.filter((i) => !drop.has(i)).map((i) => {
    if (!("extra" in i)) return i;
    const { extra: _extra, ...rest } = i;
    return rest as T;
  });
}

/** Os blocos de uma criança com tempo próprio contam todos (não ficam "se houver tempo"). */
export function coreForChildTime(limits: ChildTimeLimits) {
  return (i: { child_id?: string; day_of_week: number }) => limitFor(limits, i.child_id, i.day_of_week) !== null;
}

interface SlotItem {
  day_of_week: number;
  time_slot: string;
  discipline: string;
  is_friday_world?: boolean;
  is_fixed?: boolean;
}

/** É um bloco opcional? A tarde dos dias de estudo, menos a leitura e os dias de Ver Mundo o dia todo. */
export function isOptionalSlot(item: SlotItem, routine: WeekRoutine | null, isCore?: (i: SlotItem & { child_id?: string }) => boolean): boolean {
  if (item.is_fixed || item.is_friday_world || item.discipline === "reading") return false;
  if (isCore?.(item)) return false;
  if (routineOutings(routine)[item.day_of_week - 1] === "day") return false;
  return item.time_slot.slice(0, 5) >= AFTERNOON;
}

export const isOptional = (item: { title: string }) =>
  item.title.startsWith(OPTIONAL_PREFIX) || item.title.startsWith(LIGHT_WEEK_PREFIX);
export const stripOptional = (title: string): string =>
  title.startsWith(LIGHT_WEEK_PREFIX) ? stripOptional(title.slice(LIGHT_WEEK_PREFIX.length))
  : title.startsWith(OPTIONAL_PREFIX) ? title.slice(OPTIONAL_PREFIX.length) : title;

/** P-28: o que muda (id e título novo) para pôr a semana leve a partir de um dia, ou para a desfazer. */
export function lightWeekChanges<T extends { id: string; title: string; discipline: string | null; day_of_week: number; is_friday_world?: boolean | null }>(
  items: T[], fromDay: number, on: boolean,
): { id: string; title: string }[] {
  if (!on) {
    return items.filter((i) => i.title.startsWith(LIGHT_WEEK_PREFIX)).map((i) => ({ id: i.id, title: i.title.slice(LIGHT_WEEK_PREFIX.length) }));
  }
  return items
    .filter((i) => i.day_of_week >= fromDay && i.discipline !== "reading" && !i.is_friday_world && !isOptional(i))
    .map((i) => ({ id: i.id, title: LIGHT_WEEK_PREFIX + i.title }));
}

/** P-28: a semana está leve? (algum item com o prefixo) */
export const isLightWeek = (items: { title: string }[]) => items.some((i) => i.title.startsWith(LIGHT_WEEK_PREFIX));

/** Marca no título as atividades opcionais (idempotente). */
export function markOptional<T extends SlotItem & { title: string }>(items: T[], routine: WeekRoutine | null, isCore?: (i: SlotItem & { child_id?: string }) => boolean): T[] {
  return items.map((i) =>
    isOptionalSlot(i, routine, isCore) && !isOptional(i) ? { ...i, title: OPTIONAL_PREFIX + i.title } : i,
  );
}

/** Tira a leitura de terça (fica em família, três vezes por semana). */
export function dropReadingDay<T extends SlotItem>(items: T[], routine?: WeekRoutine | null): T[] {
  // P-29: num dia livre a leitura fica (é o que o dia tem)
  if (routine && routine.days[READING_DAY_OFF - 1] === "free") return items;
  return items.filter((i) => !(i.discipline === "reading" && i.day_of_week === READING_DAY_OFF));
}

/** O que aparece onde estava a hora: a hora (se a família as quer) ou a duração. */
export function slotText(item: SlotItem & { title: string }, schoolYear: string | undefined, hours: boolean, daily: DailyMinutes | null = null): string {
  if (hours) return item.time_slot;
  if (isOptional(item)) return "se houver tempo";
  if (item.is_fixed || item.is_friday_world || !schoolYear) return "";
  return durationLabel(schoolYear, daily);
}
