// Índices de manuais (I-01): a família escreve o índice do manual que usa e a
// app reparte as unidades pelas semanas do ano letivo.
//
// Fronteira (doc 10, INS-05): só orientação e calendarização — títulos das
// unidades e páginas. Nunca o conteúdo do manual, nem reescrito nem resumido.

export interface ManualEntry {
  title: string;
  /** Página onde a unidade começa (opcional) */
  page?: number;
  /** Já trabalhado: fica no índice, mas não volta a entrar no rumo */
  done?: boolean;
  /** Tema começado: retoma nesta página */
  from?: number;
  /** Tema onde vão agora, escolhido pela família (índices sem páginas, T-24) */
  current?: boolean;
  /** Modo "lição seguinte": o livro marca onde ficaram. É uma linha marcadora, sempre a última */
  next?: boolean;
}

/**
 * Modo "lição seguinte" (aprendido com o plano da F-01, 22 nov): a família
 * segue o livro pela ordem e o livro marca sozinho onde ficaram. Guarda-se como
 * uma única entrada marcadora, para não precisar de mudar a base de dados.
 */
export const NEXT_LESSON_ENTRIES: ManualEntry[] = [{ title: "Lição seguinte", next: true }];

/** Só "lição seguinte", sem índice. */
export function isNextLesson(entries: ManualEntry[]): boolean {
  return entries.length === 1 && entries[0].next === true;
}

/**
 * "Lição seguinte", com ou sem índice (I-16, 22 nov). Com índice, o índice e a
 * posição continuam a contar (rumo, ritmo do ano, fecho da semana) e a linha
 * marcadora fica no fim, para não mudar a posição das outras.
 */
export function hasNextLesson(entries: ManualEntry[]): boolean {
  return entries.some((e) => e.next === true);
}

/** As linhas do índice, sem a marcadora da "lição seguinte". */
export function indexEntries(entries: ManualEntry[]): ManualEntry[] {
  return entries.filter((e) => e.next !== true);
}

/** Índice (já marcado) + linha marcadora da "lição seguinte". */
export function withNextLesson(index: ManualEntry[]): ManualEntry[] {
  return [...indexEntries(index), { title: "Lição seguinte", next: true }];
}

/** Ritmo estimado: lições que faltam a dividir pelas semanas que faltam. */
export function lessonsPerWeek(remaining: number, weeksLeft: number): number {
  if (remaining <= 0) return 0;
  return Math.max(1, Math.ceil(remaining / Math.max(1, weeksLeft)));
}

export interface Manual {
  discipline: string;
  title: string;
  entries: ManualEntry[];
  /** Data (aaaa-mm-dd) a partir da qual o manual se reparte; sem data, desde o início do ano */
  start_date?: string | null;
}

/** Disciplinas a que se pode associar um manual (chaves do currículo). */
export const MANUAL_DISCIPLINES = ["portugues", "matematica", "estudo_do_meio", "ingles", "artes_visuais"] as const;

export const MAX_MANUAL_ENTRIES = 200;

