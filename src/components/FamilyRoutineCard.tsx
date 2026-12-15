// A nossa semana (P-18, versão mínima do P-04): que dias estudam, quais são
// curtos e se há saída "Ver Mundo" à sexta. O plano semanal, o horário e o
// guia seguem isto. Sem nada escolhido, fica a semana de sempre.
import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import InfoTip from "@/components/InfoTip";
import { useFamilyRoutine } from "@/hooks/useFamilyRoutine";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  PIN_LABELS, PINNABLE_DISCIPLINES, closePins, hasPins, pinRows, removePin, setPin, validPinHour, type PinDiscipline,
} from "@/lib/planHours";
import {
  DAY_MODE_LABELS, DEFAULT_ROUTINE, DEFAULT_SUMMER, OUTING_LABELS, SUMMER_FACTOR_LABELS, routineOutings, routineSummary,
  type DayMode, type OutingPart, type SummerRule, type WeekRoutine,
} from "@/lib/familyRoutine";

const DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];
const MODES: DayMode[] = ["full", "short", "free", "off"];
const OUTING_PARTS: OutingPart[] = ["none", "morning", "afternoon", "day"];
const SUMMER_FACTORS: SummerRule["factor"][] = [0.66, 0.5];

// P-04: as datas do verão guardam-se sem ano (MM-DD); o campo de data mostra-as neste ano
const YEAR = new Date().getFullYear();
const toDateInput = (md: string) => `${YEAR}-${md}`;
const fromDateInput = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v.slice(5) : null);

