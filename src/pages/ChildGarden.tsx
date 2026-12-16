// I-29 (versão completa): "Mostrar à criança" das Missões do Mundo.
// O jardim das qualidades no ecrã, aberto pelo adulto na conta dele para o
// ver com a criança (a criança não tem conta, login nem notificações).
// Uma criança de cada vez, sem números, pontos, "faltam N" nem comparação.
// Só lê: não grava nada.
import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useChildren } from "@/hooks/useChildren";
import { useMissionMastery } from "@/hooks/useMissionMastery";
import { garden, levelsFor, titleByMastery } from "@/lib/missionMastery";
import { QualityGarden, GardenLegend } from "@/components/missions/QualityGarden";

export default function ChildGarden() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { family } = useAuth();
  const { children } = useChildren();
  const mastery = useMissionMastery();

  const { data: completed = [] } = useQuery({
    queryKey: ["mission-completions-ids", family?.id],
    enabled: !!family,
    queryFn: async () => {
      const { data } = await supabase.from("mission_completions").select("child_id, template_mission_id");
      return (data ?? []) as { child_id: string; template_mission_id: string | null }[];
    },
  });

  const child = children.find((c) => c.id === params.get("crianca")) ?? children[0];
  const levels = useMemo(() => levelsFor(
    mastery.rows.filter((r) => r.child_id === child?.id),
    completed.filter((c) => c.child_id === child?.id).map((c) => c.template_mission_id ?? ""),
  ), [mastery.rows, completed, child?.id]);
  const beds = useMemo(() => garden(levels), [levels]);
  const title = titleByMastery(levels);
  const firstName = child?.name.split(" ")[0] ?? "";

  const back = () => navigate("/world-missions");

  if (mastery.loading) return <div className="p-8 text-muted-foreground">A abrir o jardim…</div>;

  if (!mastery.available || !child) {
    return (
      <div className="mx-auto max-w-xl p-8 space-y-4">
        <p className="text-lg">O jardim das Missões ainda não está disponível.</p>
        <Button variant="outline" onClick={back}><ArrowLeft className="mr-2 h-4 w-4" /> Voltar às Missões</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl p-4 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={back}><ArrowLeft className="mr-1 h-4 w-4" /> Voltar às Missões</Button>
          {children.length > 1 && (
            <div className="flex flex-wrap gap-2" role="tablist">
              {children.map((c) => (
                <Button
                  key={c.id}
                  size="sm"
                  role="tab"
                  aria-selected={c.id === child.id}
                  variant={c.id === child.id ? "default" : "outline"}
                  onClick={() => setParams({ crianca: c.id }, { replace: true })}
                >
                  {c.name.split(" ")[0]}
                </Button>
              ))}
            </div>
          )}
        </div>

        <header className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">O jardim de {firstName}</h1>
          <p className="text-lg text-foreground">
            {title.icon} {title.name}: {title.description.toLowerCase()}.
          </p>
          <p className="text-muted-foreground">Cada planta é uma missão que já fazes sem ajuda.</p>
        </header>

        <QualityGarden beds={beds} large />
        <GardenLegend />

        <section className="rounded-2xl border border-border p-4 space-y-1">
          <h2 className="font-semibold text-primary">Para conversar</h2>
          <p className="text-base">Qual foi a planta que te custou mais a fazer crescer?</p>
          <p className="text-base">Que missão gostavas de ensinar a alguém?</p>
        </section>
      </div>
    </div>
  );
}
