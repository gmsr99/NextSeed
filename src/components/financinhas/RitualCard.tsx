import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Loader2 } from "lucide-react";
import { FLOOR_BY_TIER, NOTEBOOK_BY_TIER, jarName, jarsFor, ritualSteps, type Tier } from "@/lib/financinhas/catalog";
import { formatEuros } from "@/lib/financinhas/engine";
import { floorPending, type RitualEntry } from "@/lib/financinhas/ritual";
import type { FinRitual, FinSignal } from "@/lib/types";
import { WEEKDAYS, parseEuros } from "./StartProfileCard";

export default function RitualCard({
  tier, jarsSession = null, weekday, allowanceCents, weekStart, current, previous, ritualSignals = [], saving, onSave,
}: {
  tier: Tier;
  /** I-64: a última sessão do trilho dada (null no ciclo semanal): decide os frascos ativos. */
  jarsSession?: number | null;
  weekday: number;
  allowanceCents: number | null;
  weekStart: string;
  current: FinRitual | null;
  previous: FinRitual | null;
  /** I-38: sinais que o ritual propôs e ainda estão por confirmar. */
  ritualSignals?: FinSignal[];
  saving: boolean;
  onSave: (e: RitualEntry) => void;
}) {
  const young = tier === "5-6";
  const jars = jarsFor(tier, jarsSession);
  const [amount, setAmount] = useState("");
  const [choice, setChoice] = useState("");
  const [floorUsed, setFloorUsed] = useState(false);
  const [floorRestored, setFloorRestored] = useState(false);
  const [question, setQuestion] = useState("");

  useEffect(() => {
    const cents = current?.amount_cents ?? allowanceCents;
    setAmount(cents != null ? (cents / 100).toFixed(2).replace(".", ",") : "");
    setChoice(current?.choice_text ?? "");
    setFloorUsed(current?.floor_used ?? false);
    setFloorRestored(current?.floor_restored ?? false);
    setQuestion(current?.question ?? "");
  }, [current, allowanceCents, weekStart]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ritual da semanada</CardTitle>
        <CardDescription>
          5 minutos, todas as semanas à {WEEKDAYS[weekday - 1]}{allowanceCents != null ? `, ${formatEuros(allowanceCents)}` : ""}. {current ? "Já registado esta semana: podes corrigir." : "Depois de o fazerem, regista em 30 segundos."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!current && floorPending(previous) && (
          <p className="text-sm rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3">
            Na semana passada o chão do 🐷 foi usado e ainda não foi reposto. Repõe-se antes de tudo nesta semanada. Se for ela a lembrar-se, é o momento mais importante do modelo: celebra.
          </p>
        )}

        <Collapsible>
          <CollapsibleTrigger className="flex items-center gap-1 text-sm font-medium text-primary">Os 5 passos e os mealheiros <ChevronDown className="h-4 w-4" /></CollapsibleTrigger>
          <CollapsibleContent className="pt-3 space-y-3 text-sm">
            <ol className="list-decimal pl-5 space-y-1">{ritualSteps(jars).map((s) => <li key={s}>{s}</li>)}</ol>
            {jars.length > 0 && (
              <ul className="space-y-1" data-testid="fin-frascos">
                {jars.map((p) => <li key={p.emoji}>{p.emoji} <strong>{jarName(p, tier)}</strong>: {p.what}</li>)}
              </ul>
            )}
            {tier === "5-6" && <p className="text-muted-foreground">Aos 5–6 anos os frascos entram aos poucos: primeiro 🐷 e 🎯, o ❤️ mais tarde no trilho. O 🚀 só a partir dos 7 anos.</p>}
            <p><strong>O chão:</strong> {FLOOR_BY_TIER[tier]}</p>
            <p><strong>Caderninho (em papel, é dela):</strong> {NOTEBOOK_BY_TIER[tier]}</p>
          </CollapsibleContent>
        </Collapsible>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="rit-amount">Quanto recebeu (€)</Label>
            <Input id="rit-amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rit-question">A pergunta que fizeste (opcional)</Label>
            <Input id="rit-question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="o que é que quase compraste e não compraste?" />
          </div>
        </div>
        {/* Também nos 5–6 anos: a criança não escreve, mas diz em voz alta o que
            escolheu, e é essa frase que dá o sinal de DC1 (V-41). */}
        <div className="space-y-1.5">
          <Label htmlFor="rit-choice">
            {young ? "O que ela disse que escolheu, e em vez de quê (se disse)" : "\"Escolhi ___ em vez de ___\" (o que ela escreveu, se escreveu)"}
          </Label>
          <Input id="rit-choice" value={choice} onChange={(e) => setChoice(e.target.value)} placeholder={young ? "guardei para o carrinho em vez de gastar nos chupas" : "escolhi o livro em vez dos cromos"} />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
          <div className="flex items-center gap-2">
            <Switch id="rit-floor" checked={floorUsed} onCheckedChange={(v) => { setFloorUsed(v); if (!v) setFloorRestored(false); }} />
            <Label htmlFor="rit-floor" className="font-normal">Usou o chão do 🐷</Label>
          </div>
          {floorUsed && (
            <div className="flex items-center gap-2">
              <Switch id="rit-restored" checked={floorRestored} onCheckedChange={setFloorRestored} />
              <Label htmlFor="rit-restored" className="font-normal">E já o repôs</Label>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Tu não escreves no caderninho nem corriges as contas. Isto fica só na app, para veres a evolução.</p>
        <p className="text-xs text-muted-foreground">
          O registo não sobe níveis: propõe sinais para confirmares. A frase da escolha propõe DC1 (escolher entre opções); usar o chão e repô-lo propõe GP3 (poupar para proteção).
        </p>
        {ritualSignals.length > 0 && (
          <div className="rounded-lg border border-primary/40 p-3 text-sm space-y-1">
            <p className="font-medium">Por confirmar em "O que observar":</p>
            <ul className="list-disc pl-5">
              {ritualSignals.map((x) => <li key={x.id}>{x.skill_code} · {x.description}</li>)}
            </ul>
          </div>
        )}
        <Button
          disabled={saving}
          onClick={() => onSave({ done: true, amount_cents: parseEuros(amount), choice_text: choice, floor_used: floorUsed, floor_restored: floorRestored, question })}
        >
          {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} {current ? "Atualizar o registo" : "Fizemos o ritual"}
        </Button>
      </CardContent>
    </Card>
  );
}
