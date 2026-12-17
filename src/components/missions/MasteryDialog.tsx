// I-29 (versão completa): "Vi isto". O adulto regista o passo seguinte (um só),
// com uma nota opcional que fica só para a família (nunca vai à IA). Ao chegar
// ao Sozinho ou ao Ensino alguém, sugere um momento de celebrar, a próxima
// missão e guardar como Marco. Sem pontos, prémios, "faltam N" nem comparação.
// I-67: em "O que já viram", o último registo tem "Foi engano" durante 7 dias.
import { useState } from "react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Mission } from "@/lib/worldMissionsContent";
import type { PathStep } from "@/lib/missionPath";
import {
  CELEBRATE_PROMPT, MASTERY_STEPS, type MasteryLevel, nextObservation, shouldCelebrate, stepInfo, undoTargetLabel,
} from "@/lib/missionMastery";
import type { MasteryEvent } from "@/hooks/useMissionMastery";

export interface ObserveResult { level: MasteryLevel; next: Mission | null; title: PathStep | null }

interface Props {
  mission: Mission | null;
  childName: string;
  level: MasteryLevel;
  history: MasteryEvent[];
  open: boolean;
  onClose: () => void;
  /** Grava o passo; devolve o que mostrar a seguir (ou lança erro). */
  onObserve: (level: MasteryLevel, note: string) => Promise<ObserveResult>;
  onSaveMilestone: (level: MasteryLevel) => Promise<void>;
  onOpenMission: (m: Mission) => void;
  /** I-67: o registo que ainda se pode apagar (o último, 7 dias), e o passo a que se volta */
  undoable?: MasteryEvent | null;
  undoTo?: MasteryLevel;
  onUndo?: (ev: MasteryEvent) => Promise<void>;
}

