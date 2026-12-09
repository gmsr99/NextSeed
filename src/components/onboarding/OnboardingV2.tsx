// I-58 · Caminho curto até ao 1.º plano (flag onboarding_v2: hoje, a equipa e
// as contas de teste). Três ecrãs, só o que muda o plano, e o plano gera-se
// logo a seguir. O resto (metodologia, manuais, extracurriculares, nome da
// família) fica para depois, com valores por omissão.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InfoTip from "@/components/InfoTip";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useSpaces } from "@/contexts/SpacesContext";
import { useChildren } from "@/hooks/useChildren";
import { useFamilyRoutine } from "@/hooks/useFamilyRoutine";
import { supabase } from "@/lib/supabase";
import { track } from "@/lib/analytics";
import { SCHOOL_YEARS } from "@/lib/planGenerator";
import {
  INTEREST_SUGGESTIONS, ONBOARDING_V2_STEPS, WEEKDAYS, approxBirthDate, buildRoutine, canContinueChildren, type DayLength,
} from "@/lib/onboardingV2";
import { cn } from "@/lib/utils";

interface Kid { name: string; schoolYear: string; interest: string }
const emptyKid = (): Kid => ({ name: "", schoolYear: "", interest: "" });

export default function OnboardingV2() {
  const navigate = useNavigate();
  const { family, updateOnboarding } = useAuth();
  const spaces = useSpaces();
  const { children, createChild } = useChildren();
  const { save: saveRoutine } = useFamilyRoutine();
  const [step, setStep] = useState(0);
  const [kids, setKids] = useState<Kid[]>(() => (children.length ? [] : [emptyKid()]));
  const [days, setDays] = useState([true, true, true, true, true]);
  const [length, setLength] = useState<DayLength>("full");
  const [busy, setBusy] = useState(false);

  const setKid = (i: number, patch: Partial<Kid>) => setKids((ks) => ks.map((k, j) => (j === i ? { ...k, ...patch } : k)));
  const hasChildren = children.length > 0 || kids.length > 0;
  const kidsOk = (children.length > 0 && kids.length === 0) || canContinueChildren(kids);

  const fail = (title: string) => toast({ title, description: navigator.onLine === false ? "Sem ligação à internet. Tentem quando voltar a rede." : "Tentem outra vez daqui a pouco.", variant: "destructive" });

  const saveChildren = async () => {
    if (!family) return;
    setBusy(true);
    try {
      for (const k of kids) {
        await createChild.mutateAsync({
          family_id: family.id, name: k.name.trim(), birth_date: approxBirthDate(k.schoolYear, new Date()),
          school_year: k.schoolYear, school: null, curriculum: null, manuals: null,
          interests: k.interest.trim() ? [k.interest.trim()] : [], learning_preferences: null, learning_pace: null,
        });
      }
      setKids([]);
      track("onboarding_children", { n: children.length + kids.length });
      setStep(1);
    } catch {
      fail("Não foi possível guardar as crianças");
    } finally {
      setBusy(false);
    }
  };

  const saveWeek = async () => {
    setBusy(true);
    try {
      await saveRoutine.mutateAsync(buildRoutine(days, length));
      setStep(2);
    } catch {
      fail("Não foi possível guardar a semana");
    } finally {
      setBusy(false);
    }
  };

  const generate = async (interestsByChild: Record<string, string>) => {
    setBusy(true);
    try {
      // interesses (opcionais) guardados na ficha da criança: o plano usa-os
      for (const c of children) {
        const v = interestsByChild[c.id]?.trim();
        if (v) await supabase.from("children").update({ interests: [v], updated_at: new Date().toISOString() }).eq("id", c.id);
      }
      if (!spaces.hasChoice) await spaces.setSpaces(["nexseed"]).catch(() => undefined);
      supabase.functions.invoke("send-welcome-email").catch(() => { /* o email é secundário */ });
      await updateOnboarding({ onboarding_completed_at: new Date().toISOString(), onboarding_step: 4 });
      track("onboarding_completed", { versao: "v2" });
      navigate("/weekly-planner?primeiro=1", { replace: true });
    } catch {
      fail("Não foi possível continuar");
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-lg space-y-6 p-4 sm:p-6" data-testid="arranque-v2">
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Passo {step + 1} de {ONBOARDING_V2_STEPS.length} · {ONBOARDING_V2_STEPS[step]}</p>
        <div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / ONBOARDING_V2_STEPS.length) * 100}%` }} /></div>
      </div>

      {step === 0 && (
        <section className="space-y-4" aria-labelledby="arr-criancas">
          <div>
            <h1 id="arr-criancas" className="font-heading text-2xl font-bold">Para quem é o plano?</h1>
            <p className="text-muted-foreground">O nome (ou uma alcunha) e o ano de cada criança. O resto fica para depois.</p>
          </div>
          {children.length > 0 && (
            <p className="text-sm text-muted-foreground">Já estão: {children.map((c) => c.name).join(", ")}.</p>
          )}
          {kids.map((k, i) => (
            <div key={i} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
              <div className="space-y-1">
                <Label htmlFor={`kid-name-${i}`}>Nome ou alcunha</Label>
                <Input id={`kid-name-${i}`} value={k.name} maxLength={40} onChange={(e) => setKid(i, { name: e.target.value })} placeholder="Ex.: Tó" />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`kid-year-${i}`}>Ano</Label>
                <Select value={k.schoolYear} onValueChange={(v) => setKid(i, { schoolYear: v })}>
                  <SelectTrigger id={`kid-year-${i}`} aria-label={`Ano de ${k.name || "esta criança"}`}><SelectValue placeholder="Escolher" /></SelectTrigger>
                  <SelectContent>{SCHOOL_YEARS.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {kids.length > 1 && (
                <Button variant="ghost" size="icon" onClick={() => setKids((ks) => ks.filter((_, j) => j !== i))} aria-label="Tirar esta criança"><Trash2 className="h-4 w-4" /></Button>
              )}
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => setKids((ks) => [...ks, emptyKid()])}><Plus className="mr-1 h-4 w-4" /> Outra criança</Button>
          <div className="flex justify-end">
            <Button onClick={kids.length ? saveChildren : () => setStep(1)} disabled={busy || !kidsOk || !hasChildren}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Continuar
            </Button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-4" aria-labelledby="arr-semana">
          <div>
            <h1 id="arr-semana" className="font-heading text-2xl font-bold">Como é a vossa semana?</h1>
            <p className="text-muted-foreground">O plano encaixa nos dias e no tempo que têm.</p>
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Em que dias estudam?</legend>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((d, i) => (
                <button key={d} type="button" aria-pressed={days[i]} onClick={() => setDays((ds) => ds.map((v, j) => (j === i ? !v : v)))}
                  className={cn("min-w-14 rounded-full border px-3 py-1.5 text-sm font-medium", days[i] ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                  {d}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="flex items-center gap-1 text-sm font-medium">
              Quanto tempo por dia?
              <InfoTip label="Tempo por dia">Dias curtos: cerca de duas horas, com 2 a 3 atividades por criança. Dias completos: manhã e um pouco da tarde. Podem mudar dia a dia depois, em "A vossa semana".</InfoTip>
            </legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Tempo por dia">
              {([["short", "Cerca de 2 horas"], ["full", "Manhã e um pouco da tarde"]] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={length === v} onClick={() => setLength(v)}
                  className={cn("rounded-xl border px-4 py-3 text-left text-sm", length === v ? "border-primary bg-primary/10 font-semibold" : "border-border")}>
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(0)}>Voltar</Button>
            <Button onClick={saveWeek} disabled={busy || !days.some(Boolean)}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Continuar</Button>
          </div>
        </section>
      )}

      {step === 2 && <InterestsStep busy={busy} onBack={() => setStep(1)} onGenerate={generate} />}
    </div>
  );
}

function InterestsStep({ busy, onBack, onGenerate }: { busy: boolean; onBack: () => void; onGenerate: (v: Record<string, string>) => void }) {
  const { children } = useChildren();
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(children.map((c) => [c.id, c.interests?.[0] ?? ""])));
  return (
    <section className="space-y-4" aria-labelledby="arr-interesses">
      <div>
        <h1 id="arr-interesses" className="font-heading text-2xl font-bold">Do que gostam agora? <span className="text-base font-normal text-muted-foreground">(opcional)</span></h1>
        <p className="text-muted-foreground">Um interesse por criança dá tema às atividades. A matéria é a do ano.</p>
      </div>
      {children.map((c) => (
        <div key={c.id} className="space-y-2">
          <Label htmlFor={`int-${c.id}`}>{c.name}</Label>
          <Input id={`int-${c.id}`} value={values[c.id] ?? ""} maxLength={40} placeholder="Ex.: dinossauros"
            onChange={(e) => setValues((v) => ({ ...v, [c.id]: e.target.value }))} />
          <div className="flex flex-wrap gap-1.5">
            {INTEREST_SUGGESTIONS.slice(0, 6).map((s) => (
              <button key={s} type="button" onClick={() => setValues((v) => ({ ...v, [c.id]: s }))}
                className="rounded-full border border-border/60 px-2.5 py-1 text-xs hover:bg-muted">{s}</button>
            ))}
          </div>
        </div>
      ))}
      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>Voltar</Button>
        <Button onClick={() => onGenerate(values)} disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Ver o primeiro plano</Button>
      </div>
    </section>
  );
}
