// Financinhas · importação do histórico (aulas feitas antes da app)
//
// O histórico real tem dados de crianças: NUNCA entra no repositório. Entra
// pela própria app: o adulto cola o JSON (formato FIN_ARQ_Historico_Aulas.json,
// o do script de importação ou outro ficheiro de histórico de aulas), escolhe a
// que criança corresponde cada identificador e vê a lista antes de gravar.
// - Salta as aulas que já existem (mesma criança + título + data).
// - I-43: a mesma aula (mesmo título) noutra data pergunta se é para substituir.
// - I-42: os níveis entram como propostas, aceites uma a uma ou todas.
// - I-41: os sinais "o que observar" entram como sinais por confirmar.
// - I-39: aceita as crianças numa lista ({ criancas: [{ key, aulas, fotografia, sinais }] })
//   e as aulas numa lista no topo ({ aulas: [...], niveis: {...} }).

import { SKILL_CODES } from "./catalog.ts";
import { normalizeMode } from "./engine.ts";

export interface ImportedLesson {
  source_key: string; // identificador da criança no ficheiro (ex.: "C1")
  title: string;
  given_on: string | null;
  track_session: number | null;
  theme_numbers: number[];
  skill_codes: string[];
  discovery_mode: string | null;
  protagonist: string | null;
  universe: string | null;
  notebook_prompt: string | null;
  quiz_md: string | null;
  activities_md: string | null;
  challenge_md: string | null;
  adult_guide_md: string | null;
  tracking_md: string | null;
  content_md: string | null;
  notes: string | null;
}

export interface ImportedLevel {
  source_key: string;
  skill_code: string;
  level: number;
  observed_on: string | null;
  note: string | null;
}

/** I-41: um sinal "o que observar" de uma aula antiga (fica por confirmar). */
export interface ImportedSignal {
  source_key: string;
  skill_code: string;
  /** Nível a que sobe se se confirmar (null: o seguinte ao atual) */
  target_level: number | null;
  description: string;
  /** Título ou data da aula a que pertence (para o ligar) */
  lesson_ref: string | null;
}

export interface ImportBundle {
  lessons: ImportedLesson[];
  levels: ImportedLevel[];
  signals: ImportedSignal[];
  /** Identificadores de criança encontrados (para o adulto associar). */
  keys: string[];
  warnings: string[];
}

type Obj = Record<string, unknown>;
const s = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : typeof v === "number" ? String(v) : null);
const pick = (o: Obj, ...keys: string[]) => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
  return undefined;
};

function toDate(v: unknown): string | null {
  const t = s(v);
  if (!t) return null;
  const m = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function toList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x));
  const t = s(v);
  return t ? t.split(/[,;+·/]|\s+e\s+/).map((x) => x.trim()).filter(Boolean) : [];
}

export function toSkills(v: unknown): string[] {
  const out: string[] = [];
  for (const item of toList(v)) {
    for (const m of item.toUpperCase().matchAll(/\b(CP|AD[1-3]|DC[1-4]|CS[1-4]|VL[1-5]|RH[1-4]|GP[1-5])\b/g)) {
      if (SKILL_CODES.includes(m[1]) && !out.includes(m[1])) out.push(m[1]);
    }
  }
  return out;
}

export function toThemes(v: unknown): number[] {
  const nums = toList(v).flatMap((x) => [...x.matchAll(/(\d{1,2})/g)].map((m) => Number(m[1])));
  return [...new Set(nums.filter((n) => n >= 1 && n <= 23))];
}

export function toSession(v: unknown): number | null {
  const t = s(v);
  if (!t) return null;
  const m = t.match(/(\d{1,2})/);
  const n = m ? Number(m[1]) : NaN;
  return n >= 1 && n <= 12 ? n : null;
}

const NOT_GIVEN = ["planeada", "planeado", "por_dar", "por dar", "planned"];

