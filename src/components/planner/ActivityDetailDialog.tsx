// P-51 · Detalhe de uma atividade do Planeador (vista da semana e horário).
// Mesmo cartão do "Ver o dia" (P-44). Os dados vêm do próprio plano, por isso
// funciona com o plano ainda por guardar. Escape fecha (reserva do T-23).
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActivityDetailArticle } from "@/components/DayDetailDialog";
import { DAY_LABELS, type GeneratedPlanItem } from "@/lib/planGenerator";
import { MANUAL_DISCIPLINES } from "@/lib/manualIndex";
import type { Child } from "@/lib/types";

// As disciplinas do plano que têm manual (chaves do plano → chaves dos manuais)
const PLAN_TO_MANUAL: Record<string, string> = { language: "portugues", math: "matematica", world: "estudo_do_meio", english: "ingles", expression: "artes_visuais" };

export function manualLinesFor(discipline: string, lines: string[]): string[] {
  const m = PLAN_TO_MANUAL[discipline] ?? discipline;
  return (MANUAL_DISCIPLINES as readonly string[]).includes(m) ? lines : [];
}

export default function ActivityDetailDialog({ item, child, manualLines = [], onOpenChange }: {
  item: GeneratedPlanItem | null;
  child: Child | null;
  manualLines?: string[];
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={!!item && !!child} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-lg sm:max-w-xl">
        {item && child && (
          <>
            <DialogHeader>
              <DialogTitle className="leading-snug">{item.title}</DialogTitle>
              <DialogDescription>{child.name} · {DAY_LABELS[item.day_of_week - 1] ?? ""}</DialogDescription>
            </DialogHeader>
            <ActivityDetailArticle item={item} child={child} showTitle={false} manualLines={manualLinesFor(item.discipline, manualLines)} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
