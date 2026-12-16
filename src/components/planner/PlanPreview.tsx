import { useState } from "react";
import ActivityDetailDialog from "./ActivityDetailDialog";
import { planLabelForChild } from "@/lib/childDisciplines";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { slotText, childDailyMinutes } from "@/lib/essentialPlan";
import { childDayHours, timeLabel } from "@/lib/planHours";
import type { WeekRoutine } from "@/lib/familyRoutine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, HelpCircle, RefreshCw, Camera } from "lucide-react";
import { splitPortfolio, weekPortfolioList } from "@/lib/portfolioHints";
import { DISCIPLINE_LABELS, DISCIPLINE_COLORS, DAY_LABELS, type GeneratedPlanItem } from "@/lib/planGenerator";
import type { Child } from "@/lib/types";
import type { ManualWeek } from "@/lib/manualWeek";
import ManualWeekBox from "./ManualWeekBox";

/** Chave estável de um item do plano (ainda sem id de BD na pré-visualização). */
export function planItemKey(item: GeneratedPlanItem): string {
  return `${item.child_id}|${item.day_of_week}|${item.time_slot}|${item.sort_order}`;
}

// Detects and parses inline reading text: "texto... | Pergunta: ..."
function parseInlineText(description: string): { text: string; question: string } | null {
  const idx = description.indexOf(" | Pergunta:");
  if (idx === -1) return null;
  return {
    text: description.slice(0, idx).trim(),
    question: description.slice(idx + " | Pergunta:".length).trim(),
  };
}

function PortfolioHint({ hint }: { hint: string }) {
  if (!hint) return null;
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-emerald-800">
      <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>Para o portefólio: <span className="font-normal">{hint}</span></span>
    </p>
  );
}

function ActivityDescription({ description: raw }: { description: string }) {
  // R-10: a sugestão de portefólio vem no fim da descrição
  const { text: description, hint } = splitPortfolio(raw);
  const inline = parseInlineText(description);
  if (!inline) {
    return (
      <>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
        <PortfolioHint hint={hint} />
      </>
    );
  }
  return (
    <div className="mt-1 space-y-1.5">
      <p className="text-xs text-foreground/80 leading-relaxed bg-white/60 rounded-lg p-2 border border-border/40">
        {inline.text}
      </p>
      <div className="flex items-start gap-1.5">
        <HelpCircle className="h-3.5 w-3.5 text-primary/60 shrink-0 mt-0.5" />
        <p className="text-xs text-primary/80 font-medium">{inline.question}</p>
      </div>
      <PortfolioHint hint={hint} />
    </div>
  );
}

