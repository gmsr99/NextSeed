// I-29 (versão completa): passos de mestria das Missões do Mundo.
// Lê mission_mastery e mission_mastery_events (migração 061) e grava cada
// "Vi isto" como um evento; o passo atual é escrito pela base de dados.
// Sem a migração (tabelas em falta), `available` fica false e a página
// continua como na ponte de 29 nov, sem erros.
// Nada disto vai ao Gemini: nem os passos nem a nota do adulto.
// I-67 (062): "Foi engano" apaga o último registo, pela função da base de dados.
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export interface MasteryRow { child_id: string; mission_id: string; level: number; updated_at: string }
export interface MasteryEvent { id: string; family_id: string; child_id: string; mission_id: string; level: number; observed_at: string; note: string | null }

/** A tabela ainda não existe (PostgREST: PGRST205; Postgres: 42P01). */
export const tableMissing = (e: { code?: string } | null | undefined) =>
  !!e && (e.code === "PGRST205" || e.code === "42P01");

export interface MasteryData { available: boolean; rows: MasteryRow[]; events: MasteryEvent[] }

export async function fetchMastery(client: typeof supabase): Promise<MasteryData> {
  const [m, e] = await Promise.all([
    client.from("mission_mastery").select("child_id, mission_id, level, updated_at"),
    client.from("mission_mastery_events").select("id, family_id, child_id, mission_id, level, observed_at, note").order("observed_at", { ascending: false }),
  ]);
  if (tableMissing(m.error) || tableMissing(e.error)) return { available: false, rows: [], events: [] };
  if (m.error) throw m.error;
  if (e.error) throw e.error;
  return { available: true, rows: (m.data ?? []) as MasteryRow[], events: (e.data ?? []) as MasteryEvent[] };
}

/** I-67: "Foi engano". Apaga o último registo (migração 062); devolve o passo novo. */
export async function undoLast(client: typeof supabase, eventId: string): Promise<number> {
  const { data, error } = await client.rpc("mission_mastery_undo_last", { p_event_id: eventId });
  if (error) throw error;
  return Number(data ?? 0);
}

export function useMissionMastery() {
  const { family } = useAuth();
  const qc = useQueryClient();
  const key = ["mission-mastery", family?.id];

  const { data, isLoading } = useQuery<MasteryData>({
    queryKey: key,
    enabled: !!family,
    staleTime: 30_000,
    retry: (n, err) => !tableMissing(err as { code?: string }) && n < 2,
    queryFn: () => fetchMastery(supabase),
  });

  const observe = useMutation({
    mutationFn: async ({ childId, missionId, level, note }: { childId: string; missionId: string; level: number; note?: string }) => {
      if (!family) throw new Error("Sem família");
      const clean = note?.trim().slice(0, 280) || null;
      const { error } = await supabase.from("mission_mastery_events").insert({
        family_id: family.id, child_id: childId, mission_id: missionId, level, note: clean,
      });
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });

  const undo = useMutation({
    mutationFn: (eventId: string) => undoLast(supabase, eventId),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });

  return {
    available: data?.available ?? false,
    loading: isLoading,
    rows: data?.rows ?? [],
    events: data?.events ?? [],
    observe,
    undo,
  };
}
