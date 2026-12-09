// I-58 · Semana de experiência da família: início (= conta criada) e a semana
// do plano de experiência (family_trials, migração 056). Sem a 056, só o início.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export function useTrial() {
  const { family } = useAuth();
  const { data } = useQuery({
    queryKey: ["trial", family?.id],
    enabled: !!family,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      const { data: row, error } = await supabase.from("family_trials" as never).select("trial_week, generations").eq("family_id", family!.id).maybeSingle();
      if (error) return null;
      return row as { trial_week: string | null; generations: number } | null;
    },
  });
  return {
    trialStart: family?.created_at ? new Date(family.created_at) : null,
    trialWeek: data?.trial_week ?? null,
    generations: data?.generations ?? 0,
  };
}