/** Separador de temas na mesma linha: "Ditongos (p. 6) · Sons da letra r (p. 8)". */
const TOPIC_SEP = /\s+[·•|]\s+/;
const PAGE_ONLY = /^\(?\s*p(?:ágs?|ags?|p)?\.?\s*(\d{1,4})\s*\)?$/i;
const ENDS_WITH_PAGE = /(?:^|[\s(,;:–—-])\(?\s*p(?:ágs?|ags?|p)?\.?\s*\d{1,4}\s*\)?\s*$/i;

/**
 * Uma linha com vários temas, cada um com a sua página (índice copiado de um PDF
 * com a unidade inteira numa linha), parte-se num tema por linha, com a unidade
 * à frente: "Unidade 0: Ditongos (p. 6) · al, el, il (p. 7)" dá
 * "Unidade 0: Ditongos (p. 6)" e "Unidade 0 — al, el, il (p. 7)".
 * Só parte quando pelo menos dois pedaços têm página, para não estragar títulos
 * que usam "·" por outra razão.
 */
function splitTopics(line: string): string[] {
  const parts = line.split(TOPIC_SEP).map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return [line];
  const merged: string[] = [];
  for (const part of parts) {
    const pg = part.match(PAGE_ONLY);
    if (pg && merged.length) merged[merged.length - 1] += ` (p. ${pg[1]})`;
    else merged.push(part);
  }
  if (merged.length < 2 || merged.filter((x) => ENDS_WITH_PAGE.test(x)).length < 2) return [line];
  const group = merged[0].match(GROUP_RE)?.[1]?.trim();
  return merged.map((x, i) => (i === 0 || !group || GROUP_RE.test(x) ? x : `${group} — ${x}`));
}

function parseLine(raw: string): ManualEntry | null {
  let line = raw.replace(/\t/g, " ").trim().replace(/^[-•*·–—]+\s*/, "");
  if (!line) return null;
  let page: number | undefined;
  const m = line.match(/^(.*?)[\s.…·_,;:–—-]*(?:\(?\s*p(?:ágs?|ags?|p)?\.?\s*)?(\d{1,4})\s*\)?$/i);
  if (m && m[1].trim() && /\D/.test(m[1])) {
    // "Unidade 3" sozinha é um título, não "Unidade" na página 3
    const title = m[1].trim();
    const sep = line.slice(title.length, line.length - m[2].length);
    const looksLikePage = /[.…·_,;:–—-]|\bp/i.test(sep) || /\s{2,}/.test(sep);
    if (looksLikePage) {
      line = title;
      page = Number(m[2]);
    }
  }
  line = line.replace(/[\s.…·_(]+$/, "").trim();
  if (!line || !/\p{L}/u.test(line)) return null;
  return page ? { title: line, page } : { title: line };
}

/**
 * Lê um índice colado ou escrito à mão: uma unidade ou tema por linha, com a
 * página no fim se a família a quiser pôr ("Unidade 2 — Frações ..... 24",
 * "Frações, p. 24"). Linhas com vários temas separados por "·" partem-se.
 */
export function parseIndex(text: string): ManualEntry[] {
  const entries: ManualEntry[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const clean = raw.replace(/\t/g, " ").trim().replace(/^[-•*–—]+\s*/, "");
    for (const piece of splitTopics(clean)) {
      const e = parseLine(piece);
      if (e) entries.push(e);
      if (entries.length >= MAX_MANUAL_ENTRIES) return entries;
    }
  }
  return entries;
}

/**
 * Manuais guardados antes de 30 nov com uma unidade inteira numa linha (vários
 * temas separados por "·"): parte-os em temas ao ler, mantendo o que estava
 * feito. A próxima gravação guarda já os temas separados.
 */
export function splitStoredEntries(entries: ManualEntry[]): ManualEntry[] {
  if (!entries.some((e) => !e.next && TOPIC_SEP.test(e.title))) return entries;
  const out: ManualEntry[] = [];
  for (const e of entries) {
    if (e.next || !TOPIC_SEP.test(e.title)) {
      out.push(e);
      continue;
    }
    const subs = parseIndex(e.page ? `${e.title} · p. ${e.page}` : e.title);
    if (subs.length < 2) {
      out.push(e);
      continue;
    }
    if (e.done) {
      out.push(...subs.map((s) => ({ ...s, done: true })));
    } else if (e.current) {
      out.push(...subs.map((s, i) => (i === 0 ? { ...s, current: true } : s)));
    } else if (e.from && hasUsablePages(subs)) {
      const page = e.from - 1;
      out.push(...subs.map((s, i) => {
        const next = subs[i + 1]?.page;
        if (next !== undefined && next <= page + 1) return { ...s, done: true };
        if (s.page! <= page) return { ...s, from: page + 1 };
        return s;
      }));
    } else {
      out.push(...subs);
    }
    if (out.length >= MAX_MANUAL_ENTRIES) break;
  }
  return out.slice(0, MAX_MANUAL_ENTRIES);
}

/** Unidade de um tema ("Unidade 1 — Ordem alfabética") e o resto do título. */
export function topicGroup(title: string): { group: string | null; rest: string } {
  const m = title.match(GROUP_RE);
  if (!m) return { group: null, rest: title };
  const rest = title.slice(m[0].length).replace(/^[\s:–—-]+/, "").trim();
  return { group: m[1].trim().replace(/\s+/g, " "), rest: rest || title };
}

/**
 * Marca o que já foi feito até à página `page` (inclusive): os temas que acabam
 * antes ficam feitos e o tema onde estão retoma na página seguinte. Sem página,
 * ou sem páginas utilizáveis no índice, limpa as marcas.
 */
export function applyCurrentPage(entries: ManualEntry[], page: number | null): ManualEntry[] {
  const clean = entries.map(({ title, page: p }) => (p ? { title, page: p } : { title }));
  if (!page || page < 1 || !hasUsablePages(clean)) return clean;
  return clean.map((e, i) => {
    const next = clean[i + 1]?.page;
    if (next !== undefined && next <= page + 1) return { ...e, done: true };
    if (e.page! <= page) return { ...e, from: page + 1 };
    return e;
  });
}

/**
 * Índices sem páginas: os temas antes de `topic` (posição na lista) ficam
 * feitos e o tema escolhido fica marcado como "onde vão" (`current`), para a
 * escolha não se perder quando é o 1.º tema (T-24). Sem tema, limpa as marcas.
 */
export function applyCurrentTopic(entries: ManualEntry[], topic: number | null): ManualEntry[] {
  const clean = entries.map(({ title, page: p }) => (p ? { title, page: p } : { title }));
  if (topic === null || topic < 0 || topic >= clean.length) return clean;
  return clean.map((e, i) => (i < topic ? { ...e, done: true } : i === topic ? { ...e, current: true } : e));
}

/**
 * Tema onde vão: o escolhido pela família, se ainda não foi dado; senão o
 * primeiro tema por fazer, quando há temas feitos.
 */
export function currentTopicOf(entries: ManualEntry[]): number | null {
  const chosen = entries.findIndex((e) => e.current && !e.done);
  if (chosen !== -1) return chosen;
  if (!entries.some((e) => e.done)) return null;
  const i = entries.findIndex((e) => !e.done);
  return i === -1 ? null : i;
}

/**
 * "Já demos" (nota de 29 nov): as linhas em `doneLines` ficam dadas; as outras
 * voltam a contar desde o início do tema. Uma linha por dar mantém a página de
 * retoma e a marca de tema onde vão (T-24).
 */
export function applyDoneMarks(index: ManualEntry[], doneLines: Set<number>): ManualEntry[] {
  return index.map((e, i) => {
    const rest: ManualEntry = e.page ? { title: e.title, page: e.page } : { title: e.title };
    if (doneLines.has(i)) return { ...rest, done: true };
    const kept: ManualEntry = e.from && !e.done ? { ...rest, from: e.from } : rest;
    return e.current ? { ...kept, current: true } : kept;
  });
}

/** Página até onde já foram, lida das marcas guardadas (null se não houver). */
export function currentPageOf(entries: ManualEntry[]): number | null {
  const resumed = entries.find((e) => e.from);
  if (resumed) return resumed.from! - 1;
  const firstOpen = entries.find((e) => !e.done);
  if (!entries.some((e) => e.done)) return null;
  return firstOpen?.page ? firstOpen.page - 1 : null;
}

/**
 * Temas que ainda faltam, com a página de retoma no lugar da página de início.
 * `index` aponta para a linha original do índice.
 */
export function remainingEntries(entries: ManualEntry[]): { entry: ManualEntry; index: number }[] {
  return entries
    .map((e, index) => ({ entry: e.from ? { title: e.title, page: e.from } : { title: e.title, page: e.page }, index, done: e.done }))
    .filter((x) => !x.done)
    .map(({ entry, index }) => ({ entry: entry.page ? entry : { title: entry.title }, index }));
}

/** Volta a escrever o índice em texto, para o editar. */
export function formatIndex(entries: ManualEntry[]): string {
  return entries.map((e) => (e.page ? `${e.title} ... ${e.page}` : e.title)).join("\n");
}

/** As páginas servem para repartir? Todas presentes e sempre a crescer. */
export function hasUsablePages(entries: ManualEntry[]): boolean {
  return entries.length > 1 && entries.every((e, i) => !!e.page && (i === 0 || e.page! > entries[i - 1].page!));
}

export interface ManualSlice {
  entryIndex: number;
  title: string;
  /** Páginas a trabalhar nesta semana, quando o índice as tem */
  pageFrom?: number;
  pageTo?: number;
  /** Unidade repartida por várias semanas: parte N de M */
  part?: number;
  parts?: number;
}

/**
 * Reparte as unidades por `slots` semanas. Com páginas, cada unidade ocupa
 * semanas na proporção do seu tamanho; sem páginas, todas pesam o mesmo.
 * Cobre o manual todo: nenhuma unidade fica de fora e nenhuma semana vazia
 * quando há mais semanas do que unidades.
 */
export function distributeManual(entries: ManualEntry[], slots: number): ManualSlice[][] {
  const weeks: ManualSlice[][] = Array.from({ length: Math.max(slots, 0) }, () => []);
  if (entries.length === 0 || slots <= 0) return weeks;

  const paged = hasUsablePages(entries);
  // Tamanho de cada unidade; a última não tem "página seguinte": usa a média
  const sizes = entries.map((e, i) => (paged && i < entries.length - 1 ? entries[i + 1].page! - e.page! : 0));
  const avg = paged ? Math.max(1, Math.round(sizes.slice(0, -1).reduce((a, b) => a + b, 0) / (entries.length - 1))) : 1;
  const weights = paged ? sizes.map((s, i) => (i === entries.length - 1 ? avg : s)) : entries.map(() => 1);
  const total = weights.reduce((a, b) => a + b, 0);

  let acc = 0;
  entries.forEach((e, i) => {
    const start = (acc * slots) / total;
    acc += weights[i];
    const end = (acc * slots) / total;
    const clamp = (n: number) => Math.max(0, Math.min(slots - 1, n));
    // Uma unidade que cabe numa semana não se parte em duas
    const short = end - start <= 1;
    const first = clamp(short ? Math.floor((start + end) / 2) : Math.round(start));
    const last = short ? first : Math.max(first, clamp(Math.round(end) - 1));
    const parts = last - first + 1;
    for (let w = first; w <= last; w++) {
      const slice: ManualSlice = { entryIndex: i, title: e.title };
      if (parts > 1) {
        slice.part = w - first + 1;
        slice.parts = parts;
      }
      if (paged) {
        const from = e.page!;
        const size = weights[i];
        slice.pageFrom = from + Math.floor(((w - first) * size) / parts);
        slice.pageTo = Math.max(slice.pageFrom, from + Math.floor(((w - first + 1) * size) / parts) - 1);
      }
      weeks[w].push(slice);
    }
  });
  return weeks;
}

/** Texto de uma fatia: "Frações (pp. 24–27) · parte 1 de 2". */
export function sliceLabel(s: ManualSlice): string {
  const pages = s.pageFrom
    ? s.pageTo && s.pageTo > s.pageFrom ? ` (pp. ${s.pageFrom}–${s.pageTo})` : ` (p. ${s.pageFrom})`
    : "";
  const part = s.parts ? ` · parte ${s.part} de ${s.parts}` : "";
  return `${s.title}${pages}${part}`;
}

const GROUP_RE = /^\s*((?:unidade|cap[ií]tulo|cap\.?|m[oó]dulo|bloco|parte|li[cç][aã]o|semana)\s*\d+)/i;

/**
 * Quantas unidades diferentes há no índice, quando as linhas são temas dentro
 * de unidades ("Unidade 1 — Números até 20", "Unidade 1 — Contar de 2 em 2").
 * 0 quando as linhas não indicam a unidade.
 */
export function countGroups(entries: ManualEntry[]): number {
  const groups = new Set<string>();
  for (const e of entries) {
    const m = e.title.match(GROUP_RE);
    if (m) groups.add(m[1].toLowerCase().replace(/\s+/g, " "));
  }
  return groups.size;
}
