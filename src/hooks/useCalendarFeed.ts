// I-52 · O endereço da agenda do adulto (um ativo de cada vez). Sem a
// migração 052, o cartão não aparece (available = false), sem erro.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { newFeedToken, tokenHash } from "@/lib/calendarFeed";

export interface CalendarFeed {
  id: string;
  include_study_days: boolean;
  show_child_names: boolean;
  created_at: string;
  last_access_at: string | null;
}

export function useCalendarFeed() {
  const { user, family } = useAuth();
  const qc = useQueryClient();
  const key = ["calendar-feed", user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user && !!family,
    retry: false,
    queryFn: async (): Promise<{ available: boolean; open: boolean; feed: CalendarFeed | null }> => {
      const [{ data: cfg, error: cfgErr }, { data, error }] = await Promise.all([
        supabase.from("app_config" as never).select("calendar_sync_open").maybeSingle(),
        supabase.from("calendar_feeds" as never)
          .select("id, include_study_days, show_child_names, created_at, last_access_at")
          .eq("user_id", user!.id)
          .is("revoked_at", null)
          .maybeSingle(),
      ]);
      if (error || cfgErr) return { available: false, open: false, feed: null };
      return {
        available: true,
        open: !!(cfg as { calendar_sync_open?: boolean } | null)?.calendar_sync_open,
        feed: (data as CalendarFeed | null) ?? null,
      };
    },
  });

  /** Cria um endereço novo (desliga o anterior). Devolve o token, para mostrar uma vez. */
  const create = useMutation({
    mutationFn: async (opts: { include_study_days: boolean; show_child_names: boolean }): Promise<string> => {
      const now = new Date().toISOString();
      const { error: revErr } = await supabase.from("calendar_feeds" as never)
        .update({ revoked_at: now } as never).eq("user_id", user!.id).is("revoked_at", null);
      if (revErr) throw revErr;
      const token = newFeedToken();
      const { error } = await supabase.from("calendar_feeds" as never).insert({
        family_id: family!.id,
        token_hash: await tokenHash(token),
        ...opts,
      } as never);
      if (error) throw error;
      return token;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const update = useMutation({
    mutationFn: async (patch: Partial<Pick<CalendarFeed, "include_study_days" | "show_child_names">>) => {
      const id = query.data?.feed?.id;
      if (!id) return;
      const { error } = await supabase.from("calendar_feeds" as never).update(patch as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const revoke = useMutation({
    mutationFn: async () => {
      const id = query.data?.feed?.id;
      if (!id) return;
      const { error } = await supabase.from("calendar_feeds" as never).update({ revoked_at: new Date().toISOString() } as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  return { ...query, create, update, revoke };
}
