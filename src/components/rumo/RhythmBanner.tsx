// P-46: faixa "Ritmo do ano" no topo do Rumo do ano. Uma linha, sem alarme;
// um clique abre o mesmo detalhe do Início.
import { useState } from "react";
import { Activity, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import InfoTip from "@/components/InfoTip";
import { useChildren } from "@/hooks/useChildren";
import { useDashboardYear } from "@/hooks/useDashboardYear";
import { paceState } from "@/lib/dashboard";
import { rhythmLine } from "@/lib/rumo";
import { cn } from "@/lib/utils";
import { PACE_TONE } from "@/lib/paceTones";
import { YearPaceDetail } from "./YearPace";

export default function RhythmBanner() {
  const { children } = useChildren();
  const today = new Date();
  const year = useDashboardYear(children, today);
  const [open, setOpen] = useState(false);
  const clock = year.clock;
  if (year.isLoading || !clock || year.total.total === 0) return null;
  const line = rhythmLine(year.total, clock);

  return (
    <>
      <div className={cn("flex items-center gap-1 rounded-xl border px-1", line.colored ? PACE_TONE[line.state] : "border-border bg-card text-foreground")}>
        <button
          type="button" onClick={() => setOpen(true)} data-tour="rumo-ritmo"
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-haspopup="dialog"
        >
          <Activity className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
          <span className="hidden shrink-0 text-xs font-medium uppercase tracking-wider opacity-70 sm:inline">Ritmo do ano</span>
          <span className="min-w-0 flex-1 font-medium sm:truncate">{line.text}</span>
          <ChevronRight className="h-4 w-4 shrink-0 opacity-50" aria-hidden />
        </button>
        <InfoTip label="Ritmo do ano">
          Compara o que já deram com o que o rumo previa até hoje. É uma orientação, não uma dívida: o que não for dado passa para a semana seguinte.
        </InfoTip>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Ritmo do ano</DialogTitle>
            <DialogDescription>{line.text}</DialogDescription>
          </DialogHeader>
          <YearPaceDetail rows={year.rows} clock={clock} total={year.total} yearState={paceState(year.total, clock)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
