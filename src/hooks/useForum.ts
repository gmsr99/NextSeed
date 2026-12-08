// I-47 · Fórum: leitura e escrita. Tabelas e funções da migração 049.
// Enquanto a 049 não estiver aplicada, forum_can_use falha e o Fórum fica
// invisível para toda a gente (o menu não mostra a entrada; a página diz "em breve").
//
// Os tipos gerados (src/lib/database.types.ts) ainda não têm as tabelas forum_*:
// depois de aplicar a 049, correr `npm run db:types` e trocar `db` por `supabase`.
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { ForumRegionId, ForumSpaceId, ReportReason } from "@/content/forum";
import type { ForumPost, ForumProfile, ForumTopic } from "@/lib/forum";

const db = supabase as unknown as SupabaseClient;

const TOPIC_FIELDS =
  "id, space, title, body, is_question, solved_post_id, region, municipality_code, pinned, hidden, hidden_reason, author_id, author_left, reply_count, created_at, edited_at, last_activity_at, author:forum_profiles(display_name, municipality_code)";
const POST_FIELDS =
  "id, topic_id, body, quoted_post_id, author_id, hidden, hidden_reason, created_at, edited_at, author:forum_profiles(display_name, municipality_code)";

const KEY = "forum";

/** Pode usar o Fórum? (equipa sempre; famílias quando a equipa o abrir) */
export function useForumAccess() {
  const { user } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: [KEY, "can-use", user?.id],
    enabled: !!user,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      const { data, error } = await db.rpc("forum_can_use");
      if (error) return false; // migração por aplicar
      return data === true;
    },
  });
  return { canUse: data ?? false, isLoading: !!user && isLoading };
}

/** O Fórum está aberto às famílias? (para o interruptor da equipa) */
export function useForumOpen() {
  return useQuery({
    queryKey: [KEY, "config"],
    retry: false,
    queryFn: async () => {
      const { data, error } = await db.from("forum_config").select("aberto").maybeSingle();
      if (error) throw error;
      return (data?.aberto as boolean | undefined) ?? false;
    },
  });
}

export function useMyForumProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: [KEY, "profile", user?.id],
    enabled: !!user,
    retry: false,
    queryFn: async () => {
      const { data, error } = await db
        .from("forum_profiles")
        .select("user_id, display_name, municipality_code, about, rules_accepted_at")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data as ForumProfile | null) ?? null;
    },
  });
}

export function useForumProfile(userId: string | null) {
  return useQuery({
    queryKey: [KEY, "profile-of", userId],
    enabled: !!userId,
    queryFn: async () => {
      const [{ data: p, error }, { data: topics }] = await Promise.all([
        db.from("forum_profiles").select("user_id, display_name, municipality_code, about, rules_accepted_at").eq("user_id", userId!).maybeSingle(),
        db.from("forum_topics").select("id, title, space, created_at").eq("author_id", userId!).order("created_at", { ascending: false }).limit(10),
      ]);
      if (error) throw error;
      return {
        profile: (p as ForumProfile | null) ?? null,
        topics: (topics ?? []) as Pick<ForumTopic, "id" | "title" | "space" | "created_at">[],
      };
    },
  });
}

export function useForumTeamIds() {
  const { canUse } = useForumAccess();
  return useQuery({
    queryKey: [KEY, "team-ids"],
    enabled: canUse,
    staleTime: 30 * 60_000,
    queryFn: async () => {
      const { data, error } = await db.rpc("forum_team_ids");
      if (error) throw error;
      return new Set<string>((data as string[] | null) ?? []);
    },
  });
}

/** As 100 conversas com atividade mais recente. A lista e os filtros fazem-se no browser. */
export function useForumTopics() {
  const { canUse } = useForumAccess();
  return useQuery({
    queryKey: [KEY, "topics"],
    enabled: canUse,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await db
        .from("forum_topics")
        .select(TOPIC_FIELDS)
        .order("last_activity_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return (data ?? []) as unknown as ForumTopic[];
    },
  });
}

