// I-45: "O que quer usar?" — no arranque e quando um adulto aceita um convite.
import { useState, type ComponentType } from "react";
import { BookOpen, Layers, Loader2 } from "lucide-react";
import { FinancinhasBadge, FinancinhasIcon } from "./FinancinhasMark";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import type { SpacesPick } from "@/lib/spaces";
import { cn } from "@/lib/utils";

const OPTIONS: { id: SpacesPick; title: string; text: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "nexseed", title: "NexSeed", icon: BookOpen,
    text: "Para conduzir o ensino em casa: o plano da semana, o Rumo do ano, o Diário, o portefólio e os relatórios para a escola." },
  { id: "financinhas", title: "Financinhas", icon: FinancinhasIcon,
    text: "Só a literacia financeira: uma história e uma atividade por semana para as crianças aprenderem a decidir com dinheiro." },
  { id: "ambas", title: "As duas", icon: Layers,
    text: "Tudo. Passam de uma para a outra com um seletor no topo." },
];

export default function SpacesChoice({ initial = "nexseed", busy = false, onConfirm, confirmLabel = "Continuar", allowFinancinhas = true }: {
  initial?: SpacesPick;
  busy?: boolean;
  onConfirm: (pick: SpacesPick) => void;
  confirmLabel?: string;
  /** Migração 064: sem a Financinhas ligada e sem poder ligá-la, só a NexSeed */
  allowFinancinhas?: boolean;
}) {
  const options = allowFinancinhas ? OPTIONS : OPTIONS.filter((o) => o.id === "nexseed");
  const [pick, setPick] = useState<SpacesPick>(initial);
  const chosenPick: SpacesPick = allowFinancinhas ? pick : "nexseed";
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          O que querem usar?
          <InfoTip label="O que querem usar">
            Podem mudar quando quiserem em Definições › O que uso na app. Mudar não apaga nada.
          </InfoTip>
        </h1>
        <p className="text-muted-foreground">Cada adulto da família escolhe o que vê.</p>
      </div>
      <div role="radiogroup" aria-label="O que querem usar" className="grid gap-3">
        {options.map((o) => (
          <button
            key={o.id} type="button" role="radio" aria-checked={chosenPick === o.id} onClick={() => setPick(o.id)}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              chosenPick === o.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50",
            )}
          >
            {o.id === "financinhas" ? (
              <FinancinhasBadge size={36} className="shrink-0" />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><o.icon className="h-5 w-5" /></span>
            )}
            <span>
              <span className="block font-semibold">{o.title}</span>
              <span className="block text-sm text-muted-foreground leading-snug">{o.text}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <Button size="lg" disabled={busy} onClick={() => onConfirm(chosenPick)}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{confirmLabel}
        </Button>
      </div>
    </div>
  );
}
