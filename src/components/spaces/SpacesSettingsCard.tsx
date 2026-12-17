// I-45: Definições › "O que uso na app". Cada adulto escolhe os seus espaços;
// qualquer adulto desliga a Financinhas para a família; ligar só a equipa ou
// uma família do piloto (migração 064). A quem não pode ligar, a Financinhas
// nem aparece aqui.
import { useState } from "react";
import { useNavigate } from "react-router";
import { LayoutGrid } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import InfoTip from "@/components/InfoTip";
import { useToast } from "@/hooks/use-toast";
import { useSpaces } from "@/contexts/SpacesContext";
import type { Space } from "@/lib/spaces";

const OPTIONS: { id: Space; title: string; text: string }[] = [
  { id: "nexseed", title: "NexSeed", text: "O plano da semana, o Rumo do ano, o Diário, o portefólio e os relatórios." },
  { id: "financinhas", title: "Financinhas", text: "Uma atividade por semana para as crianças aprenderem a decidir com dinheiro." },
];

export default function SpacesSettingsCard() {
  const s = useSpaces();
  const { toast } = useToast();
  const [confirmOff, setConfirmOff] = useState(false);
  const navigate = useNavigate();

  if (!s.available) return null;

  // Sem a Financinhas ligada e sem poder ligá-la: só a NexSeed, sem interruptor
  const showFinancinhas = s.familyFinancinhas || s.canEnableFinancinhas;
  const options = showFinancinhas ? OPTIONS : OPTIONS.filter((o) => o.id !== "financinhas");
  const chosen = new Set(s.chosen);
  const toggle = async (id: Space, on: boolean) => {
    const next = SPACE_ORDER.filter((x) => (x === id ? on : chosen.has(x)));
    if (next.length === 0) {
      toast({ title: "Fica pelo menos um", description: "Escolham a NexSeed, a Financinhas ou as duas." });
      return;
    }
    try {
      const addsNexseed = id === "nexseed" && on && !s.nexseed;
      await s.setSpaces(next);
      // Juntou a NexSeed: o arranque mostra só o que falta (sem repetir crianças nem nome)
      if (addsNexseed) { navigate("/onboarding?completar=nexseed"); return; }
      toast({ title: "Guardado", description: next.length === 2 ? "Vão ver as duas, com um seletor no topo." : `Vão ver só a ${next[0] === "nexseed" ? "NexSeed" : "Financinhas"}.` });
    } catch {
      toast({ title: "Não foi possível guardar", description: "Tentem outra vez daqui a pouco.", variant: "destructive" });
    }
  };
  const setFamily = async (on: boolean) => {
    try {
      await s.setFamilyFinancinhas(on);
      setConfirmOff(false);
      toast({ title: on ? "Financinhas ligada" : "Financinhas desligada", description: on ? "Tudo o que já tinham voltou a aparecer." : "Nada foi apagado. Se voltarem a ligar, está tudo lá." });
    } catch {
      toast({ title: "Não foi possível mudar", description: "Tentem outra vez daqui a pouco.", variant: "destructive" });
    }
  };

  return (
    <section className="rounded-2xl border bg-card p-6 space-y-5" aria-labelledby="o-que-uso">
      <div className="flex items-center gap-2">
        <LayoutGrid className="h-5 w-5 text-muted-foreground" />
        <h2 id="o-que-uso" className="text-lg font-semibold">O que uso na app</h2>
        <InfoTip label="O que uso na app">
          Cada adulto escolhe o que vê. Não muda o que os outros adultos da família veem, nem apaga nada.
        </InfoTip>
      </div>

      <div className="space-y-3">
        {options.map((o) => {
          const disabled = s.saving || (o.id === "financinhas" && !s.familyFinancinhas);
          return (
            <div key={o.id} className="flex items-start gap-3">
              <Checkbox
                id={`space-${o.id}`} checked={chosen.has(o.id) && (o.id !== "financinhas" || s.familyFinancinhas)}
                disabled={disabled} onCheckedChange={(v) => toggle(o.id, v === true)}
              />
              <div className="space-y-0.5">
                <Label htmlFor={`space-${o.id}`} className="flex items-center gap-1">
                  {o.title}
                  <InfoTip label={o.title}>{o.text}</InfoTip>
                </Label>
                <p className="text-xs text-muted-foreground">{o.text}</p>
              </div>
            </div>
          );
        })}
        {s.fallbackToNexseed && (
          <p className="rounded-lg bg-muted/60 p-3 text-sm">
            Escolheram só a Financinhas, mas ela está desligada para a família. Por agora veem a NexSeed.
          </p>
        )}
      </div>

      {showFinancinhas && (
      <div className="rounded-lg border border-border/60 p-4 space-y-2">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="family-financinhas" className="flex items-center gap-1 font-medium">
            Financinhas para a família
            <InfoTip label="Financinhas para a família">
              Desligar só esconde a Financinhas de todos os adultos da família. Nada é apagado: ao voltar a ligar, o histórico está todo lá.
            </InfoTip>
          </Label>
          <Switch
            id="family-financinhas" checked={s.familyFinancinhas} disabled={s.saving}
            onCheckedChange={(on) => (on ? setFamily(true) : setConfirmOff(true))}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {s.familyFinancinhas
            ? "Ligada: cada adulto escolhe acima se a quer ver."
            : "Desligada: não aparece a ninguém da família, em nenhum ecrã, PDF ou email."}
        </p>
        {confirmOff && (
          <div className="rounded-lg bg-muted/60 p-3 text-sm space-y-2" role="alert">
            <p>Desligar esconde a Financinhas a todos os adultos da família. As aulas, as observações e os rituais ficam guardados e voltam se a ligarem outra vez.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground text-sm disabled:opacity-50" disabled={s.saving} onClick={() => setFamily(false)}>
                Sim, desligar
              </button>
              <button type="button" className="rounded-md px-3 py-1.5 text-sm hover:bg-muted" onClick={() => setConfirmOff(false)}>Cancelar</button>
            </div>
          </div>
        )}
      </div>
      )}
    </section>
  );
}

const SPACE_ORDER: Space[] = ["nexseed", "financinhas"];
