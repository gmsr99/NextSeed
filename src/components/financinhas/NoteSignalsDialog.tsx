// Financinhas · I-23: depois de uma nota do adulto (ex.: um registo do Diário),
// propõe os sinais "o que observar" que a nota parece descrever. Nada é
// confirmado sozinho: o adulto escolhe, um a um, "Vi isto" ou "Não é isto".
// "Não é isto" só tira a proposta daqui: o sinal continua por confirmar.
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, X, Check } from "lucide-react";
import { LEVEL_LABELS, skillByCode } from "@/lib/financinhas/catalog";
import type { SignalProposal } from "@/lib/financinhas/noteSignals";
import type { FinSignal } from "@/lib/types";

export interface NoteSignalGroup {
  childName: string;
  levels: Record<string, number>;
  proposals: SignalProposal<FinSignal>[];
}

type Estado = "confirmado" | "recusado";

export default function NoteSignalsDialog({ open, onOpenChange, groups, busy, onConfirm, onDecline }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: NoteSignalGroup[];
  busy: boolean;
  onConfirm: (s: FinSignal) => Promise<void>;
  onDecline?: (s: FinSignal) => void;
}) {
  const [estado, setEstado] = useState<Record<string, Estado>>({});
  const [erro, setErro] = useState<string | null>(null);
  const multi = groups.length > 1;
  const total = groups.reduce((n, g) => n + g.proposals.length, 0);
  const decididos = Object.keys(estado).length;

  const confirmar = async (s: FinSignal) => {
    setErro(null);
    try {
      await onConfirm(s);
      setEstado((e) => ({ ...e, [s.id]: "confirmado" }));
    } catch {
      setErro("Não foi possível guardar. Tenta outra vez daqui a pouco.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-lg sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Isto parece um sinal da Financinhas</DialogTitle>
          <DialogDescription>
            O que escreveste lembra um sinal que estavam a observar. Confirma só o que viste acontecer: o nível nunca sobe sozinho.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {groups.map((g) => (
            <section key={g.childName} className="space-y-2" aria-label={multi ? g.childName : undefined}>
              {multi && <h3 className="text-sm font-semibold">{g.childName}</h3>}
              <ul className="space-y-2">
                {g.proposals.map(({ signal: s, porque }) => {
                  const skill = skillByCode(s.skill_code);
                  const atual = g.levels[s.skill_code];
                  const novo = Math.max(atual ?? 0, s.target_level);
                  const st = estado[s.id];
                  return (
                    <li key={s.id} className="rounded-lg border p-3 space-y-2" data-testid="proposta-sinal">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{s.skill_code} · {skill?.name}</Badge>
                        <span className="text-xs text-muted-foreground">se confirmares: {atual ?? "—"} → {novo} ({LEVEL_LABELS[novo]})</span>
                      </div>
                      <p className="text-sm">{s.description}</p>
                      {porque.length > 0 && (
                        <p className="text-xs text-muted-foreground">Porque escreveste: {porque.map((w) => `"${w}"`).join(", ")}</p>
                      )}
                      {st === "confirmado" ? (
                        <p className="flex items-center gap-1 text-sm font-medium text-primary"><Check className="h-4 w-4" /> Confirmado</p>
                      ) : st === "recusado" ? (
                        <p className="text-sm text-muted-foreground">Fica por confirmar, como estava.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" disabled={busy} onClick={() => confirmar(s)}><Eye className="h-4 w-4 mr-1" /> Vi isto</Button>
                          <Button size="sm" variant="ghost" disabled={busy} onClick={() => { setEstado((e) => ({ ...e, [s.id]: "recusado" })); onDecline?.(s); }}>
                            <X className="h-4 w-4 mr-1" /> Não é isto
                          </Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
        </div>

        <DialogFooter>
          <Button variant={decididos === total ? "default" : "outline"} onClick={() => onOpenChange(false)}>
            {decididos === total ? "Feito" : "Decidir depois"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
