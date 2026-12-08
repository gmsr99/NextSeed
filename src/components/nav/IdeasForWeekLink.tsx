// I-55 · "Ideias para a semana" dentro da Semana: Projetos, Ideias rápidas e
// Missões do Mundo deixam o menu e passam a estar aqui, onde se usam.
import { Link } from "react-router-dom";
import { Lightbulb } from "lucide-react";
import InfoTip from "@/components/InfoTip";
import { useNavV2 } from "@/hooks/useNavV2";

export default function IdeasForWeekLink() {
  const nav = useNavV2();
  if (!nav.enabled) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-border/60 bg-card px-4 py-2.5 text-sm" data-testid="ideias-semana">
      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
        <Lightbulb className="h-4 w-4 text-primary" /> Ideias para a semana
        <InfoTip label="Ideias para a semana">Projetos longos, ideias rápidas para um dia livre e as Missões do Mundo. Usem-nas para encher uma tarde ou para inspirar o plano.</InfoTip>
      </span>
      <Link to="/projects" className="text-primary underline-offset-4 hover:underline">Projetos</Link>
      <Link to="/creative-engine" className="text-primary underline-offset-4 hover:underline">Ideias rápidas</Link>
      <Link to="/world-missions" className="text-primary underline-offset-4 hover:underline">Missões do Mundo</Link>
    </div>
  );
}
