// I-53 · /equipa/financinhas: o que os adultos dizem da Financinhas e como a
// usam. Só team_admins (a RLS e a função das métricas também o garantem).
// Só agregados e respostas sem família, nome nem email.
import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { Download, Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { FIN_SURVEYS, type FinSurveyId } from "@/lib/financinhas/feedback/instruments";
import { TIERS, choiceCounts, finResponsesCsv, share, type FinResponse } from "@/lib/finFeedbackReport";
import { cn } from "@/lib/utils";

const PAGE = 25;
const IDS: FinSurveyId[] = ["I1", "I2", "I3", "I4"];

interface Metrics {
  por_escalao: { tier: string | null; geradas: number; dadas: number; dias_ate_dar: number | null; vi_isto_por_aula: number | null; apagadas_por_dar: number; familias: number }[];
  por_modo: { modo: string; geradas: number; dadas: number }[];
  inqueritos: Record<string, { mostrados: number; respondidos: number }>;
}

const labelOf = (id: FinSurveyId, key: string, value: string) =>
  FIN_SURVEYS[id].questions.find((q) => q.key === key)?.options?.find((o) => o.value === value)?.label ?? value;

export default function EquipaFinancinhas() {
  const team = useIsTeamAdmin();
  const [instrument, setInstrument] = useState<FinSurveyId>("I1");
  const [tier, setTier] = useState<string>("todos");
  const [page, setPage] = useState(0);

  const metrics = useQuery({
    queryKey: ["fin-metrics"],
    enabled: team.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("fin_usage_metrics" as never);
      if (error) throw error;
      return data as unknown as Metrics;
    },
  });

  // Todas as respostas (agregadas no browser; poucas dezenas por mês)
  const responses = useQuery({
    queryKey: ["fin-feedback-responses"],
    enabled: team.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("fin_feedback_responses" as never)
        .select("instrument, tier, track_session, answers, created_at")
        .order("created_at", { ascending: false })
        .limit(2000);
      if (error) throw error;
      return (data ?? []) as FinResponse[];
    },
  });

  const rows = useMemo(() => responses.data ?? [], [responses.data]);
  const filtered = useMemo(
    () => rows.filter((r) => r.instrument === instrument && (tier === "todos" || r.tier === tier)),
    [rows, instrument, tier],
  );
  const counts = useMemo(() => choiceCounts(rows, instrument), [rows, instrument]);

  if (team.isLoading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!team.isAdmin) return <Navigate to="/" replace />;

  const exportCsv = () => {
    const blob = new Blob([finResponsesCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `financinhas-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const openKeys = FIN_SURVEYS[instrument].questions.filter((q) => q.type === "free_text").map((q) => q.key);

  return (
    <AppLayout>
      <div className="max-w-5xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-heading font-bold">Feedback da Financinhas</h1>
            <p className="text-muted-foreground mt-1">Só a equipa vê esta página. Respostas e números agregados, sem nomes nem emails. Ler sempre por escalão.</p>
          </div>
          <Button variant="outline" onClick={exportCsv} disabled={!rows.length}><Download className="h-4 w-4 mr-2" /> Exportar CSV</Button>
        </div>

        {/* Métricas de uso */}
        <section aria-labelledby="uso" className="space-y-3">
          <div className="flex items-center gap-1">
            <h2 id="uso" className="text-lg font-semibold">Uso, por escalão</h2>
            <InfoTip label="Como ler o uso">
              Aulas geradas na app e marcadas como dadas; dias entre gerar e dar; "Vi isto" confirmados por aula dada; aulas por dar que foram apagadas (refeitas ou desistidas). Sem dados de nenhuma criança.
            </InfoTip>
          </div>
          {metrics.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          {metrics.isError && <p className="text-sm text-destructive">Não foi possível carregar as métricas.</p>}
          {metrics.data && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-muted-foreground">
                  <th className="py-1 pr-3">Escalão</th><th className="pr-3">Famílias</th><th className="pr-3">Geradas</th><th className="pr-3">Dadas</th>
                  <th className="pr-3">Dias até dar</th><th className="pr-3">"Vi isto" por aula</th><th>Apagadas por dar</th>
                </tr></thead>
                <tbody>
                  {metrics.data.por_escalao.map((m) => (
                    <tr key={m.tier ?? "sem"} className="border-t">
                      <td className="py-1 pr-3 font-medium">{m.tier ?? "sem escalão"}</td><td className="pr-3">{m.familias}</td>
                      <td className="pr-3">{m.geradas}</td><td className="pr-3">{m.dadas}</td>
                      <td className="pr-3">{m.dias_ate_dar ?? "—"}</td><td className="pr-3">{m.vi_isto_por_aula ?? "—"}</td><td>{m.apagadas_por_dar}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {metrics.data && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border bg-card p-4 text-sm">
                <p className="font-semibold mb-1">Por modo de descoberta</p>
                <ul className="space-y-0.5">{metrics.data.por_modo.map((m) => <li key={m.modo}>{m.modo}: {m.geradas} geradas, {m.dadas} dadas</li>)}</ul>
              </div>
              <div className="rounded-2xl border bg-card p-4 text-sm">
                <p className="font-semibold mb-1">Inquéritos</p>
                <ul className="space-y-0.5">{IDS.map((id) => {
                  const m = metrics.data.inqueritos[id];
                  return <li key={id}>{id} · {FIN_SURVEYS[id].title}: {m?.respondidos ?? 0} respostas em {m?.mostrados ?? 0} mostrados</li>;
                })}</ul>
              </div>
            </div>
          )}
        </section>

        {/* Respostas */}
        <section aria-labelledby="respostas" className="space-y-4">
          <h2 id="respostas" className="text-lg font-semibold">Respostas</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Inquérito">
            {IDS.map((id) => (
              <Button key={id} size="sm" variant={instrument === id ? "default" : "outline"} onClick={() => { setInstrument(id); setPage(0); }}>
                {id} · {FIN_SURVEYS[id].title}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Escalão">
            {["todos", ...TIERS].map((t) => (
              <Button key={t} size="sm" variant={tier === t ? "secondary" : "ghost"} onClick={() => { setTier(t); setPage(0); }}>
                {t === "todos" ? "Todos os escalões" : t}
              </Button>
            ))}
          </div>
          {responses.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}

          {/* Contagens das perguntas de escolha, por escalão */}
          <div className="grid gap-3 md:grid-cols-2">
            {counts.map((q) => (
              <div key={q.key} className="rounded-2xl border bg-card p-4 text-sm space-y-1">
                <p className="font-medium">{q.text}</p>
                {q.options.map((o) => (
                  <p key={o.value} className="flex justify-between gap-2">
                    <span>{o.label}</span>
                    <span className="text-muted-foreground">{share(o.byTier[tier] ?? 0, q.totalByTier[tier] ?? 0)}</span>
                  </p>
                ))}
              </div>
            ))}
          </div>

          {filtered.length === 0 && !responses.isLoading && <p className="text-sm text-muted-foreground">Ainda não há respostas a este inquérito{tier !== "todos" ? " neste escalão" : ""}.</p>}
          <ul className="space-y-2">
            {filtered.slice(page * PAGE, page * PAGE + PAGE).map((r, i) => (
              <li key={i} className="rounded-xl border p-3 text-sm space-y-1" data-testid="fin-resposta">
                <p className="text-xs text-muted-foreground">
                  {format(parseISO(r.created_at), "d MMM yyyy", { locale: pt })} · escalão {r.tier ?? "—"}{r.track_session ? ` · sessão ${r.track_session}` : ""}
                </p>
                {FIN_SURVEYS[instrument].questions.filter((q) => r.answers[q.key]).map((q) => (
                  <p key={q.key} className={cn(openKeys.includes(q.key) && "italic")}>
                    <span className="text-muted-foreground">{q.text} </span>{labelOf(instrument, q.key, r.answers[q.key])}
                  </p>
                ))}
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className="flex items-center gap-2 text-sm">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
              <span>Página {page + 1} de {pages}</span>
              <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>Seguinte</Button>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
