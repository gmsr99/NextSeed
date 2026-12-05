import { describe, expect, it } from "vitest";
import { filterTopics, forumErrorMessage, hasNews, isUnanswered, validateDisplayName, validatePost, validateTopic, whenLabel } from "@/lib/forum";
import type { ForumSpaceId } from "@/content/forum";

const t = (id: string, space: ForumSpaceId, last: string, extra: Partial<{ pinned: boolean; is_question: boolean; reply_count: number; solved_post_id: string | null }> = {}) => ({
  id, space, last_activity_at: last, pinned: false, is_question: false, reply_count: 0, solved_post_id: null, ...extra,
});

describe("filterTopics", () => {
  const list = [
    t("a", "estudo", "2026-12-01T10:00:00Z"),
    t("b", "estudo", "2026-12-03T10:00:00Z"),
    t("c", "estudo", "2026-11-01T10:00:00Z", { pinned: true }),
    t("d", "dia-a-dia", "2026-12-04T10:00:00Z", { is_question: true }),
    t("e", "lei-e-escola", "2026-12-02T10:00:00Z", { is_question: true, reply_count: 2 }),
  ];
  it("em Todas, só pela atividade (as fixadas não sobem)", () => {
    expect(filterTopics(list, "todas").map((x) => x.id)).toEqual(["d", "b", "e", "a", "c"]);
  });
  it("num espaço, as fixadas primeiro", () => {
    expect(filterTopics(list, "estudo").map((x) => x.id)).toEqual(["c", "b", "a"]);
  });
  it("por responder: perguntas sem respostas", () => {
    expect(filterTopics(list, "por-responder").map((x) => x.id)).toEqual(["d"]);
  });
  it("não muda a lista original", () => {
    const before = list.map((x) => x.id);
    filterTopics(list, "estudo");
    expect(list.map((x) => x.id)).toEqual(before);
  });
});

describe("isUnanswered", () => {
  it("uma pergunta resolvida não está por responder", () => {
    expect(isUnanswered({ is_question: true, reply_count: 0, solved_post_id: "x" })).toBe(false);
  });
  it("uma conversa que não é pergunta nunca está por responder", () => {
    expect(isUnanswered({ is_question: false, reply_count: 0, solved_post_id: null })).toBe(false);
  });
});

describe("hasNews", () => {
  it("só conversas seguidas e com atividade depois da leitura", () => {
    expect(hasNews("2026-12-05T10:00:00Z", undefined)).toBe(false);
    expect(hasNews("2026-12-05T10:00:00Z", "2026-12-05T09:00:00Z")).toBe(true);
    expect(hasNews("2026-12-05T10:00:00Z", "2026-12-05T11:00:00Z")).toBe(false);
  });
});

describe("validações", () => {
  it("título", () => {
    expect(validateTopic("ab", "").ok).toBe(false);
    expect(validateTopic("Olá a todos", "").ok).toBe(true);
    expect(validateTopic("x".repeat(101), "").ok).toBe(false);
  });
  it("resposta", () => {
    expect(validatePost("   ").ok).toBe(false);
    expect(validatePost("Sim").ok).toBe(true);
  });
  it("nome", () => {
    expect(validateDisplayName(" A ").ok).toBe(false);
    expect(validateDisplayName("Ana").ok).toBe(true);
  });
});

describe("whenLabel", () => {
  const now = new Date("2026-12-05T12:00:00Z");
  it("formas curtas", () => {
    expect(whenLabel("2026-12-05T11:59:40Z", now)).toBe("agora");
    expect(whenLabel("2026-12-05T11:55:00Z", now)).toBe("há 5 min");
    expect(whenLabel("2026-12-05T09:00:00Z", now)).toBe("há 3 h");
    expect(whenLabel("2026-12-04T10:00:00Z", now)).toBe("ontem");
    expect(whenLabel("2026-12-01T10:00:00Z", now)).toBe("há 4 dias");
  });
});

describe("forumErrorMessage", () => {
  it("limite diário em linguagem simples", () => {
    expect(forumErrorMessage({ message: "limite_diario" })).toMatch(/limite/);
  });
});