function lessonFrom(o: Obj, fallbackKey: string): ImportedLesson | null {
  const title = s(pick(o, "titulo", "title", "nome"));
  if (!title) return null;
  const status = (s(pick(o, "estado", "status")) ?? "").toLowerCase();
  return {
    source_key: s(pick(o, "crianca", "criança", "child", "child_key")) ?? fallbackKey,
    title,
    given_on: NOT_GIVEN.includes(status) ? null : toDate(pick(o, "data_dada", "given_on", "data", "date")),
    track_session: toSession(pick(o, "sessao_trilho", "track_session", "sessao")),
    theme_numbers: toThemes(pick(o, "temas", "tema", "theme_numbers", "themes")),
    skill_codes: [...new Set([...toSkills(pick(o, "skills_alvo", "skill_codes", "skills")), ...toSkills(pick(o, "reforco", "reinforce"))])],
    discovery_mode: normalizeMode(s(pick(o, "modo_descoberta", "discovery_mode", "modo", "mode"))),
    protagonist: s(pick(o, "protagonista", "protagonist")),
    universe: s(pick(o, "universo", "interesse", "universe", "interest")),
    notebook_prompt: s(pick(o, "prompt_apresentacao", "notebook_prompt", "prompt")),
    quiz_md: s(pick(o, "quiz_md", "quiz")),
    activities_md: s(pick(o, "atividades_md", "activities_md", "atividades")),
    challenge_md: s(pick(o, "desafio_md", "challenge_md", "desafio")),
    adult_guide_md: s(pick(o, "guia_adulto_md", "adult_guide_md", "guia_adulto")),
    tracking_md: s(pick(o, "tracking_md", "tracking", "o_que_observar")),
    content_md: s(pick(o, "conteudo_md", "content_md", "conteudo")),
    notes: s(pick(o, "notas", "notes")),
  };
}

function levelsFrom(raw: unknown, key: string, defaultDate: string | null, warnings: string[]): ImportedLevel[] {
  const out: ImportedLevel[] = [];
  const push = (code: unknown, lvl: unknown, date: unknown, note: unknown) => {
    const c = toSkills(code)[0];
    const n = Number(typeof lvl === "string" ? lvl.match(/[1-4]/)?.[0] : lvl);
    if (!c || !(n >= 1 && n <= 4)) {
      if (code !== undefined) warnings.push(`Nível ignorado (${key}): ${String(code)} = ${String(lvl)}`);
      return;
    }
    out.push({ source_key: key, skill_code: c, level: n, observed_on: toDate(date) ?? defaultDate, note: s(note) });
  };
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const o = (item ?? {}) as Obj;
      push(pick(o, "skill", "codigo", "skill_code", "code"), pick(o, "nivel", "level"), pick(o, "data", "observed_on"), pick(o, "nota", "note"));
    }
  } else if (raw && typeof raw === "object") {
    const o = raw as Obj;
    const date = pick(o, "data", "data_fotografia", "observed_on", "date") ?? defaultDate;
    // Os níveis podem vir diretos ({ CP: 2, … }) ou dentro de "niveis", "levels" ou "skills"
    // (o FIN_ARQ_Historico_Aulas.json usa { data, fonte, skills: { CP: { nivel, … } } };
    // o do script usa { date, levels: { CP: 2 }, notes: { CP: "…" } }).
    const inner = (o.niveis ?? o.levels ?? o.skills ?? o) as Obj;
    const notes = (o.notas ?? o.notes) as Obj | undefined;
    const noteOf = (code: string) => (notes && typeof notes === "object" ? notes[code] : undefined);
    for (const [code, v] of Object.entries(inner)) {
      if (["data", "date", "data_fotografia", "observed_on", "fonte", "notas", "notes", "skills"].includes(code)) continue;
      if (v && typeof v === "object") {
        const vo = v as Obj;
        push(code, pick(vo, "nivel", "level"), pick(vo, "data", "observed_on") ?? date, pick(vo, "nota", "note") ?? noteOf(code));
      } else {
        push(code, v, date, noteOf(code));
      }
    }
  }
  return out;
}

/** "AD3 sobe a 3 se nomear sozinho…" → código e nível (o resto fica como descrição). */
function signalFromText(text: string, key: string, lessonRef: string | null): ImportedSignal | null {
  const code = toSkills(text)[0];
  if (!code) return null;
  const m = text.match(/(?:sobe\s+(?:a|ao|para(?:\s+o)?)(?:\s+n[ií]vel)?|→|->)\s*([1-4])/i);
  return { source_key: key, skill_code: code, target_level: m ? Number(m[1]) : null, description: text.trim(), lesson_ref: lessonRef };
}

function signalsFrom(raw: unknown, key: string, lessonRef: string | null, warnings: string[]): ImportedSignal[] {
  const out: ImportedSignal[] = [];
  const list = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/\n|;/) : [];
  for (const item of list) {
    if (typeof item === "string") {
      if (!item.trim()) continue;
      const sig = signalFromText(item, key, lessonRef);
      if (sig) out.push(sig);
      else warnings.push(`Sinal sem competência (${key}): "${item.trim().slice(0, 60)}"`);
      continue;
    }
    const o = (item ?? {}) as Obj;
    const code = toSkills(pick(o, "skill", "skill_code", "codigo", "competencia"))[0];
    const description = s(pick(o, "description", "descricao", "descrição", "texto", "sinal"));
    if (!code || !description) {
      warnings.push(`Sinal ignorado (${key}): falta a competência ou a descrição.`);
      continue;
    }
    const t = Number(pick(o, "target", "target_level", "nivel_alvo", "nivel"));
    out.push({
      source_key: key, skill_code: code, description,
      target_level: t >= 1 && t <= 4 ? t : (signalFromText(description, key, null)?.target_level ?? null),
      lesson_ref: s(pick(o, "lesson", "aula", "lesson_ref")) ?? lessonRef,
    });
  }
  return out;
}

