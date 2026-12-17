// I-45: contexto único dos espaços. Todos os ecrãs perguntam aqui o que podem
// mostrar (useSpaces). A lógica pura está em lib/spaces.ts.
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { usePilotFeature } from "@/hooks/usePilotFeature";
import { resolveSpaces, type ResolvedSpaces, type Space } from "@/lib/spaces";

interface SpacesValue extends ResolvedSpaces {
  /** A migração 047 existe na base de dados (sem ela, nada se guarda) */
  available: boolean;
  /** Já há uma escolha guardada para este adulto */
  hasChoice: boolean;
  lastSpace: Space | null;
  loading: boolean;
  setSpaces: (spaces: Space[]) => Promise<void>;
  rememberSpace: (space: Space) => void;
  setFamilyFinancinhas: (on: boolean) => Promise<void>;
  /**
   * Pode ligar a Financinhas da família (migração 064): já está ligada, é da
   * equipa ou a família tem o convite de piloto. Desligar é sempre possível.
   */
  canEnableFinancinhas: boolean;
  saving: boolean;
}

const SpacesContext = createContext<SpacesValue | null>(null);

export function SpacesProvider({ children }: { children: ReactNode }) {
  const { user, family, reloadFamily } = useAuth();
  const qc = useQueryClient();
  const team = useIsTeamAdmin();
  const pilot = usePilotFeature("financinhas");
  const key = ["user-spaces", user?.id];

  const { data, isLoading } = useQuery({
    queryKey: key,
    enabled: !!user,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_spaces").select("spaces, last_space").eq("user_id", user!.id).maybeSingle();
      if (error) return { available: false, row: null };
      return { available: true, row: data };
    },
  });

  const familyFlag = (family as { financinhas_enabled?: boolean } | null)?.financinhas_enabled;
  const resolved = useMemo(
    () => resolveSpaces({ familyFinancinhas: familyFlag, chosen: data?.row?.spaces }),
    [familyFlag, data?.row?.spaces],
  );

  const upsert = useMutation({
    mutationFn: async (patch: { spaces?: Space[]; last_space?: Space }) => {
      if (!user || !family) throw new Error("Sem sessão.");
      const spaces = patch.spaces ?? (data?.row?.spaces as Space[] | undefined) ?? resolved.chosen;
      const { error } = await supabase.from("user_spaces").upsert(
        { user_id: user.id, family_id: family.id, spaces, last_space: patch.last_space ?? data?.row?.last_space ?? null, updated_at: new Date().toISOString() },
        { onConflict: "user_id" },
      );
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });

  const setSpaces = useCallback(async (spaces: Space[]) => {
    if (spaces.length === 0) throw new Error("Escolham pelo menos um.");
    await upsert.mutateAsync({ spaces });
  }, [upsert]);

  // Só o último espaço: com linha já guardada, atualiza esse campo e nada mais,
  // para não repor uma escolha de espaços antiga por cima de uma mudança
  // feita entretanto (o seletor e as Definições podem gravar quase ao mesmo tempo)
  const remember = useMutation({
    mutationFn: async (space: Space) => {
      if (!user) return;
      const { error } = await supabase.from("user_spaces")
        .update({ last_space: space, updated_at: new Date().toISOString() }).eq("user_id", user.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
  const rememberSpace = useCallback((space: Space) => {
    if (!data?.available || data.row?.last_space === space) return;
    if (data.row) remember.mutate(space);
    else upsert.mutate({ last_space: space });
  }, [remember, upsert, data?.available, data?.row]);

  const famMutation = useMutation({
    mutationFn: async (on: boolean) => {
      const { error } = await supabase.rpc("set_financinhas_enabled", { p_on: on });
      if (error) throw error;
    },
    onSuccess: () => reloadFamily(),
  });

  const value: SpacesValue = {
    ...resolved,
    available: !!data?.available && familyFlag !== undefined,
    hasChoice: !!data?.row,
    lastSpace: (data?.row?.last_space as Space | null) ?? null,
    loading: !!user && isLoading,
    setSpaces,
    rememberSpace,
    setFamilyFinancinhas: async (on: boolean) => { await famMutation.mutateAsync(on); },
    canEnableFinancinhas: resolved.familyFinancinhas || team.isAdmin || pilot.invited,
    saving: upsert.isPending || famMutation.isPending,
  };
  return <SpacesContext.Provider value={value}>{children}</SpacesContext.Provider>;
}

export function useSpaces(): SpacesValue {
  const ctx = useContext(SpacesContext);
  if (!ctx) throw new Error("useSpaces fora do SpacesProvider");
  return ctx;
}
