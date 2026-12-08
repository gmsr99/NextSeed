// I-04 (noite 3) · /equipa/retencao: contas grátis sem atividade há 9 meses,
// em MODO DE ENSAIO. Só a equipa. Sem nomes nem emails; nada é enviado nem
// apagado (app_config.retention_enabled = false; validar com o jurista, Q-23).
import { Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import InfoTip from "@/components/InfoTip";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { ATIVIDADE, RETENTION, retentionEmail } from "@/lib/billing/retention";

interface Row { codigo: string; ultima_atividade: string; meses_sem_atividade: number; fotos: number; aviso_em: string; fotos_apagadas_em: string }
const day = (iso: string) => format(parseISO(iso), "d MMM yyyy", { locale: pt });

export default function EquipaRetencao() {
  const team = useIsTeamAdmin();
  const list = useQuery({
    queryKey: ["retencao"],
    enabled: team.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("retention_candidates" as never, { p_months: RETENTION.meses } as never);
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });
  if (team.isLoading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!team.isAdmin) return <Navigate to="/" replace />;
  const exemplo = retentionEmail(window.location.origin, "AAAA-MM-DD");

  return (
    <AppLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold">Contas inativas</h1>
          <p className="mt-1 text-muted-foreground">Contas grátis sem atividade há {RETENTION.meses} meses ou mais. Só o código da família, sem nomes nem emails.</p>
        </div>
        <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Modo de ensaio: nenhum email é enviado e nada é apagado. Falta a validação do jurista (prazo, base legal, o que se apaga).
        </p>
        <section aria-labelledby="ret-lista" className="space-y-2">
          <div className="flex items-center gap-1">
            <h2 id="ret-lista" className="text-lg font-semibold">Lista</h2>
            <InfoTip label="O que conta como atividade">Conta como atividade: {ATIVIDADE.join("; ")}. Com a faturação ligada, só entram as contas do Comunidade.</InfoTip>
          </div>
          {list.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          {list.isError && <p className="text-sm text-destructive">Não foi possível carregar a lista.</p>}
          {list.data && list.data.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma conta sem atividade há {RETENTION.meses} meses.</p>}
          {list.data && list.data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-muted-foreground">
                  <th className="py-1 pr-3">Família</th><th className="pr-3">Última atividade</th><th className="pr-3">Meses</th><th className="pr-3">Fotos</th><th className="pr-3">Aviso seria a</th><th>Fotos apagadas a</th>
                </tr></thead>
                <tbody>
                  {list.data.map((r) => (
                    <tr key={r.codigo} className="border-t">
                      <td className="py-1 pr-3 font-mono">{r.codigo}</td><td className="pr-3">{day(r.ultima_atividade)}</td>
                      <td className="pr-3">{r.meses_sem_atividade}</td><td className="pr-3">{r.fotos}</td>
                      <td className="pr-3">{day(r.aviso_em)}</td><td>{day(r.fotos_apagadas_em)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section aria-labelledby="ret-email" className="space-y-2">
          <h2 id="ret-email" className="text-lg font-semibold">Texto do aviso (rascunho, não é enviado)</h2>
          <div className="rounded-xl border bg-card p-4 text-sm">
            <p className="font-medium">Assunto: {exemplo.subject}</p>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-muted-foreground">{exemplo.text}</pre>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