export default function FamilyRoutineCard() {
  const { routine, available, summerAvailable, isLoading, save, reset } = useFamilyRoutine();
  const { toast } = useToast();
  const current = routine ?? DEFAULT_ROUTINE;

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<WeekRoutine>(current);
  // P-17: a hora fixa que se está a acrescentar
  const [pinDisc, setPinDisc] = useState<PinDiscipline>("math");
  const [pinHour, setPinHour] = useState("10:00");
  const [pinDays, setPinDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const noStudy = draft.days.every((d) => d === "off");

  const openDialog = () => {
    setDraft({ days: [...current.days], outing: current.outing, outings: routineOutings(current), hours: current.hours === true, summer: current.summer ?? null, ...(current.pins ? { pins: [...current.pins] } : {}) });
    setPinDays([1, 2, 3, 4, 5].filter((d) => current.days[d - 1] !== "off"));
    setOpen(true);
  };
  const setDay = (i: number, mode: DayMode) =>
    setDraft((d) => {
      const days = d.days.map((x, j) => (j === i ? mode : x));
      // Dia sem estudo: sem saída
      const outings = routineOutings(d).map((o, j) => (j === i && mode === "off" ? "none" : o));
      return { ...d, days, outings, outing: outings[4] === "day" };
    });
  const setOuting = (i: number, part: OutingPart) =>
    setDraft((d) => {
      const outings = routineOutings(d).map((o, j) => (j === i ? part : o));
      return { ...d, outings, outing: outings[4] === "day" };
    });
  const draftOutings = routineOutings(draft);
  const setSummer = (patch: Partial<SummerRule> | null) =>
    setDraft((d) => ({ ...d, summer: patch === null ? null : { ...(d.summer ?? DEFAULT_SUMMER), ...patch } }));

  const addPin = () => setDraft((d) => ({ ...d, pins: setPin(d.pins, pinDisc, pinHour, pinDays.filter((x) => d.days[x - 1] !== "off")) }));
  const dropPin = (disc: PinDiscipline, hour: string) =>
    setDraft((d) => {
      const pins = removePin(d.pins, disc, hour);
      if (hasPins(pins)) return { ...d, pins };
      const { pins: _p, ...rest } = d;
      return rest;
    });
  const rows = pinRows(draft.pins);
  const close = closePins(draft.pins);

  const onSave = async () => {
    try {
      await save.mutateAsync(draft);
      setOpen(false);
      toast({ title: "Semana guardada", description: "Os próximos planos seguem os vossos dias." });
    } catch (e) {
      const msg = e instanceof Error && /^(A opção das horas|O verão)/.test(e.message) ? e.message : "Tenta outra vez daqui a pouco.";
      toast({ title: "Não foi possível guardar tudo", description: msg, variant: "destructive" });
    }
  };
  const onReset = async () => {
    try {
      await reset.mutateAsync();
      setOpen(false);
      toast({ title: "Semana de sempre reposta", description: "Segunda a sexta, sem Ver Mundo." });
    } catch {
      toast({ title: "Não foi possível repor", variant: "destructive" });
    }
  };

  if (isLoading) return null;

  return (
    <Card className="border-border/60" data-tour="nossa-semana">
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <CalendarClock className="hidden h-5 w-5 shrink-0 text-primary sm:block" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">A vossa semana: {routineSummary(routine)}</p>
          <p className="text-xs text-muted-foreground">
            {available
              ? "Escolham os dias em que estudam, os que são curtos e se há um dia habitual de Ver Mundo. Em cada semana, o Planeador deixa mudar."
              : "Escolher os vossos dias de estudo fica disponível depois de uma atualização que já pedimos. Até lá, o plano usa segunda a sexta."}
          </p>
        </div>
        {available && (
          <Button variant="outline" size="sm" onClick={openDialog}>Ajustar a semana</Button>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] overflow-y-auto overflow-x-hidden rounded-lg sm:max-w-lg [&>*]:min-w-0">
          <DialogHeader>
            <DialogTitle>A nossa semana</DialogTitle>
            <DialogDescription>
              Como é uma semana normal de estudo cá em casa. O plano só põe atividades nos dias de estudo.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              {DAYS.map((day, i) => (
                <div key={day} className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
                  <Label htmlFor={`day-${i}`} className="w-full shrink-0 sm:w-20">{day}</Label>
                  <Select value={draft.days[i]} onValueChange={(v) => setDay(i, v as DayMode)}>
                    <SelectTrigger id={`day-${i}`} className="min-w-0 flex-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MODES.map((m) => (
                        <SelectItem key={m} value={m}>{DAY_MODE_LABELS[m]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={draftOutings[i]} onValueChange={(v) => setOuting(i, v as OutingPart)} disabled={draft.days[i] === "off"}>
                    <SelectTrigger aria-label={`Ver Mundo à ${day.toLowerCase()}`} className="min-w-0 flex-1 sm:max-w-[11rem]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OUTING_PARTS.map((o) => (
                        <SelectItem key={o} value={o}>{OUTING_LABELS[o]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                Dia curto: só a manhã, com Português e Matemática (cerca de 1 hora). Bom para dias com outras atividades
                fora de casa. Dia livre: sem currículo; fica o momento da manhã em família e a leitura em voz alta.
                Ver Mundo (uma visita, uma ida a uma comunidade, um passeio): em qualquer dia, de manhã, à tarde ou o dia
                todo, as vezes que quiserem; o plano prepara-a convosco e essa parte do dia fica sem currículo. É o vosso
                ponto de partida: em cada semana podem mudá-la no Planeador, ou não sair.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <Switch
                id="routine-hours" checked={draft.hours === true}
                onCheckedChange={(v) => setDraft((d) => ({ ...d, hours: v }))}
              />
              <div>
                <Label htmlFor="routine-hours">Mostrar horas no horário</Label>
                <InfoTip label="Mostrar horas no horário">
                  Muda o horário e a folha da semana que imprimem. As atividades do plano são as mesmas, com ou sem horas.
                </InfoTip>
                <p className="text-xs text-muted-foreground">
                  {draft.hours
                    ? "O horário sugere horas para cada bloco."
                    : "Sem horas: o horário mostra a ordem dos blocos e quanto tempo dura cada atividade, pela idade. As horas ficam convosco."}
                </p>
              </div>
            </div>


            {/* P-17: horas fixas (opcional), para os dois modos */}
            <div className="space-y-2 rounded-md border border-border/60 p-3" data-testid="horas-fixas">
              <div>
                <Label>Horas fixas (opcional)</Label>
                <InfoTip label="Horas fixas">
                  Uma atividade que fazem sempre à mesma hora, por exemplo, Matemática às 10:00. Vale para todas as crianças,
                  nos dias escolhidos. As outras atividades arrumam-se à volta. O que o plano tem não muda.
                </InfoTip>
                <p className="text-xs text-muted-foreground">
                  {draft.hours
                    ? "As outras horas são sugeridas pela idade e pelo tempo de cada criança."
                    : "Só estas atividades mostram a hora; as outras continuam sem horas."}
                </p>
              </div>
              {rows.length > 0 && (
                <ul className="space-y-1">
                  {rows.map((r) => (
                    <li key={`${r.discipline}-${r.hour}`} className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0">
                        {PIN_LABELS[r.discipline]} às {r.hour}
                        <span className="text-xs text-muted-foreground"> · {r.days.length === 5 ? "todos os dias" : r.days.map((x) => DAYS[x - 1].toLowerCase()).join(", ")}</span>
                      </span>
                      <Button variant="ghost" size="sm" onClick={() => dropPin(r.discipline, r.hour)}
                        aria-label={`Tirar ${PIN_LABELS[r.discipline]} às ${r.hour}`}>Tirar</Button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Select value={pinDisc} onValueChange={(v) => setPinDisc(v as PinDiscipline)}>
                  <SelectTrigger aria-label="Atividade com hora fixa" className="h-9 min-w-0 flex-1 sm:max-w-[12rem]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PINNABLE_DISCIPLINES.map((d) => (
                      <SelectItem key={d} value={d}>{PIN_LABELS[d]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="time" step={300} aria-label="Hora da atividade" className="h-9 w-[7.5rem]"
                  value={pinHour} onChange={(e) => setPinHour(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {DAYS.map((day, i) => (
                  <label key={day} className="flex items-center gap-1.5 text-xs">
                    <Checkbox
                      checked={pinDays.includes(i + 1)} disabled={draft.days[i] === "off"}
                      onCheckedChange={(v) => setPinDays((p) => (v ? [...p, i + 1] : p.filter((x) => x !== i + 1)))}
                    />
                    {day}
                  </label>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={addPin}
                disabled={!validPinHour(pinHour) || !pinDays.some((x) => draft.days[x - 1] !== "off")}>
                Pôr esta hora
              </Button>
              {!validPinHour(pinHour) && pinHour && (
                <p className="text-xs text-muted-foreground">Escolham uma hora entre as 07:00 e as 21:59.</p>
              )}
              {close.length > 0 && (
                <p className="text-xs text-muted-foreground" aria-live="polite">
                  {close.map((c) => `${DAYS[c.day - 1]}: ${PIN_LABELS[c.a]} e ${PIN_LABELS[c.b]} ficam muito perto`).join("; ")}.
                  {" "}A que vem depois passa para logo a seguir à outra.
                </p>
              )}
            </div>

            {summerAvailable && (
              <div className="flex items-start gap-3">
                <Switch
                  id="routine-summer" checked={!!draft.summer}
                  onCheckedChange={(v) => setSummer(v ? {} : null)}
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <Label htmlFor="routine-summer">No verão, menos tempo?</Label>
                  <p className="text-xs text-muted-foreground">
                    Entre estas datas, cada criança tem menos atividades por dia. Repete-se todos os anos.
                  </p>
                  {draft.summer && (
                    <>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="summer-from" className="w-5 text-xs">De</Label>
                          <Input
                            id="summer-from" type="date" className="h-9 w-[9.5rem]"
                            value={toDateInput(draft.summer.from)}
                            onChange={(e) => { const md = fromDateInput(e.target.value); if (md) setSummer({ from: md }); }}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Label htmlFor="summer-to" className="w-5 text-xs">a</Label>
                          <Input
                            id="summer-to" type="date" className="h-9 w-[9.5rem]"
                            value={toDateInput(draft.summer.to)}
                            onChange={(e) => { const md = fromDateInput(e.target.value); if (md) setSummer({ to: md }); }}
                          />
                        </div>
                      </div>
                      <Select value={String(draft.summer.factor)} onValueChange={(v) => setSummer({ factor: Number(v) as SummerRule["factor"] })}>
                        <SelectTrigger aria-label="Quanto menos no verão" className="h-9 w-full sm:w-[14rem]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {SUMMER_FACTORS.map((f) => (
                            <SelectItem key={f} value={String(f)}>{SUMMER_FACTOR_LABELS[f]}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                  )}
                </div>
              </div>
            )}

            <p className="text-xs text-muted-foreground" aria-live="polite">
              {noStudy ? "Escolham pelo menos um dia de estudo." : `Fica assim: ${routineSummary(draft)}.`}
            </p>
          </div>

          {/* Nota do Elton (29 nov): os três botões lado a lado não cabiam e cortavam
              a janela à direita. Em ecrãs estreitos ficam em coluna. */}
          <DialogFooter className="flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-between">
            {routine ? (
              <Button variant="ghost" onClick={onReset} disabled={reset.isPending}>Repor a semana de sempre</Button>
            ) : <span className="hidden sm:block" />}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={onSave} disabled={noStudy || save.isPending}>
                {save.isPending ? "A guardar…" : "Guardar"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
