// I-47 fase B · Pesquisa e "Já se falou disto?" (funções da migração 054,
// SECURITY INVOKER: a RLS do Fórum aplica-se). Sem a 054, não mostram nada.
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { ForumSpaceId } from "@/content/forum";

const db = supabase as unknown as SupabaseClient;
export const SEARCH_PAGE = 10;

export interface ForumSearchHit {
  topic_id: string;
  space: ForumSpaceId;
  title: string;
  snippet: string;
  matched_in: "conversa" | "resposta";
  total: number;
}
export interface ForumSimilar {
  topic_id: string;
  space: ForumSpaceId;
  title: string;
  reply_count: number;
}

/** Valor que só muda depois de `ms` sem alterações (para não pesquisar a cada letra). */
export function useDebounced<T>(value: T, ms = 400): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function useForumSearch(query: string, page: number) {
  const q = query.trim();
  return useQuery({
    queryKey: ["forum", "search", q, page],
    enabled: q.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    queryFn: async (): Promise<{ hits: ForumSearchHit[]; total: number }> => {
      const { data, error } = await db.rpc("forum_search", { p_query: q, p_limit: SEARCH_PAGE, p_offset: page * SEARCH_PAGE });
      if (error) throw error;
      const hits = (data ?? []) as ForumSearchHit[];
      return { hits, total: hits[0]?.total ?? 0 };
    },
  });
}

export function useForumSimilar(title: string) {
  const t = useDebounced(title.trim(), 500);
  return useQuery({
    queryKey: ["forum", "similar", t],
    enabled: t.length >= 8,
    staleTime: 60_000,
    retry: false,
    queryFn: async (): Promise<ForumSimilar[]> => {
      const { data, error } = await db.rpc("forum_similar", { p_title: t });
      if (error) return []; // nunca bloqueia a publicação
      return (data ?? []) as ForumSimilar[];
    },
  });
}
