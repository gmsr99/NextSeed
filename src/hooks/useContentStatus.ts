// P-46 fase 2: o único hook para mudar o estado de um conteúdo. Grava e
// invalida todas as vistas que o mostram (Calendário, Áreas, Início…).
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateContentStatus, saveContentStatus } from "@/lib/contentStatus";
import type { ContentProgressStatus } from "@/lib/types";

export function useContentStatus() {
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: ({ childId, contentId, status }: { childId: string; contentId: string; status: ContentProgressStatus }) =>
      saveContentStatus(childId, contentId, status),
    onSuccess: () => invalidateContentStatus(qc),
  });
  return { setStatus: m.mutateAsync, saving: m.isPending };
}