/** Conversas que sigo, com a última leitura (para destacar novidades). */
export function useMyFollows() {
  const { user } = useAuth();
  const { canUse } = useForumAccess();
  return useQuery({
    queryKey: [KEY, "follows", user?.id],
    enabled: !!user && canUse,
    queryFn: async () => {
      const { data, error } = await db.from("forum_follows").select("topic_id, last_read_at, muted").eq("user_id", user!.id);
      if (error) throw error;
      const map = new Map<string, { last_read_at: string; muted: boolean }>();
      for (const r of (data ?? []) as { topic_id: string; last_read_at: string; muted: boolean }[]) map.set(r.topic_id, r);
      return map;
    },
  });
}

export function useForumUnreadCount() {
  const { canUse } = useForumAccess();
  const { data } = useQuery({
    queryKey: [KEY, "unread"],
    enabled: canUse,
    refetchInterval: 2 * 60_000,
    queryFn: async () => {
      const { data, error } = await db.rpc("forum_unread_count");
      if (error) return 0;
      return (data as number | null) ?? 0;
    },
  });
  return data ?? 0;
}

export function useForumTopic(id: string | undefined) {
  const { canUse } = useForumAccess();
  return useQuery({
    queryKey: [KEY, "topic", id],
    enabled: !!id && canUse,
    queryFn: async () => {
      const [{ data: topic, error }, { data: posts, error: e2 }, { data: thanks, error: e3 }] = await Promise.all([
        db.from("forum_topics").select(TOPIC_FIELDS).eq("id", id!).maybeSingle(),
        db.from("forum_posts").select(POST_FIELDS).eq("topic_id", id!).order("created_at", { ascending: true }).limit(500),
        db.from("forum_thanks").select("post_id, user_id").eq("topic_id", id!),
      ]);
      if (error) throw error;
      if (e2) throw e2;
      if (e3) throw e3;
      return {
        topic: (topic as unknown as ForumTopic | null) ?? null,
        posts: (posts ?? []) as unknown as ForumPost[],
        thanks: (thanks ?? []) as { post_id: string | null; user_id: string }[],
      };
    },
  });
}

export interface ForumReportRow {
  id: string;
  topic_id: string;
  post_id: string | null;
  reason: string;
  note: string | null;
  created_at: string;
  topic: { title: string; body: string; hidden: boolean; hidden_reason: string | null } | null;
  post: { body: string; hidden: boolean; hidden_reason: string | null } | null;
}

/** Avisos pendentes (só a equipa os lê; a RLS garante-o). */
export function useForumReports(enabled = true) {
  return useQuery({
    queryKey: [KEY, "reports"],
    enabled,
    retry: false,
    queryFn: async () => {
      const { data, error } = await db
        .from("forum_reports")
        .select("id, topic_id, post_id, reason, note, created_at, topic:forum_topics(title, body, hidden, hidden_reason), post:forum_posts(body, hidden, hidden_reason)")
        .eq("status", "pendente")
        .order("created_at", { ascending: true })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as ForumReportRow[];
    },
  });
}

export interface NewTopicInput {
  space: ForumSpaceId;
  title: string;
  body: string;
  is_question: boolean;
  region: ForumRegionId | null;
  /** I-47 fase B: concelho opcional em "Perto de nós" */
  municipality_code?: string | null;
}

