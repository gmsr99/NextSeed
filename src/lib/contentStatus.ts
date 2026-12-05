// P-46 fase 2: o estado de um conteúdo do currículo, num só sítio. Os estados
// e o seu significado não mudam (child_content_progress.status):
//   a_aprender   → ainda por dar; o plano semanal pode propô-lo
//   em_progresso → dado, precisa de mais (é o que o fecho da semana grava para
//                  "dado + precisa de mais"); volta em revisões curtas
//   dominado     → já ficou aprendido; sai do plano semanal
import type { QueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { AnnualPlan } from "@/lib/annualPlan";
import type { ContentProgressStatus } from "@/lib/types";

export const CONTENT_STATUSES: ContentProgressStatus[] = ["a_aprender", "em_progresso", "dominado"];

export const STATUS_CHOICE: Record<ContentProgressStatus, { label: string; hint: string }> = {
  a_aprender: { label: "A aprender", hint: "Ainda por dar. O plano semanal pode propô-lo." },
  em_progresso: { label: "Em progresso", hint: "Já foi dado e precisa de mais: volta em revisões curtas." },
  dominado: { label: "Dominado", hint: "Já ficou aprendido. Deixa de voltar ao plano semanal." },
};

/** Todas as consultas que leem o estado (Rumo, Áreas, Início, revisões, foco da semana, painel). */
export const STATUS_QUERY_KEYS = [
  ["child_content_progress"],
  ["children-progress"],
  ["progress-dates"],
  ["review-counts"],
  ["children-focus"],
  ["content-detail"],
] as const;

export function invalidateContentStatus(qc: QueryClient) {
  return Promise.all(STATUS_QUERY_KEYS.map((queryKey) => qc.invalidateQueries({ queryKey: [...queryKey] })));
}

/** Grava o estado de um conteúdo de uma criança (a RLS valida a família). */
export async function saveContentStatus(childId: string, contentId: string, status: ContentProgressStatus) {
  const { error } = await supabase.from("child_content_progress").upsert(
    { child_id: childId, content_id: contentId, status, updated_at: new Date().toISOString() },
    { onConflict: "child_id,content_id" },
  );
  if (error) throw error;
}

/** Onde o conteúdo está no rumo: período e semanas (primeira e última). */
export function whereInPlan(plan: AnnualPlan | undefined, contentId: string): { period: string; from: number; to: number } | null {
  if (!plan) return null;
  const weeks = plan.weeks.filter((w) => Object.values(w.byDiscipline).some((list) => list.some((c) => c.id === contentId)));
  if (weeks.length > 0) return { period: weeks[0].period, from: weeks[0].number, to: weeks[weeks.length - 1].number };
  if (Object.values(plan.yearRound).some((list) => list.some((c) => c.id === contentId))) return { period: "all", from: 0, to: 0 };
  return null;
}
