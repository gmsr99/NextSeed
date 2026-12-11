// I-56 · Hoje: tarefas de hoje e atrasadas, oportunidades sem próxima ação,
// pausas que voltam esta semana e parcerias a arrefecer.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CrmLayout from "@/components/crm/CrmLayout";
import QuickLog from "@/components/crm/QuickLog";
import { useAuth } from "@/contexts/AuthContext";
import { useCrmMutations, useCrmOpenTasks, useCrmOpps, useLogActivity, type CrmTask } from "@/hooks/useCrm";
import { PHASES, crmError, label, shortDate } from "@/lib/crm/labels";

const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Lisbon" });
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export default function CrmHoje() {
  const { user } = useAuth();
  const tasks = useCrmOpenTasks();
  const opps = useCrmOpps();
  const m = useCrmMutations();
  const log = useLogActivity();
  const [mine, setMine] = useState(true);
  const [quickOpp, setQuickOpp] = useState<string | null>(null);
  const [postpone, setPostpone] = useState<{ id: string; prazo: string; opp: string | null; o_que: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const hoje = today();

  const due = useMemo(() => (tasks.data ?? [])
    .filter((t) => t.prazo <= hoje && (!mine || !t.responsavel || t.responsavel === user?.id)), [tasks.data, hoje, mine, user?.id]);
  const semProxima = (opps.data ?? []).filter((o) => o.fase !== "nao_avancar" && !o.proxima_acao_em);
  const pausas = (opps.data ?? []).filter((o) => o.fase === "em_pausa" && o.voltar_em && o.voltar_em <= addDays(hoje, 7));
  const arrefecer = (opps.data ?? []).filter((o) =>
    (o.fase === "ativa" && o.atualizado_em.slice(0, 10) < addDays(hoje, -42)) ||
    (o.fase === "em_conversa" && o.atualizado_em.slice(0, 10) < addDays(hoje, -28)));

  const row = (t: CrmTask) => (
    <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2">
      <div className="text-sm">
        <span className="font-medium">{t.opp?.org?.nome ?? "—"}</span> · {t.o_que}
        <span className={`ml-2 ${t.prazo < hoje ? "text-amber-700" : "text-muted-foreground"}`}>{t.prazo < hoje ? `atrasada (${shortDate(t.prazo)})` : "hoje"}</span>
      </div>
      <div className="flex gap-2">
        {t.oportunidade_id && <Button size="sm" onClick={() => setQuickOpp(t.oportunidade_id)}>Feito</Button>}
        <Button size="sm" variant="outline" onClick={() => setPostpone({ id: t.id, prazo: addDays(hoje, 2), opp: t.oportunidade_id, o_que: t.o_que })}>Adiar</Button>
      </div>
    </li>
  );

  return (
    <CrmLayout title="CRM · Hoje">
      <div className="flex items-center gap-2 text-sm" role="group" aria-label="De quem">
        <Button size="sm" variant={mine ? "default" : "outline"} onClick={() => setMine(true)}>As minhas</Button>
        <Button size="sm" variant={!mine ? "default" : "outline"} onClick={() => setMine(false)}>Todas</Button>
      </div>

      {semProxima.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">Sem próxima ação</h2>
          <ul className="space-y-2">{semProxima.map((o) => (
            <li key={o.id} className="rounded-lg border px-3 py-2 text-sm"><Link className="underline" to={`/equipa/crm/org/${o.organizacao_id}`}>{o.org?.nome}</Link> · {label(PHASES, o.fase)}</li>
          ))}</ul>
        </section>
      )}

      <section className="space-y-2" aria-labelledby="hoje-tarefas">
        <h2 id="hoje-tarefas" className="font-semibold">Tarefas de hoje e atrasadas</h2>
        {tasks.isLoading ? <p className="text-sm text-muted-foreground">A carregar…</p>
          : due.length ? <ul className="space-y-2" data-testid="crm-hoje">{due.map(row)}</ul>
          : <p className="text-sm text-muted-foreground">Nada para hoje. 🌱</p>}
      </section>

      {postpone && (
        <div className="flex flex-wrap items-end gap-2 rounded-lg border p-3">
          <label className="text-sm">Nova data
            <input type="date" className="ml-2 rounded border px-2 py-1" value={postpone.prazo} onChange={(e) => setPostpone({ ...postpone, prazo: e.target.value })} />
          </label>
          <Button size="sm" onClick={async () => {
            try {
              await m.postponeTask.mutateAsync({ id: postpone.id, prazo: postpone.prazo });
              // fica no histórico
              if (postpone.opp) await log.mutateAsync({ oportunidade: postpone.opp, tipo: "nota", nota: `Adiado: ${postpone.o_que} para ${shortDate(postpone.prazo)}` });
              setPostpone(null); setError(null);
            } catch (e) { setError(crmError(e)); }
          }}>Guardar</Button>
          <Button size="sm" variant="ghost" onClick={() => setPostpone(null)}>Cancelar</Button>
        </div>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

      <section className="space-y-2">
        <h2 className="font-semibold">Pausas que voltam esta semana</h2>
        {pausas.length ? <ul className="space-y-2">{pausas.map((o) => (
          <li key={o.id} className="rounded-lg border px-3 py-2 text-sm"><Link className="underline" to={`/equipa/crm/org/${o.organizacao_id}`}>{o.org?.nome}</Link> · volta {shortDate(o.voltar_em)}</li>
        ))}</ul> : <p className="text-sm text-muted-foreground">Nenhuma.</p>}
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">A arrefecer</h2>
        {arrefecer.length ? <ul className="space-y-2">{arrefecer.map((o) => (
          <li key={o.id} className="rounded-lg border px-3 py-2 text-sm"><Link className="underline" to={`/equipa/crm/org/${o.organizacao_id}`}>{o.org?.nome}</Link> · {label(PHASES, o.fase)} sem contacto desde {shortDate(o.atualizado_em)}</li>
        ))}</ul> : <p className="text-sm text-muted-foreground">Nenhuma.</p>}
      </section>

      <QuickLog open={!!quickOpp} onOpenChange={(v) => !v && setQuickOpp(null)} oppId={quickOpp} />
    </CrmLayout>
  );
}
