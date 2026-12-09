// I-58 · /equipa/funil: da conta criada ao plano Família, só com agregados
// (funnel_metrics, migração 056). Só a equipa.
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";

interface Funnel {
  dias: number; contas: number; criancas: number; primeiro_plano: number; regeneracoes: number;
  manual: number; outra_semana: number; familia: number; mediana_minutos_ate_1o_plano: number | null; ate_10_minutos: number;
}
const STAGES: [keyof Funnel, string][] = [
  ["contas", "Conta criada"], ["criancas", "Crianças"], ["primeiro_plano", "1.º plano"], ["regeneracoes", "Regenerou"],
  ["manual", "Juntou um manual"], ["outra_semana", "Pediu outra semana"], ["familia", "Plano Família"],
];

export default function EquipaFunil() {
  const team = useIsTeamAdmin();
  const [dias, setDias] = useState(90);
  const q = useQuery({
    queryKey: ["funil", dias],
    enabled: team.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("funnel_metrics" as never, { p_days: dias } as never);
      if (error) throw error;
      return data as unknown as Funnel;
    },
  });
  if (team.isLoading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!team.isAdmin) return <Navigate to="/" replace />;
  const f = q.data;
  const top = f?.contas || 1;
  return (
    <AppLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold">Funil até ao primeiro plano</h1>
          <p className="mt-1 text-muted-foreground">Contas criadas nos últimos {dias} dias. Só números, sem nenhuma família identificável.</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Período">
          {[30, 90, 365].map((d) => <Button key={d} size="sm" variant={d === dias ? "default" : "outline"} onClick={() => setDias(d)}>{d} dias</Button>)}
        </div>
        {q.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
        {q.isError && <p className="text-sm text-destructive">Não foi possível carregar o funil.</p>}
        {f && (
          <>
            <ol className="space-y-2" data-testid="funil">
              {STAGES.map(([k, label]) => {
                const n = Number(f[k] ?? 0);
                return (
                  <li key={k} className="space-y-1">
                    <div className="flex justify-between text-sm"><span>{label}</span><span className="font-semibold">{n}</span></div>
                    <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${Math.round((n / top) * 100)}%` }} /></div>
                  </li>
                );
              })}
            </ol>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              Mediana da conta ao 1.º plano: <strong className="text-foreground">{f.mediana_minutos_ate_1o_plano === null ? "—" : `${Math.round(f.mediana_minutos_ate_1o_plano)} min`}</strong> · em 10 minutos ou menos: <strong className="text-foreground">{f.ate_10_minutos}</strong>
              <InfoTip label="Meta">Meta da semana de experiência: o primeiro plano em menos de 10 minutos depois de criar a conta.</InfoTip>
            </p>
          </>
        )}
      </div>
    </AppLayout>
  );
}
