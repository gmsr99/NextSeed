// I-51 · A inscrição da família no programa de arranque e as rondas a que já
// respondeu. Uma leitura pequena; sem a migração 051 (ou sem rede), devolve
// "fora do programa" sem erro, para o Início nunca ficar à espera disto.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { Enrollment, ProgramAnswers, Round } from "@/lib/programa";

export function useProgram() {
  const { family } = useAuth();
  return useQuery({
    queryKey: ["programa", family?.id],
    enabled: !!family,
    staleTime: 10 * 60_000,
    retry: false,
    queryFn: async (): Promise<{ enrollment: Enrollment | null; answered: Set<number> }> => {
      const { data: enr, error } = await supabase
        .from("program_enrollments" as never)
        .select("family_id, entered_at, status, coupon_removed_at")
        .eq("family_id", family!.id)
        .maybeSingle();
      if (error || !enr) return { enrollment: null, answered: new Set() };
      const { data: fb } = await supabase
        .from("program_feedback" as never)
        .select("round")
        .eq("family_id", family!.id);
      return {
        enrollment: enr as Enrollment,
        answered: new Set(((fb ?? []) as { round: number }[]).map((r) => r.round)),
      };
    },
  });
}

/** Grava as respostas de uma ronda. Devolve a mensagem de erro (genérica) ou null. */
export function useSubmitProgramFeedback() {
  const { family, user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ round, answers }: { round: Round; answers: ProgramAnswers }): Promise<string | null> => {
      const { error } = await supabase.from("program_feedback" as never).insert({
        family_id: family!.id,
        round,
        answers,
        submitted_by: user!.id,
      } as never);
      if (!error) return null;
      if (error.code === "23505") return null; // já respondida (outro adulto ou outro separador): conta como feita
      if (typeof navigator !== "undefined" && navigator.onLine === false) return "Sem ligação à internet. As respostas ficam aqui: tenta quando voltar a rede.";
      if (error.code === "PGRST301" || /jwt/i.test(error.message ?? "")) return "A sessão terminou. Entra outra vez e responde de novo, por favor.";
      return "Não foi possível enviar. Tenta outra vez daqui a pouco.";
    },
    onSuccess: (err) => { if (!err) qc.invalidateQueries({ queryKey: ["programa"] }); },
  });
}
