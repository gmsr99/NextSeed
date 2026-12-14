// P-44 (3 dez): "Ver o dia" no Início abre as atividades de hoje em detalhe,
// como no guia que segue por email: modo, objetivo, como se faz, o que o
// adulto explica, materiais, duração e o que guardar para o portefólio.
// Carrega as descrições só quando a janela abre, pelos ids de hoje.
import { planLabelForChild } from "@/lib/childDisciplines";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { supabase } from "@/lib/supabase";
import { activityDetail, modeLabel } from "@/lib/dayDetail";
import { durationLabel, isOptional, childDailyMinutes } from "@/lib/essentialPlan";
import { DISCIPLINE_LABELS } from "@/lib/planGenerator";
import { cn } from "@/lib/utils";
import type { ManualWeek } from "@/lib/manualWeek";

interface Row {
  id: string;
  child_id: string;
  time_slot: string;
  discipline: string;
  title: string;
  description: string | null;
  materials: string[] | null;
}

export default function DayDetailDialog({ open, onOpenChange, itemIds, dayLabel, children, manualWeek = {} }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  itemIds: string[];
  dayLabel: string;
  children: { id: string; name: string; school_year: string | null }[];
  /** P-47: páginas ou lição de cada manual nesta semana, por criança */
  manualWeek?: ManualWeek;
}) {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["day-detail", itemIds],
    enabled: open && itemIds.length > 0,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("weekly_plan_items")
        .select("id, child_id, time_slot, discipline, title, description, materials")
        .in("id", itemIds.slice(0, 60))
        .order("time_slot", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const byChild = children
    .map((c) => ({ child: c, items: (data ?? []).filter((r) => r.child_id === c.id) }))
    .filter((g) => g.items.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-lg sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="capitalize">{dayLabel}</DialogTitle>
          <DialogDescription>O que fazer hoje, como no guia que segue por email.</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : isError ? (
          <p className="text-sm text-muted-foreground">Não foi possível abrir o dia. Tentem outra vez daqui a pouco.</p>
        ) : (
          <div className="space-y-6">
            {byChild.map(({ child, items }) => (
              <section key={child.id} className="space-y-3">
                {byChild.length > 1 && <h3 className="font-semibold text-foreground">{child.name}</h3>}
                {(manualWeek[child.id] ?? []).length > 0 && (
                  <div aria-label="Manuais desta semana" className="rounded-lg bg-muted/40 px-3 py-2 text-sm">
                    <p className="text-xs font-medium text-muted-foreground">Manuais desta semana</p>
                    <ul className="mt-0.5 space-y-0.5">
                      {manualWeek[child.id].map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  </div>
                )}
                {items.map((r) => <ActivityDetailArticle key={r.id} item={r} child={child} />)}
              </section>
            ))}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={() => { onOpenChange(false); navigate("/weekly-planner"); }}>Abrir no Planeador</Button>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Uma atividade em detalhe (P-44 "Ver o dia"; P-51 Planeador). */
export function ActivityDetailArticle({ item: r, child, manualLines = [], showTitle = true }: {
  item: { title: string; discipline: string; description: string | null; materials: string[] | null };
  child: { name: string; school_year: string | null };
  /** P-51: manuais da semana desta criança (página ou lição), quando a disciplina tem manual */
  manualLines?: string[];
  showTitle?: boolean;
}) {
  const d = activityDetail(r.description);
  const optional = isOptional({ title: r.title });
  return (
    <article className={cn("rounded-xl border p-4 space-y-2", optional && "opacity-80")}>
      <header className="space-y-0.5">
        <p className="text-xs text-muted-foreground">
          {planLabelForChild(r.discipline, child, DISCIPLINE_LABELS)}
          {child.school_year ? ` · ${durationLabel(child.school_year, childDailyMinutes(child))}` : ""}
          {d.mode ? ` · ${modeLabel(d.mode)}` : ""}
        </p>
        {showTitle && <h4 className="font-semibold leading-snug">{r.title}</h4>}
      </header>
      {d.reading ? (
        <div className="space-y-2 text-sm">
          <p className="whitespace-pre-line">{d.reading.text}</p>
          {d.reading.question && <p><span className="font-medium">Pergunta:</span> {d.reading.question}</p>}
          {d.reading.discussion && <p><span className="font-medium">Para conversarem:</span> {d.reading.discussion}</p>}
        </div>
      ) : (
        <div className="space-y-2 text-sm">
          {d.objective && <p><span className="font-medium">Objetivo:</span> {d.objective}</p>}
          {d.steps && <p><span className="font-medium">Como se faz:</span> {d.steps}</p>}
          {d.explain && (
            <p className="rounded-lg bg-primary/5 p-3">
              <span className="inline-flex items-center gap-1 font-medium">
                Para explicar
                <InfoTip label="Para explicar">O que dizer à criança antes de começar, com exemplos. Não precisam de mais nada.</InfoTip>
              </span>{" "}
              {d.explain}
            </p>
          )}
        </div>
      )}
      {(r.materials?.length ?? 0) > 0 && (
        <p className="text-xs text-muted-foreground"><span className="font-medium">Materiais:</span> {r.materials!.join(", ")}</p>
      )}
      {d.portfolio && (
        <p className="text-xs text-muted-foreground"><span className="font-medium">Para o portefólio:</span> {d.portfolio}</p>
      )}
      {manualLines.length > 0 && (
        <div className="text-xs text-muted-foreground" aria-label="Manual desta semana">
          <span className="font-medium">Manual:</span> {manualLines.map((l) => l.replace(/^📖\s*/u, "")).join(" · ")}
        </div>
      )}
    </article>
  );
}
