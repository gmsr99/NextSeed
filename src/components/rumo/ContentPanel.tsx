// P-46 fase 2: um conteúdo, um painel. Abre a partir do Calendário e das
// Áreas; é aqui que se muda o estado. Mudar aqui vê-se logo nas duas vistas
// (useContentStatus invalida todas as consultas do estado).
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { OpenContext, type PanelContent } from "./openContent";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Circle, Clock, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import InfoTip from "@/components/InfoTip";
import { useToast } from "@/hooks/use-toast";
import { useChildren } from "@/hooks/useChildren";
import { useAnnualPlans } from "@/hooks/useAnnualPlan";
import { useContentStatus } from "@/hooks/useContentStatus";
import { supabase } from "@/lib/supabase";
import { GC_DISCIPLINE_LABELS } from "@/lib/gcConstants";
import { CONTENT_STATUSES, STATUS_CHOICE, whereInPlan } from "@/lib/contentStatus";
import type { ContentProgressStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICON: Record<ContentProgressStatus, typeof Circle> = { a_aprender: Circle, em_progresso: Clock, dominado: CheckCircle2 };
const PERIOD: Record<string, string> = { "1": "1.º período", "2": "2.º período", "3": "3.º período" };

export function ContentPanelProvider({ childId, children }: { childId: string | null; children: ReactNode }) {
  const [item, setItem] = useState<PanelContent | null>(null);
  const open = useCallback((c: PanelContent) => setItem(c), []);
  return (
    <OpenContext.Provider value={childId ? open : null}>
      {children}
      {childId && <ContentPanel childId={childId} item={item} onClose={() => setItem(null)} />}
    </OpenContext.Provider>
  );
}

function ContentPanel({ childId, item, onClose }: { childId: string; item: PanelContent | null; onClose: () => void }) {
  const { children } = useChildren();
  const { plans } = useAnnualPlans(children, new Date());
  const { setStatus, saving } = useContentStatus();
  const { toast } = useToast();
  const child = children.find((c) => c.id === childId);
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => setSaved(null), [item?.id]);

  const { data: row, isLoading } = useQuery({
    queryKey: ["content-detail", childId, item?.id],
    enabled: !!item,
    queryFn: async () => {
      const { data } = await supabase
        .from("child_content_progress").select("status, notes")
        .eq("child_id", childId).eq("content_id", item!.id).maybeSingle();
      return data;
    },
  });
  const current = (row?.status as ContentProgressStatus | undefined) ?? "a_aprender";
  const where = item ? whereInPlan(plans[childId], item.id) : null;

  const choose = async (status: ContentProgressStatus) => {
    if (!item || status === current) return;
    try {
      await setStatus({ childId, contentId: item.id, status });
      // Confirmação dentro do painel (um aviso flutuante roubava o primeiro Escape)
      setSaved(STATUS_CHOICE[status].label);
    } catch {
      toast({ title: "Não foi possível guardar", description: "Tentem outra vez daqui a pouco.", variant: "destructive" });
    }
  };

  return (
    <Sheet open={!!item} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        {item && (
          <>
            <SheetHeader className="text-left">
              <SheetDescription>
                {GC_DISCIPLINE_LABELS[item.discipline] ?? item.discipline}
                {item.domain ? ` · ${item.domain}` : ""}
                {child ? ` · ${child.name}` : ""}
              </SheetDescription>
              <SheetTitle className="text-lg leading-snug">{item.content}</SheetTitle>
            </SheetHeader>

            <div className="mt-5 space-y-5">
              <p className="text-sm text-muted-foreground">
                {where === null
                  ? "Fora do rumo deste ano."
                  : where.period === "all"
                    ? "No rumo: ao longo do ano, sem semana marcada."
                    : `No rumo: ${PERIOD[where.period] ?? ""}, ${where.from === where.to ? `semana ${where.from}` : `semanas ${where.from} a ${where.to}`}.`}
              </p>

              <fieldset className="space-y-2">
                <legend className="mb-2 flex items-center gap-1 text-sm font-semibold">
                  Estado
                  <InfoTip label="Estado do conteúdo">
                    O estado é o mesmo no Calendário, nas Áreas e no plano semanal. Mudar não apaga nada.
                  </InfoTip>
                </legend>
                <div role="radiogroup" aria-label="Estado do conteúdo" className="grid gap-2">
                  {CONTENT_STATUSES.map((st) => {
                    const Icon = ICON[st];
                    const on = current === st;
                    return (
                      <div key={st} className="flex items-start gap-1">
                        <button
                          type="button" role="radio" aria-checked={on} disabled={saving || isLoading}
                          onClick={() => choose(st)}
                          className={cn(
                            "flex flex-1 items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                            on ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50",
                          )}
                        >
                          <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", on ? "text-primary" : "text-muted-foreground")} aria-hidden />
                          <span>
                            <span className="block text-sm font-medium">{STATUS_CHOICE[st].label}</span>
                            <span className="block text-xs text-muted-foreground">{STATUS_CHOICE[st].hint}</span>
                          </span>
                        </button>
                        {st === "em_progresso" && (
                          <InfoTip label="Precisa de mais" className="mt-3">
                            É o que o fecho da semana grava quando marcam "precisa de mais": o tema foi dado e volta em revisões curtas.
                          </InfoTip>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="min-h-4 text-xs text-muted-foreground" aria-live="polite">
                  {saving
                    ? <span className="flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" aria-hidden /> A guardar…</span>
                    : saved ? `Guardado: ${saved}. Já se vê no Calendário e nas Áreas.` : null}
                </p>
              </fieldset>

              {row?.notes && (
                <div className="space-y-1">
                  <p className="text-sm font-semibold">Nota</p>
                  <p className="whitespace-pre-line text-sm text-muted-foreground">{row.notes}</p>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
