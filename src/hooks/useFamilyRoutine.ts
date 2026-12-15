// A nossa semana (P-18). Tabela family_week_routines (migração 030).
// Sem linha (ou antes de a migração estar aplicada), fica a semana de sempre.
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import type { Json } from "@/lib/database.types";
import { normalizeRoutine, serializeRoutine, type WeekRoutine } from "@/lib/familyRoutine";

type Result = { available: boolean; routine: WeekRoutine | null; summerAvailable: boolean };

async function load(familyId: string): Promise<Result> {
  // P-04: summer vem com a migração 060; P-27: schedule_mode com a 036.
  // Antes delas, lê-se sem essas colunas (a semana continua a funcionar).
  let summerAvailable = true;
  let res = await supabase
    .from("family_week_routines")
    .select("days, outing, schedule_mode, summer")
    .eq("family_id", familyId)
    .maybeSingle();
  if (res.error) {
    summerAvailable = false;
    res = await supabase.from("family_week_routines").select("days, outing, schedule_mode").eq("family_id", familyId).maybeSingle() as typeof res;
  }
  if (res.error) {
    res = await supabase.from("family_week_routines").select("days, outing").eq("family_id", familyId).maybeSingle() as typeof res;
  }
  const { data, error } = res;
  if (error) return { available: false, routine: null, summerAvailable: false };
  if (!data) return { available: true, routine: null, summerAvailable };
  const row = data as unknown as { days: unknown; outing: unknown; schedule_mode?: string; summer?: unknown };
  return { available: true, routine: normalizeRoutine(row.days, row.outing, row.schedule_mode, row.summer), summerAvailable };
}

/** Para usar fora de componentes (geração do plano). Null = semana de sempre. */
export async function fetchFamilyRoutine(familyId: string): Promise<WeekRoutine | null> {
  return (await load(familyId)).routine;
}

export function useFamilyRoutine() {
  const { family } = useAuth();
  const qc = useQueryClient();
  const key = ["family-routine", family?.id];

  const { data, isLoading } = useQuery({
    queryKey: key,
    enabled: !!family,
    staleTime: 5 * 60 * 1000,
    queryFn: () => load(family!.id),
  });
  const invalidate = () => qc.invalidateQueries({ queryKey: key });

  const save = useMutation({
    mutationFn: async (r: WeekRoutine) => {
      // P-30: dias com saída guardam-se como {m, o} dentro de days (sem migração)
      const { days, outing } = serializeRoutine(r);
      const row = { family_id: family!.id, days, outing, updated_at: new Date().toISOString() };
      const { error } = await supabase.from("family_week_routines").upsert(
        { ...row, schedule_mode: r.hours ? "horas" : "blocos", summer: (r.summer ?? null) as Json | null },
        { onConflict: "family_id" },
      );
      if (!error) return;
      // P-04: antes da migração 060 não há summer: guarda o resto
      if (/summer/.test(error.message ?? "")) {
        const { error: e1 } = await supabase.from("family_week_routines").upsert(
          { ...row, schedule_mode: r.hours ? "horas" : "blocos" },
          { onConflict: "family_id" },
        );
        if (e1) throw e1;
        if (r.summer) throw new Error("O verão com menos tempo fica disponível depois de uma atualização da base de dados. O resto ficou guardado.");
        return;
      }
      // Antes da migração 036 não há schedule_mode: guarda o resto
      if (!/schedule_mode/.test(error.message ?? "")) throw error;
      const { error: e2 } = await supabase.from("family_week_routines").upsert(row, { onConflict: "family_id" });
      if (e2) throw e2;
      if (r.hours) throw new Error("A opção das horas fica disponível depois de uma atualização da base de dados.");
    },
    onSuccess: invalidate,
  });

  const reset = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("family_week_routines").delete().eq("family_id", family!.id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { routine: data?.routine ?? null, available: !!data?.available, summerAvailable: !!data?.summerAvailable, isLoading, save, reset };
}