/** Resumo da semana: o que guardar para o portefólio desta criança. */
function PortfolioSummary({ childId, planItems }: { childId: string; planItems: GeneratedPlanItem[] }) {
  const list = weekPortfolioList(planItems, childId);
  if (list.length === 0) return null;
  return (
    <Card className="border-emerald-200 bg-emerald-50/60">
      <CardContent className="p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
          <Camera className="h-4 w-4" /> Para o portefólio esta semana
        </p>
        <ul className="mt-2 space-y-1.5">
          {list.map((x, i) => (
            <li key={i} className="text-xs text-emerald-900">
              <span className="font-medium">{DAY_LABELS[x.day_of_week - 1]} · {x.title}:</span> {x.hint}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-emerald-800/80">
          Chegam estas. O resto da semana não precisa de ficar registado.
        </p>
      </CardContent>
    </Card>
  );
}

// Color palette for children in the family view (up to 5 children)
const CHILD_COLORS = [
  { bg: "#DBEAFE", border: "#3B82F6", text: "#1D4ED8" }, // blue
  { bg: "#D1FAE5", border: "#10B981", text: "#065F46" }, // green
  { bg: "#FEF3C7", border: "#F59E0B", text: "#92400E" }, // amber
  { bg: "#EDE9FE", border: "#8B5CF6", text: "#5B21B6" }, // purple
  { bg: "#FCE7F3", border: "#EC4899", text: "#9D174D" }, // pink
];

interface PlanPreviewProps {
  children: Child[];
  planItems: GeneratedPlanItem[];
  /** Fio condutor da semana (P-16) */
  weekTheme?: string;
  /** Regenerar uma atividade inline (FASE 3.2.1). Omisso → sem botão. */
  onRegenerateItem?: (item: GeneratedPlanItem) => void;
  /** planItemKey do item em regeneração (desativa os restantes botões). */
  regeneratingKey?: string | null;
  /** P-27: mostrar horas (por omissão, não: mostra a duração) */
  hours?: boolean;
  /** V-23: blocos fixos do horário (ritual, relaxamento, almoço, saídas), só para ver */
  fixedItems?: GeneratedPlanItem[];
  /** P-47: páginas ou lição de cada manual nesta semana, por criança */
  manualWeek?: ManualWeek;
  /** P-17: a semana da família, para as horas fixas (e as horas sugeridas no modo horas) */
  routine?: WeekRoutine | null;
}

interface ChildViewProps {
  child: Child;
  /** P-51: abrir o detalhe da atividade */
  onOpenItem?: (item: GeneratedPlanItem) => void;
  planItems: GeneratedPlanItem[];
  onRegenerateItem?: (item: GeneratedPlanItem) => void;
  regeneratingKey?: string | null;
  hours?: boolean;
  fixedItems?: GeneratedPlanItem[];
  routine?: WeekRoutine | null;
}

// Per-child view (existing)
function ChildView({ child, planItems, onRegenerateItem, regeneratingKey, hours = false, fixedItems = [], onOpenItem, routine = null }: ChildViewProps) {
  const childItems = planItems.filter((i) => i.child_id === child.id);
  const childFixed = fixedItems.filter((i) => i.child_id === child.id);
  return (
    <div className="space-y-4 mt-4">
      <PortfolioSummary childId={child.id} planItems={planItems} />
      {[1, 2, 3, 4, 5].map((day) => {
        const dayItems = childItems
          .filter((i) => i.day_of_week === day)
          .sort((a, b) => a.sort_order - b.sort_order);
        if (dayItems.length === 0) return null;
        // V-23: os blocos fixos aparecem entre as atividades, pela hora
        const dayFixed = childFixed.filter((i) => i.day_of_week === day);
        const sorted = [...dayItems, ...dayFixed].sort((a, b) => a.time_slot.localeCompare(b.time_slot) || a.sort_order - b.sort_order);
        // P-17: horas pela idade (modo horas) e horas fixas da família; sem nada disto, como antes
        const dayHours = childDayHours(child, day, sorted, routine, hours);
        const merged = dayHours ? dayHours.order : sorted;
        return (
          <Card key={day} className="border-border/60" data-testid={`plano-dia-${day}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                {DAY_LABELS[day - 1]}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {merged.map((item, idx) => {
                if (item.is_fixed) {
                  return (
                    <div key={`f${idx}`} className="flex gap-3 rounded-lg bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
                      <div className="w-24 shrink-0">{hours ? timeLabel(dayHours?.hours.get(item), true, item.time_slot) : ""}</div>
                      <div className="flex-1">{item.title}</div>
                    </div>
                  );
                }
                const color = DISCIPLINE_COLORS[item.discipline] ?? "#E5E7EB";
                return (
                  <div
                    key={idx}
                    data-plan-item={item.discipline}
                    className="flex gap-3 rounded-xl p-3"
                    style={{ backgroundColor: color + "22", borderLeft: `3px solid ${color}` }}
                  >
                    <div className="text-xs text-muted-foreground w-24 shrink-0 pt-0.5" data-testid="hora-atividade">
                      {timeLabel(dayHours?.hours.get(item), hours, slotText(item, child.school_year, hours, childDailyMinutes(child)))}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant="secondary"
                          className="text-xs"
                          style={{ backgroundColor: color + "44" }}
                        >
                          {planLabelForChild(item.discipline, child, DISCIPLINE_LABELS)}
                        </Badge>
                        {/* Leitura fica de fora: os 4 episódios são uma história contínua */}
                        {onRegenerateItem && item.discipline !== "reading" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 ml-auto shrink-0 text-muted-foreground hover:text-primary"
                            title="Regenerar esta atividade"
                            disabled={!!regeneratingKey}
                            onClick={() => onRegenerateItem(item)}
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${regeneratingKey === planItemKey(item) ? "animate-spin" : ""}`}
                            />
                          </Button>
                        )}
                      </div>
                      <button type="button" onClick={() => onOpenItem?.(item)} aria-haspopup="dialog" aria-label={`Ver o detalhe de ${item.title}`}
                        className="text-left text-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">{item.title}</button>
                      <ActivityDescription description={item.description} />
                      {item.materials.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {item.materials.map((m, mi) => (
                            <span key={mi} className="text-xs bg-muted rounded px-2 py-0.5 text-muted-foreground">
                              {m}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// Family unified view — all children by day, color-coded per child
function FamilyView({ children, planItems, hours = false, onOpenItem, routine = null }: { children: Child[]; planItems: GeneratedPlanItem[]; hours?: boolean; onOpenItem?: (item: GeneratedPlanItem) => void; routine?: WeekRoutine | null }) {
  const childColorMap = new Map(children.map((c, i) => [c.id, CHILD_COLORS[i % CHILD_COLORS.length]]));
  const childNameMap = new Map(children.map((c) => [c.id, c.name.split(" ")[0]]));

  return (
    <div className="space-y-4 mt-4">
      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        {children.map((c, i) => {
          const col = CHILD_COLORS[i % CHILD_COLORS.length];
          return (
            <span
              key={c.id}
              className="text-xs font-medium px-3 py-1 rounded-full border"
              style={{ backgroundColor: col.bg, borderColor: col.border, color: col.text }}
            >
              {c.name}
            </span>
          );
        })}
      </div>

      {[1, 2, 3, 4, 5].map((day) => {
        const dayItems = planItems
          .filter((i) => i.day_of_week === day)
          .sort((a, b) => a.time_slot.localeCompare(b.time_slot) || a.sort_order - b.sort_order);
        if (dayItems.length === 0) return null;

        // P-17: na vista da família fica a grelha de sempre; as horas fixas aparecem em cada atividade
        const pinned = new Map<GeneratedPlanItem, string>();
        for (const c of children) {
          const dh = childDayHours(c, day, dayItems, routine, false);
          dh?.hours.forEach((h, it) => { if (h.pinned) pinned.set(it, timeLabel(h, false, "")); });
        }

        // Group by time_slot
        const bySlot = new Map<string, GeneratedPlanItem[]>();
        for (const item of dayItems) {
          if (!bySlot.has(item.time_slot)) bySlot.set(item.time_slot, []);
          bySlot.get(item.time_slot)!.push(item);
        }

        return (
          <Card key={day} className="border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                {DAY_LABELS[day - 1]}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[...bySlot.entries()].map(([slot, items]) => (
                <div key={slot} className="flex gap-3">
                  <div className="text-xs text-muted-foreground w-24 shrink-0 pt-2">{hours ? slot : ""}</div>
                  <div className="flex-1 space-y-2">
                    {items.map((item, idx) => {
                      const col = childColorMap.get(item.child_id) ?? CHILD_COLORS[0];
                      const childName = childNameMap.get(item.child_id) ?? "";
                      const itemChild = children.find((c) => c.id === item.child_id);
                      return (
                        <div
                          key={idx}
                          className="rounded-xl p-2.5"
                          style={{ backgroundColor: col.bg, borderLeft: `3px solid ${col.border}` }}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="text-xs font-semibold px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: col.border + "22", color: col.text }}
                            >
                              {childName}
                            </span>
                            <span className="text-xs" style={{ color: col.text + "99" }}>
                              {planLabelForChild(item.discipline, itemChild, DISCIPLINE_LABELS)}
                            </span>
                            {pinned.has(item) && (
                              <span className="text-xs font-medium" style={{ color: col.text }} data-testid="hora-fixa">{pinned.get(item)}</span>
                            )}
                          </div>
                          <button type="button" onClick={() => onOpenItem?.(item)} aria-haspopup="dialog" aria-label={`Ver o detalhe de ${item.title}`}
                            className="text-left text-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">{item.title}</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function PlanPreview({ children, planItems, weekTheme, onRegenerateItem, regeneratingKey, hours = false, fixedItems = [], manualWeek = {}, routine = null }: PlanPreviewProps) {
  const showFamilyTab = children.length > 1;
  // P-51: detalhe da atividade
  const [open, setOpen] = useState<GeneratedPlanItem | null>(null);
  const openChild = open ? children.find((c) => c.id === open.child_id) ?? null : null;
  const defaultTab = showFamilyTab ? "familia" : children[0]?.id ?? "familia";

  return (
    <>
    {weekTheme && (
      <div className="mb-4 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
        <span className="font-semibold text-foreground">Fio condutor da semana:</span>{" "}
        <span className="text-foreground">{weekTheme}</span>
        <p className="mt-0.5 text-xs text-muted-foreground">É o tema que liga as disciplinas e as crianças ao longo da semana.</p>
      </div>
    )}
    <ManualWeekBox children={children} manualWeek={manualWeek} className="mb-4" />
    <Tabs defaultValue={defaultTab}>
      {/* max-w-full + overflow: em mobile com várias crianças as tabs deslizam */}
      <TabsList className="max-w-full overflow-x-auto justify-start" data-tour="plano-preview">
        {showFamilyTab && (
          <TabsTrigger value="familia" className="gap-1.5">
            <Users className="h-3.5 w-3.5" /> Família
          </TabsTrigger>
        )}
        {children.map((child) => (
          <TabsTrigger key={child.id} value={child.id}>
            {child.name.split(" ")[0]}
          </TabsTrigger>
        ))}
      </TabsList>

      {showFamilyTab && (
        <TabsContent value="familia">
          <FamilyView children={children} planItems={planItems} hours={hours} onOpenItem={setOpen} routine={routine} />
        </TabsContent>
      )}

      {children.map((child) => (
        <TabsContent key={child.id} value={child.id}>
          <ChildView
            child={child}
            planItems={planItems}
            onRegenerateItem={onRegenerateItem}
            regeneratingKey={regeneratingKey}
            hours={hours}
            fixedItems={fixedItems}
            onOpenItem={setOpen}
            routine={routine}
          />
        </TabsContent>
      ))}
    </Tabs>
    <ActivityDetailDialog item={open} child={openChild} manualLines={openChild ? manualWeek[openChild.id] ?? [] : []} onOpenChange={(v) => !v && setOpen(null)} />
    </>
  );
}
