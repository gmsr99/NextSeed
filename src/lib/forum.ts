// I-47 · Fórum: tipos e funções puras (testadas em forum.test.ts).
import type { ForumRegionId, ForumSpaceId } from "@/content/forum";
import { FORUM_LIMITS } from "@/content/forum";

export interface ForumAuthor {
  display_name: string;
  municipality_code: string | null;
}

export interface ForumTopic {
  id: string;
  space: ForumSpaceId;
  title: string;
  body: string;
  is_question: boolean;
  solved_post_id: string | null;
  region: ForumRegionId | null;
  municipality_code?: string | null;
  pinned: boolean;
  hidden: boolean;
  hidden_reason: string | null;
  author_id: string | null;
  author_left: boolean;
  reply_count: number;
  created_at: string;
  edited_at: string | null;
  last_activity_at: string;
  author: ForumAuthor | null;
}

export interface ForumPost {
  id: string;
  topic_id: string;
  body: string;
  quoted_post_id: string | null;
  author_id: string;
  hidden: boolean;
  hidden_reason: string | null;
  created_at: string;
  edited_at: string | null;
  author: ForumAuthor | null;
}

export interface ForumProfile {
  user_id: string;
  display_name: string;
  municipality_code: string | null;
  about: string | null;
  rules_accepted_at: string | null;
}

export type ForumFilter = ForumSpaceId | "todas" | "por-responder";

/** Uma pergunta ainda sem nenhuma resposta. */
export function isUnanswered(t: Pick<ForumTopic, "is_question" | "reply_count" | "solved_post_id">): boolean {
  return t.is_question && !t.solved_post_id && t.reply_count === 0;
}

/**
 * Lista única: filtra por espaço ou "por responder". As fixadas sobem só dentro
 * de um espaço (em "Todas" seriam cinco cartões fixos a tapar o movimento).
 */
export function filterTopics<T extends Pick<ForumTopic, "space" | "pinned" | "last_activity_at" | "is_question" | "reply_count" | "solved_post_id">>(
  topics: T[],
  filter: ForumFilter,
): T[] {
  const list =
    filter === "todas" ? topics.slice()
    : filter === "por-responder" ? topics.filter(isUnanswered)
    : topics.filter((t) => t.space === filter);
  const byActivity = (a: T, b: T) => b.last_activity_at.localeCompare(a.last_activity_at);
  if (filter === "todas" || filter === "por-responder") return list.sort(byActivity);
  return list.sort((a, b) => (a.pinned === b.pinned ? byActivity(a, b) : a.pinned ? -1 : 1));
}

/** Há respostas novas desde a última leitura (só para conversas seguidas). */
export function hasNews(lastActivityAt: string, lastReadAt: string | undefined): boolean {
  return !!lastReadAt && lastActivityAt > lastReadAt;
}

export interface Validation { ok: boolean; message?: string }

export function validateTopic(title: string, body: string): Validation {
  const t = title.trim();
  if (t.length < 3) return { ok: false, message: "Escreve um título com pelo menos 3 letras." };
  if (t.length > FORUM_LIMITS.title) return { ok: false, message: `O título tem de caber em ${FORUM_LIMITS.title} caracteres.` };
  if (body.length > FORUM_LIMITS.body) return { ok: false, message: `O texto tem de caber em ${FORUM_LIMITS.body} caracteres.` };
  return { ok: true };
}

export function validatePost(body: string): Validation {
  if (!body.trim()) return { ok: false, message: "Escreve a tua resposta." };
  if (body.length > FORUM_LIMITS.body) return { ok: false, message: `A resposta tem de caber em ${FORUM_LIMITS.body} caracteres.` };
  return { ok: true };
}

export function validateDisplayName(name: string): Validation {
  const n = name.trim();
  if (n.length < 2) return { ok: false, message: "Escolhe um nome com pelo menos 2 letras." };
  if (n.length > FORUM_LIMITS.name) return { ok: false, message: `O nome tem de caber em ${FORUM_LIMITS.name} caracteres.` };
  return { ok: true };
}

/** "agora", "há 5 min", "há 3 h", "ontem", "há 4 dias", depois a data. */
export function whenLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const min = Math.floor((now.getTime() - d.getTime()) / 60_000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const days = Math.floor(h / 24);
  if (days === 1) return "ontem";
  if (days < 7) return `há ${days} dias`;
  return d.toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" });
}

/** Erros da base de dados em linguagem simples. */
export function forumErrorMessage(e: unknown): string {
  const msg = (e as { message?: string })?.message ?? "";
  if (msg.includes("limite_diario")) return "Chegaste ao limite de mensagens de hoje no Fórum. Amanhã há mais.";
  if (msg.includes("row-level security")) return "Não foi possível guardar. Confirma que aceitaste as regras do Fórum.";
  return "Não foi possível guardar. Tenta outra vez daqui a pouco.";
}

/**
 * I-47 fase B · "Perto de nós": filtrar por região e/ou concelho, sem guardar
 * nada. Com concelho: as conversas desse concelho e as da sua região que não
 * dizem o concelho. Só região: as conversas dessa região.
 */
export function filterNear<T extends Pick<ForumTopic, "region"> & { municipality_code?: string | null }>(
  topics: T[],
  opts: { region: ForumRegionId | null; municipality: string | null; regionOfMunicipality?: ForumRegionId | null },
): T[] {
  if (opts.municipality) {
    return topics.filter((t) => t.municipality_code === opts.municipality
      || (!t.municipality_code && !!opts.regionOfMunicipality && t.region === opts.regionOfMunicipality));
  }
  if (opts.region) return topics.filter((t) => t.region === opts.region);
  return topics;
}

/** O excerto da pesquisa vem com «…» à volta das palavras encontradas. */
export function splitSnippet(snippet: string): { text: string; hit: boolean }[] {
  return snippet.split(/(«[^»]*»)/).filter(Boolean).map((p) => (p.startsWith("«") && p.endsWith("»") ? { text: p.slice(1, -1), hit: true } : { text: p, hit: false }));
}

/** I-47 fase B · Texto do cartão de novidades no Início. */
export const forumNewsText = (n: number) =>
  n === 1 ? "1 conversa com respostas novas no Fórum" : `${n} conversas com respostas novas no Fórum`;