const CHILD_KEY_FIELDS = ["key", "chave", "id", "codigo", "código", "crianca", "criança", "child"];
const isChildEntry = (o: Obj) =>
  pick(o, "titulo", "title", "nome") === undefined &&
  CHILD_KEY_FIELDS.some((k) => typeof o[k] === "string" || typeof o[k] === "number") &&
  ["aulas", "lessons", "historico", "fotografia", "niveis", "levels", "sinais"].some((k) => o[k] !== undefined);

/** Lê o JSON colado pelo adulto. Lança erro com mensagem legível se não der. */
export function parseImport(text: string): ImportBundle {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("O texto colado não é JSON válido.");
  }
  if (!raw || typeof raw !== "object") throw new Error("O ficheiro não tem a lista de aulas.");
  const warnings: string[] = [];
  const root = (Array.isArray(raw) ? { aulas: raw } : raw) as Obj;

  // A lista de aulas pode estar na raiz ("aulas", "lessons", "historico") ou mais abaixo,
  // por exemplo agrupada por criança: { "criancas": { "C1": { "aulas": [ … ] } } }.
  // Nesse caso o identificador da criança é a chave onde a lista foi encontrada.
  const lessons: ImportedLesson[] = [];
  const levels: ImportedLevel[] = [];
  const signals: ImportedSignal[] = [];
  let found = 0;
  const visit = (node: unknown, key: string, depth: number) => {
    if (!node || typeof node !== "object" || depth > 4) return;
    if (Array.isArray(node)) {
      const objs = node.filter((x) => x && typeof x === "object" && !Array.isArray(x)) as Obj[];
      // I-39: crianças numa lista ({ criancas: [{ key: "c1", aulas: [...] }] })
      if (objs.length && objs.every(isChildEntry)) {
        for (const o of objs) {
          const k = s(pick(o, ...CHILD_KEY_FIELDS)) ?? key;
          visit(o, k, depth + 1);
        }
        return;
      }
      if (objs.length && objs.some((o) => pick(o, "titulo", "title", "nome") !== undefined)) {
        objs.forEach((o, i) => {
          found++;
          const l = lessonFrom(o, key);
          if (!l) { warnings.push(`Aula ${i + 1} sem título: ignorada.`); return; }
          lessons.push(l);
          // I-41: "o que observar" da própria aula
          const obs = pick(o, "sinais", "o_que_observar_sinais", "signals");
          if (obs !== undefined) signals.push(...signalsFrom(obs, l.source_key, l.given_on ?? l.title, warnings));
        });
      }
      return;
    }
    const obj = node as Obj;
    // Níveis e sinais ao nível de uma criança (formato do script)
    if (key !== "?" && depth > 0) {
      const foto = pick(obj, "fotografia", "niveis", "levels");
      if (foto && typeof foto === "object" && !Array.isArray(foto)) levels.push(...levelsFrom(foto, key, null, warnings));
      else if (Array.isArray(foto)) levels.push(...levelsFrom(foto, key, null, warnings));
      const sinais = pick(obj, "sinais", "signals");
      if (sinais !== undefined) signals.push(...signalsFrom(sinais, key, null, warnings));
    }
    for (const [k, v] of Object.entries(obj)) {
      if (["niveis", "levels", "mapa_criancas", "fotografia", "sinais", "signals", "profile", "perfil"].includes(k)) continue;
      const isList = ["aulas", "lessons", "historico"].includes(k);
      visit(v, isList ? key : k, depth + 1);
    }
  };
  visit(root, "?", 0);

  const niveis = pick(root, "niveis", "levels");
  if (niveis && typeof niveis === "object" && !Array.isArray(niveis)) {
    for (const [key, v] of Object.entries(niveis as Obj)) levels.push(...levelsFrom(v, key, toDate(pick(root, "data_fotografia")), warnings));
  }

  if (found === 0 && levels.length === 0 && signals.length === 0) {
    const fields = Object.keys(root).slice(0, 8).map((k) => `"${k}"`).join(", ");
    throw new Error(
      `Não encontrei aulas nem níveis neste ficheiro. Procurei uma lista de aulas com "titulo". ` +
      `Campos encontrados no topo: ${fields || "nenhum"}. Confirma que colaste o ficheiro do histórico completo.`,
    );
  }

  const keys = [...new Set([...lessons.map((l) => l.source_key), ...levels.map((l) => l.source_key), ...signals.map((x) => x.source_key)])];
  return { lessons, levels, signals, keys, warnings };
}

