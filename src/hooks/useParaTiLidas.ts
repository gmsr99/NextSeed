// CUI-01 · "Para ti": as leituras que este adulto já marcou como lidas.
// Guardadas em para_ti_leituras_lidas (migração 048), para aparecerem em todos
// os dispositivos. Se a tabela ainda não existir (antes da 048), guarda só
// neste browser, sem mostrar erro: o visto continua a funcionar.
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

const localKey = (userId: string) => `nexseed:para-ti:lidas:${userId}`;

function readLocal(userId: string): string[] {
  try {
    const raw = localStorage.getItem(localKey(userId));
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function writeLocal(userId: string, ids: string[]) {
  try { localStorage.setItem(localKey(userId), JSON.stringify(ids)); } catch { /* sem armazenamento */ }
}

/** A tabela ainda não existe (PostgREST: PGRST205/42P01). */
const tableMissing = (e: { code?: string } | null) => !!e && (e.code === "PGRST205" || e.code === "42P01");

export function useParaTiLidas() {
  const { user, family } = useAuth();
  const qc = useQueryClient();
  const key = ["para-ti-lidas", user?.id];

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async (): Promise<{ ids: string[]; local: boolean }> => {
      const { data, error } = await supabase
        .from("para_ti_leituras_lidas")
        .select("leitura_id")
        .eq("user_id", user!.id);
      if (tableMissing(error)) return { ids: readLocal(user!.id), local: true };
      if (error) throw error;
      return { ids: (data ?? []).map((r) => r.leitura_id), local: false };
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ id, lida }: { id: string; lida: boolean }) => {
      if (!user) return;
      const local = query.data?.local ?? false;
      if (local || !family) {
        const cur = new Set(readLocal(user.id));
        if (lida) cur.add(id); else cur.delete(id);
        writeLocal(user.id, [...cur]);
        return;
      }
      const { error } = lida
        ? await supabase.from("para_ti_leituras_lidas")
            .upsert({ user_id: user.id, family_id: family.id, leitura_id: id }, { onConflict: "user_id,leitura_id", ignoreDuplicates: true })
        : await supabase.from("para_ti_leituras_lidas").delete().eq("user_id", user.id).eq("leitura_id", id);
      if (error) throw error;
    },
    // Otimista: o visto muda logo
    onMutate: async ({ id, lida }) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<{ ids: string[]; local: boolean }>(key);
      if (prev) {
        const ids = new Set(prev.ids);
        if (lida) ids.add(id); else ids.delete(id);
        qc.setQueryData(key, { ...prev, ids: [...ids] });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(key, ctx.prev); },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });

  const lidas = useMemo(() => new Set(query.data?.ids ?? []), [query.data]);
  return {
    lidas,
    isLoading: query.isLoading,
    setLida: (id: string, lida: boolean) => toggle.mutate({ id, lida }),
    saving: toggle.isPending,
    failed: toggle.isError,
  };
}
