// I-55 · Definições (só a equipa, enquanto a navegação nova não abrir às
// famílias): escolher entre a navegação nova e a antiga, para comparar.
import { Compass } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import InfoTip from "@/components/InfoTip";
import { useNavV2 } from "@/hooks/useNavV2";

export default function NavChoiceCard() {
  const nav = useNavV2();
  if (!nav.canChoose) return null;
  return (
    <section className="rounded-2xl border bg-card p-6 space-y-2" aria-labelledby="nav-escolha">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-muted-foreground" />
          <h2 id="nav-escolha" className="text-lg font-semibold">Navegação nova</h2>
          <InfoTip label="Navegação nova">Cinco entradas (Hoje, Semana, Ano, Registo, Comunidade) e, no telemóvel, uma barra em baixo. Só a equipa a vê até ser aberta a todos.</InfoTip>
        </div>
        <Switch
          checked={nav.enabled}
          onCheckedChange={(v) => nav.setPref(v ? "v2" : "v1")}
          aria-label="Navegação nova"
        />
      </div>
      <p className="text-sm text-muted-foreground">Só a equipa vê isto. Desliguem para ver a app como as famílias a veem hoje.</p>
    </section>
  );
}