export const dedupKey = (childId: string, title: string, date: string | null) =>
  `${childId}|${title.trim().toLowerCase()}|${date ?? ""}`;

export type PlannedLesson = ImportedLesson & { child_id: string };
export type PlannedLevel = ImportedLevel & { child_id: string };
export type PlannedSignal = ImportedSignal & { child_id: string };

/** I-43: a mesma aula (mesma criança e título) já existe noutra data. */
export interface LessonConflict {
  lesson: PlannedLesson;
  existing: { id: string; given_on: string | null };
}

export interface ImportPlan {
  lessons: PlannedLesson[];
  /** I-42: propostas; só entram as que o adulto aceitar */
  levels: PlannedLevel[];
  /** I-41: entram como sinais por confirmar */
  signals: PlannedSignal[];
  conflicts: LessonConflict[];
  skipped: number;
}

const sameTitle = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/** Aulas a inserir para cada criança, sem as que já existem. */
export function planImport(
  bundle: ImportBundle,
  mapping: Record<string, string | null>, // source_key → child_id (null = não importar)
  existing: { id?: string; child_id: string; title: string | null; given_on: string | null }[],
  existingSignals: { child_id: string; skill_code: string; description: string; status?: string }[] = [],
): ImportPlan {
  const seen = new Set(existing.map((e) => dedupKey(e.child_id, e.title ?? "", e.given_on)));
  let skipped = 0;
  const lessons: PlannedLesson[] = [];
  const conflicts: LessonConflict[] = [];
  for (const l of bundle.lessons) {
    const child = mapping[l.source_key];
    if (!child) continue;
    const k = dedupKey(child, l.title, l.given_on);
    if (seen.has(k)) { skipped++; continue; }
    seen.add(k);
    // I-43: mesmo título, outra data → perguntar (não duplicar sem querer)
    const other = existing.find((e) => e.id && e.child_id === child && sameTitle(e.title, l.title) && e.given_on !== l.given_on);
    if (other) { conflicts.push({ lesson: { ...l, child_id: child }, existing: { id: other.id!, given_on: other.given_on } }); continue; }
    lessons.push({ ...l, child_id: child });
  }
  const levels = bundle.levels
    .filter((l) => mapping[l.source_key])
    .map((l) => ({ ...l, child_id: mapping[l.source_key]! }));
  const pending = new Set(existingSignals
    .filter((x) => !x.status || x.status === "pendente")
    .map((x) => `${x.child_id}|${x.skill_code}|${x.description.trim().toLowerCase()}`));
  const signals: PlannedSignal[] = [];
  for (const x of bundle.signals ?? []) {
    const child = mapping[x.source_key];
    if (!child) continue;
    const k = `${child}|${x.skill_code}|${x.description.trim().toLowerCase()}`;
    if (pending.has(k)) continue;
    pending.add(k);
    signals.push({ ...x, child_id: child });
  }
  return { lessons, levels, signals, conflicts, skipped };
}

/** I-41: a aula (do ficheiro ou já guardada) a que um sinal pertence, pelo título ou pela data. */
export function lessonForSignal<T extends { child_id: string; title: string | null; given_on: string | null }>(
  sig: { child_id: string; lesson_ref: string | null },
  lessons: T[],
): T | undefined {
  if (!sig.lesson_ref) return undefined;
  const ref = sig.lesson_ref.trim();
  const date = toDate(ref);
  const mine = lessons.filter((l) => l.child_id === sig.child_id);
  return mine.find((l) => sameTitle(l.title, ref)) ?? (date ? mine.find((l) => l.given_on === date) : undefined);
}

/** I-44: um ficheiro mínimo que a importação aceita (crianças numa lista, como o do script). */
export const EXEMPLO_IMPORTACAO = {
  _nota: "Exemplo mínimo. Troquem os dados pelos vossos; os identificadores (C1, C2) associam-se às crianças na app.",
  criancas: [
    {
      key: "C1",
      fotografia: { date: "2026-09-01", levels: { CP: 2, AD1: 1 }, notes: { CP: "Conta moedas até 2 euros." } },
      aulas: [
        {
          title: "A banca de limonada",
          date: "2026-09-15",
          status: "dada",
          track_session: 1,
          themes: [1],
          skills: ["CP", "AD1"],
          mode: "MD2",
          protagonist: "A Tartaruga Tita",
          universe: "animais",
          notes: "Correu bem.",
        },
        { title: "Poupar para a bicicleta", status: "planeada", skills: ["AD2"] },
      ],
      sinais: [
        { skill: "AD1", target: 2, description: "Escolhe entre duas coisas e explica porquê.", lesson: "A banca de limonada" },
      ],
    },
  ],
};

