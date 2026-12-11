// T-32 · Estado da verificação em dois passos da pessoa e regra da equipa.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export interface MfaState {
  currentLevel: string | null;
  /** fatores TOTP verificados */
  factors: { id: string; friendly_name?: string | null; created_at?: string }[];
}

export function useMfaState() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["mfa", user?.id],
    enabled: !!user,
    staleTime: 30_000,
    queryFn: async (): Promise<MfaState> => {
      const [aal, list] = await Promise.all([
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        supabase.auth.mfa.listFactors(),
      ]);
      const totp = (list.data?.totp ?? []).filter((f) => f.status === "verified");
      return { currentLevel: aal.data?.currentLevel ?? null, factors: totp };
    },
  });
}

export function useInvalidateMfa() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["mfa"] });
}

/** app_config.team_mfa_required (059). Sem a migração, false. */
export function useTeamMfaRequired() {
  return useQuery({
    queryKey: ["team-mfa-required"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("app_config" as never).select("team_mfa_required").maybeSingle();
      if (error) return false;
      return !!(data as { team_mfa_required?: boolean } | null)?.team_mfa_required;
    },
  });
}
