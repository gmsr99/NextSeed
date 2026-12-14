// P-54 (nota do Elton, até 11 dez): nas disciplinas com manual, as atividades
// nascem do tema do índice dessa semana, pela ordem, a partir de "Onde vão
// neste manual?" (I-16; a repartição está em annualPlan.buildAnnualPlan). Aqui:
//  1. cada bloco da semana dessa disciplina recebe o seu tema, pela ordem do
//     índice (vários manuais na mesma disciplina: cada um com o seu índice);
//  2. depois da resposta da IA, confirma-se que cada atividade segue o seu tema
//     (uma palavra do tema ou a página); as que fugirem pedem-se outra vez, só
//     esses blocos (como no T-26).
// Sem rede (testado no vitest).

/** Disciplinas do plano → chaves do currículo e dos manuais */
export const PLAN_TO_GC: Record<string, string> = {
  language: "portugues", math: "matematica", world: "estudo_do_meio", english: "ingles", expression: "artes_visuais",
};

export interface ManualTopic {
  manual: string;
  /** o tema como está no índice (sem as páginas nem "parte N de M") */
  topic: string;
  /** "página 34" ou "páginas 34 a 36", quando o índice tem páginas */
  pages: string | null;
  firstPage: number | null;
  nextLesson: boolean;
}

const LINE_RE = /^\[manual «(.+?)»\]\s*(.*)$/;

/** Lê as linhas "[manual «Título»] Tema (pp. 24–27) · parte 1 de 2" do pedido. */
export function parseManualLine(line: string): ManualTopic | null {
  const m = LINE_RE.exec(line.trim());
  if (!m) return null;
  let rest = m[2].trim();
  // "Título do manual: tema" quando há vários manuais na disciplina
  if (rest.startsWith(`${m[1]}: `)) rest = rest.slice(m[1].length + 2);
  const nextLesson = /^lição seguinte/i.test(rest);
  rest = rest.replace(/^lição seguinte\s*(·\s*)?/i, "");
  rest = rest.replace(/\s*·\s*parte \d+ de \d+\s*$/i, "");
  let pages: string | null = null;
  let firstPage: number | null = null;
  const pp = /\s*\((pp?)\.\s*(\d+)(?:[–-](\d+))?\)\s*$/.exec(rest);
  if (pp) {
    firstPage = Number(pp[2]);
    pages = pp[3] ? `páginas ${pp[2]} a ${pp[3]}` : `página ${pp[2]}`;
    rest = rest.slice(0, pp.index).trim();
  }
  return { manual: m[1], topic: rest.replace(/^(previstas:\s*)/i, "").trim(), pages, firstPage, nextLesson };
}

export interface SlotRef { child_id: string; discipline: string; day_of_week: number; sort_order: number }

/**
 * Tema de cada bloco (pela ordem dos dias): o 1.º bloco de Matemática da semana
 * leva o 1.º tema do índice, o 2.º o seguinte, e assim por diante. Com mais
 * blocos do que temas, os últimos continuam o último tema (consolidar).
 * Devolve um mapa índice do bloco → tema.
 */
export function assignManualTopics(
  slots: SlotRef[],
  progressByChild: Record<string, Record<string, string[]>>,
): Map<number, ManualTopic> {
  const out = new Map<number, ManualTopic>();
  const groups = new Map<string, number[]>();
  slots.forEach((s, i) => {
    const gc = PLAN_TO_GC[s.discipline];
    if (!gc) return;
    const key = `${s.child_id}|${gc}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(i);
  });
  for (const [key, idxs] of groups) {
    const [child, gc] = key.split("|");
    // "Lição seguinte · <título>" são as lições previstas pela ordem do índice:
    // contam como tema. Só a "Lição seguinte" sem título não tem tema.
    const topics = (progressByChild[child]?.[gc] ?? []).map(parseManualLine).filter((t): t is ManualTopic => !!t && !!t.topic);
    if (!topics.length) continue;
    const ordered = [...idxs].sort((a, b) => slots[a].day_of_week - slots[b].day_of_week || slots[a].sort_order - slots[b].sort_order);
    ordered.forEach((idx, k) => out.set(idx, topics[Math.min(k, topics.length - 1)]));
  }
  return out;
}

const STOP = new Set(["unidade", "capitulo", "modulo", "bloco", "parte", "licao", "sobre", "como", "para", "entre", "ate", "com", "dos", "das", "uma", "uns", "umas", "outro", "outra", "pagina", "paginas", "ficha", "fichas", "exercicios", "revisao"]);
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Palavras do tema que contam (4+ letras, sem as genéricas nem números). */
export function topicKeywords(topic: string): string[] {
  return [...new Set(fold(topic).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w)))];
}

/** A atividade segue o tema? Uma palavra do tema (ou a sua raiz) ou a página. */
export function followsTopic(activity: { title?: unknown; description?: unknown }, t: ManualTopic): boolean {
  const text = fold(`${String(activity.title ?? "")} ${String(activity.description ?? "")}`);
  const words = topicKeywords(t.topic);
  if (words.length === 0) return true; // tema sem palavras úteis (ex.: "1.2"): não dá para confirmar
  if (words.some((w) => text.includes(w.slice(0, Math.max(4, w.length - 2))))) return true;
  return t.firstPage != null && new RegExp(`\\b(p\\.?|pp\\.?|pagina|paginas)\\s*${t.firstPage}\\b`).test(text);
}

/** Índices dos blocos com tema do manual cuja atividade fugiu ao tema. */
export function offTopicSlots(joined: ({ title?: unknown; description?: unknown } | null)[], topics: Map<number, ManualTopic>): number[] {
  const out: number[] = [];
  for (const [idx, t] of topics) {
    const a = joined[idx];
    if (a && !followsTopic(a, t)) out.push(idx);
  }
  return out.sort((a, b) => a - b);
}

/** Linhas para o pedido: que tema (e página) segue cada bloco. */
export function topicPromptLines(topics: Map<number, ManualTopic>, slotId: (i: number) => string): string[] {
  return [...topics.entries()].sort(([a], [b]) => a - b).map(([i, t]) =>
    `- ${slotId(i)}: manual «${t.manual}», tema «${t.topic}»${t.pages ? ` (${t.pages})` : ""}`);
}