export function useForumMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const refresh = () => qc.invalidateQueries({ queryKey: [KEY] });

  const saveProfile = useMutation({
    mutationFn: async (p: { display_name: string; municipality_code: string | null; about: string | null; acceptRules?: boolean }) => {
      const row: Record<string, unknown> = {
        user_id: user!.id,
        display_name: p.display_name.trim(),
        municipality_code: p.municipality_code,
        about: p.about?.trim() || null,
        updated_at: new Date().toISOString(),
      };
      if (p.acceptRules) row.rules_accepted_at = new Date().toISOString();
      const { error } = await db.from("forum_profiles").upsert(row, { onConflict: "user_id" });
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const createTopic = useMutation({
    mutationFn: async (t: NewTopicInput) => {
      const { data, error } = await db
        .from("forum_topics")
        .insert({ ...t, title: t.title.trim(), body: t.body.trim(), region: t.space === "perto" ? t.region : null, municipality_code: t.space === "perto" ? t.municipality_code ?? null : null })
        .select("id")
        .single();
      if (error) throw error;
      return (data as { id: string }).id;
    },
    onSuccess: refresh,
  });

  const updateTopic = useMutation({
    mutationFn: async ({ id, ...fields }: { id: string; title?: string; body?: string; is_question?: boolean; solved_post_id?: string | null }) => {
      const { error } = await db.from("forum_topics").update(fields).eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const deleteTopic = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from("forum_topics").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const createPost = useMutation({
    mutationFn: async (p: { topic_id: string; body: string; quoted_post_id: string | null }) => {
      const { error } = await db.from("forum_posts").insert({ ...p, body: p.body.trim() });
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const updatePost = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: string }) => {
      const { error } = await db.from("forum_posts").update({ body: body.trim() }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const deletePost = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from("forum_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const toggleThanks = useMutation({
    mutationFn: async ({ topic_id, post_id, on }: { topic_id: string; post_id: string | null; on: boolean }) => {
      if (on) {
        const { error } = await db.from("forum_thanks").insert({ topic_id, post_id });
        if (error && error.code !== "23505") throw error; // já agradecido
      } else {
        let q = db.from("forum_thanks").delete().eq("topic_id", topic_id).eq("user_id", user!.id);
        q = post_id ? q.eq("post_id", post_id) : q.is("post_id", null);
        const { error } = await q;
        if (error) throw error;
      }
    },
    onSuccess: refresh,
  });

  const setFollow = useMutation({
    mutationFn: async ({ topic_id, on }: { topic_id: string; on: boolean }) => {
      if (on) {
        const { error } = await db.from("forum_follows").upsert({ topic_id, user_id: user!.id, last_read_at: new Date().toISOString(), muted: false }, { onConflict: "topic_id,user_id" });
        if (error) throw error;
      } else {
        const { error } = await db.from("forum_follows").delete().eq("topic_id", topic_id).eq("user_id", user!.id);
        if (error) throw error;
      }
    },
    onSuccess: refresh,
  });

  /** Marca como lida (só se a pessoa segue a conversa). Silencioso. */
  const markRead = useMutation({
    mutationFn: async (topic_id: string) => {
      await db.from("forum_follows").update({ last_read_at: new Date().toISOString() }).eq("topic_id", topic_id).eq("user_id", user!.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [KEY, "unread"] });
      qc.invalidateQueries({ queryKey: [KEY, "follows"] });
    },
  });

  const report = useMutation({
    mutationFn: async (r: { topic_id: string; post_id: string | null; reason: ReportReason; note: string | null }) => {
      const { error } = await db.from("forum_reports").insert({ ...r, note: r.note?.trim() || null });
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  // ── Equipa ──
  const moderate = useMutation({
    mutationFn: async ({ reportId, action, note }: { reportId: string; action: "manter" | "esconder"; note: string | null }) => {
      const { error } = await db.rpc("forum_moderate", { p_report_id: reportId, p_action: action, p_note: note });
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const setPinned = useMutation({
    mutationFn: async ({ id, pinned }: { id: string; pinned: boolean }) => {
      const { error } = await db.rpc("forum_set_pinned", { p_topic_id: id, p_pinned: pinned });
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  const setOpen = useMutation({
    mutationFn: async (aberto: boolean) => {
      const { error } = await db.rpc("forum_set_open", { p_aberto: aberto });
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  return { saveProfile, createTopic, updateTopic, deleteTopic, createPost, updatePost, deletePost, toggleThanks, setFollow, markRead, report, moderate, setPinned, setOpen };
}
