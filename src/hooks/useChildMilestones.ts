import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

export interface Milestone {
  id: string;
  family_id: string;
  child_id: string;
  date: string;
  title: string;
  description: string | null;
  photo_url: string | null;
  category: string;
  created_at: string;
}

export interface CreateMilestoneInput {
  child_id: string;
  date: string;
  title: string;
  description?: string;
  category?: string;
}

// R-05 (noite 5): marcos de qualquer idade. As quatro primeiras são do
// desenvolvimento dos mais pequenos; as três seguintes servem a qualquer idade
// (uma conquista na aprendizagem, um projeto apresentado, um acontecimento).
// A categoria é texto livre na base de dados: as chaves antigas continuam.
export const MILESTONE_CATEGORIES: { key: string; label: string; emoji: string }[] = [
  { key: "aprendizagem", label: "Aprendizagem", emoji: "📚" },
  { key: "projeto", label: "Projeto ou apresentação", emoji: "🎤" },
  { key: "acontecimento", label: "Acontecimento", emoji: "🎉" },
  { key: "motor", label: "Motor", emoji: "🏃" },
  { key: "linguagem", label: "Linguagem", emoji: "💬" },
  { key: "social", label: "Social", emoji: "🤝" },
  { key: "cognitivo", label: "Cognitivo", emoji: "🧠" },
  { key: "geral", label: "Geral", emoji: "⭐" },
];

/** R-05: marcos para o PDF do portefólio (da criança, ou de todas), por data, com a categoria por extenso. */
export function milestonesForPdf(list: Milestone[], childId: string): { id: string; date: string; category: string; title: string; description: string | null; child_id: string }[] {
  return list
    .filter((m) => childId === "all" || m.child_id === childId)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      id: m.id, date: m.date, child_id: m.child_id, title: m.title, description: m.description,
      category: MILESTONE_CATEGORIES.find((c) => c.key === m.category)?.label ?? m.category,
    }));
}

export function useChildMilestones(childId?: string) {
  const { family } = useAuth();
  const qc = useQueryClient();

  const { data: milestones = [], isLoading } = useQuery({
    queryKey: ["child_milestones", family?.id, childId],
    enabled: !!family,
    queryFn: async () => {
      let query = supabase
        .from("child_milestones")
        .select("*")
        .eq("family_id", family!.id)
        .order("date", { ascending: false });

      if (childId && childId !== "all") {
        query = query.eq("child_id", childId);
      }

      const { data } = await query;
      return (data ?? []) as Milestone[];
    },
  });

  const createMilestone = useMutation({
    mutationFn: async (input: CreateMilestoneInput) => {
      if (!family) throw new Error("Sem família");
      const { data, error } = await supabase
        .from("child_milestones")
        .insert({
          family_id: family.id,
          child_id: input.child_id,
          date: input.date,
          title: input.title,
          description: input.description || null,
          category: input.category ?? "geral",
        })
        .select()
        .single();
      if (error) throw error;
      return data as Milestone;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["child_milestones", family?.id] });
    },
  });

  const deleteMilestone = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("child_milestones")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["child_milestones", family?.id] });
    },
  });

  return { milestones, isLoading, createMilestone, deleteMilestone };
}