export function MasteryDialog({ mission, childName, level, history, open, onClose, onObserve, onSaveMilestone, onOpenMission, undoable = null, undoTo = 0, onUndo }: Props) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [done, setDone] = useState<ObserveResult | null>(null);
  const [milestone, setMilestone] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [undo, setUndo] = useState<"idle" | "confirm" | "deleting" | "error" | "deleted">("idle");
  const [undoneTo, setUndoneTo] = useState<MasteryLevel>(0);

  const close = () => {
    setNote(""); setSaving(false); setError(false); setDone(null); setMilestone("idle"); setUndo("idle");
    onClose();
  };

  if (!mission) return null;
  const target = nextObservation(level);
  const targetInfo = target ? stepInfo(target) : null;
  const who = childName || "a criança";

  const save = async () => {
    if (!target) return;
    setSaving(true); setError(false);
    try {
      const r = await onObserve(target, note);
      setDone(r);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const confirmUndo = async () => {
    if (!undoable || !onUndo) return;
    const to = undoTo;
    setUndo("deleting");
    try { await onUndo(undoable); setUndoneTo(to); setUndo("deleted"); } catch { setUndo("error"); }
  };

  const saveMilestone = async () => {
    if (!done) return;
    setMilestone("saving");
    try { await onSaveMilestone(done.level); setMilestone("saved"); } catch { setMilestone("error"); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) close(); }}>
      <DialogContent className="max-w-md rounded-3xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        {!done ? (
          <>
            <div className="text-center space-y-1">
              <span className="text-4xl">{mission.icon}</span>
              <DialogTitle className="font-heading text-xl">{mission.name}</DialogTitle>
              <DialogDescription>O que viste?</DialogDescription>
            </div>

            <ol className="grid grid-cols-4 gap-1.5" aria-label="Passos desta missão">
              {MASTERY_STEPS.map((s) => (
                <li
                  key={s.level}
                  className={`rounded-xl border px-1 py-2 text-center text-[11px] leading-tight ${
                    s.level <= level ? "bg-primary/10 border-primary/30 text-foreground"
                      : s.level === target ? "border-primary border-dashed text-foreground" : "border-border text-muted-foreground"
                  }`}
                >
                  <span className="block text-base">{s.icon}</span>{s.label}
                </li>
              ))}
            </ol>

            {targetInfo ? (
              <>
                <p className="text-sm text-foreground">
                  Vi {who} <strong>{targetInfo.seen}</strong>.
                </p>
                <div className="space-y-1">
                  <label htmlFor="mastery-note" className="text-xs font-medium text-muted-foreground">Nota (opcional)</label>
                  <Textarea
                    id="mastery-note"
                    value={note}
                    maxLength={280}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Por exemplo: pôs os copos sem eu dizer nada."
                    className="min-h-[72px]"
                  />
                  <p className="text-[11px] text-muted-foreground">A nota fica só para a vossa família. Não vai para a IA.</p>
                </div>
                {error && <p className="text-sm text-destructive">Não foi possível guardar. Tentem outra vez daqui a pouco.</p>}
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={close}>Agora não</Button>
                  <Button className="flex-1" onClick={save} disabled={saving}>{saving ? "A guardar…" : "Vi isto"}</Button>
                </div>
                <p className="text-[11px] text-muted-foreground text-center">Um passo de cada vez. Se tocarem por engano, podem apagar o último registo nos 7 dias seguintes.</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground text-center">{who} já ensina esta missão a alguém. É o último passo.</p>
            )}

            {undo === "deleted" && (
              <p className="text-sm text-emerald-700" role="status">Registo apagado. O passo voltou a {undoTargetLabel(undoneTo)}.</p>
            )}

            {history.length > 0 && (
              <div className="space-y-1.5 border-t border-border pt-3" data-testid="o-que-ja-viram">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">O que já viram</p>
                <ul className="space-y-1">
                  {history.map((h) => {
                    const canUndo = !!onUndo && undoable?.id === h.id;
                    return (
                      <li key={h.id} className="text-xs text-muted-foreground">
                        <div className="flex items-start justify-between gap-2">
                          <span>
                            {format(new Date(h.observed_at), "d MMM yyyy", { locale: pt })} · {stepInfo(h.level as MasteryLevel)?.label}
                            {h.note ? <span className="text-foreground"> · {h.note}</span> : null}
                          </span>
                          {canUndo && undo !== "confirm" && undo !== "deleting" && (
                            <button
                              type="button"
                              onClick={() => setUndo("confirm")}
                              className="shrink-0 text-xs font-medium text-primary underline-offset-2 hover:underline"
                            >
                              Foi engano
                            </button>
                          )}
                        </div>
                        {canUndo && (undo === "confirm" || undo === "deleting") && (
                          <div
                            ref={(el) => el?.scrollIntoView?.({ block: "nearest", behavior: "smooth" })}
                            className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2 text-foreground"
                            role="group"
                            aria-label="Confirmar Foi engano"
                          >
                            <p className="text-sm">Apagar este registo? O passo volta a {undoTargetLabel(undoTo)}.{h.note ? " A nota também é apagada." : ""}</p>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" className="flex-1" onClick={() => setUndo("idle")} disabled={undo === "deleting"}>Cancelar</Button>
                              <Button size="sm" variant="destructive" className="flex-1" onClick={confirmUndo} disabled={undo === "deleting"}>
                                {undo === "deleting" ? "A apagar…" : "Apagar"}
                              </Button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {undo === "error" && <p className="text-sm text-destructive">Não foi possível apagar. Tentem outra vez daqui a pouco.</p>}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4 text-center" data-testid="mastery-done">
            <span className="text-5xl">{stepInfo(done.level)?.icon}</span>
            <DialogTitle className="font-heading text-xl">Ficou guardado: {stepInfo(done.level)?.label}</DialogTitle>
            <DialogDescription className="sr-only">Passo registado</DialogDescription>
            {shouldCelebrate(done.level) && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1 text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">Para celebrar juntos</p>
                <p className="text-sm text-foreground">"{CELEBRATE_PROMPT}"</p>
              </div>
            )}
            {done.title && (
              <p className="text-sm text-foreground">
                {done.title.icon} {who} chegou a <strong>{done.title.name}</strong>.
              </p>
            )}
            {done.next && (
              <button
                type="button"
                onClick={() => { const m = done.next!; close(); onOpenMission(m); }}
                className="w-full rounded-2xl border border-primary/30 bg-primary/5 p-3 text-left text-sm hover:bg-primary/10"
              >
                <span className="block text-xs font-semibold uppercase tracking-wider text-primary">Próxima missão sugerida</span>
                {done.next.icon} {done.next.name}
              </button>
            )}
            {shouldCelebrate(done.level) && (
              milestone === "saved" ? (
                <p className="text-sm text-primary">Guardado nos Marcos da criança.</p>
              ) : (
                <Button variant="outline" className="w-full" onClick={saveMilestone} disabled={milestone === "saving"}>
                  {milestone === "saving" ? "A guardar…" : "Guardar como Marco"}
                </Button>
              )
            )}
            {milestone === "error" && <p className="text-sm text-destructive">Não foi possível guardar o Marco.</p>}
            <Button className="w-full" onClick={close}>Fechar</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
