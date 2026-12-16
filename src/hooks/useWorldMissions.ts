import { useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { Mission } from "@/lib/worldMissionsContent";

// Missões do Mundo: as missões concluídas, com a reflexão "como me senti e o
// que aprendi". I-29 (versão completa): sem pontos. points_earned deixa de ser
// lido e escrito (a coluna fica na BD, com os valores antigos); os passos de
// mestria vivem em useMissionMastery (migração 061).

interface CompletionRow {
  id: string;
  child_id: string;
  template_mission_id: string | null;
  reflection: string | null;
  learned: string | null;
  completed_at: string;
}

export function useWorldMissions(selectedChildId?: string) {
  const { family } = useAuth();
  const qc = useQueryClient();

  // Todas as missões concluídas da família (a RLS filtra pela criança → família)
  const { data: allCompletions = [] } = useQuery<CompletionRow[]>({
    queryKey: ["mission-completions", family?.id],
    enabled: !!family,
    queryFn: async () => {
      const { data } = await supabase
        .from("mission_completions")
        .select("id, child_id, template_mission_id, reflection, learned, completed_at")
        .order("completed_at", { ascending: false });
      return (data ?? []) as CompletionRow[];
    },
  });

  const completions = useMemo(
    () => selectedChildId ? allCompletions.filter((c) => c.child_id === selectedChildId) : allCompletions,
    [allCompletions, selectedChildId]
  );

  const saveMutation = useMutation({
    mutationFn: async ({ mission, childId, feeling, learning }: {
      mission: Mission; childId: string; feeling: string; learning: string;
    }) => {
      const { error } = await supabase.from("mission_completions").insert({
        mission_id: null,
        child_id: childId,
        template_mission_id: mission.id,
        reflection: feeling,
        learned: learning || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mission-completions", family?.id] });
      qc.invalidateQueries({ queryKey: ["mission-completions-ids", family?.id] });
    },
  });

  const isMissionCompleted = useCallback(
    (missionId: string) => completions.some((c) => c.template_mission_id === missionId),
    [completions]
  );

  const state = useMemo(() => ({
    completed: completions.map((c) => ({
      missionId: c.template_mission_id ?? "",
      childId: c.child_id,
      completedAt: c.completed_at,
      feeling: c.reflection ?? "",
      learning: c.learned ?? "",
    })),
  }), [completions]);

  return { state, completeMission: saveMutation, isMissionCompleted };
}
