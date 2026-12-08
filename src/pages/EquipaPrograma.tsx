// I-51 · /equipa/programa: o programa de arranque visto pela equipa. Só
// team_admins (a RLS também o garante). Mostra só o código da família
// (P-XXXXXX), nunca nome nem email.
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { AlertTriangle, ChevronDown, Download, Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import InfoTip from "@/components/InfoTip";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import {
  PROGRAM_ROUNDS, Q1_OPTIONS, Q2_OPTIONS, Q5_CONTINUAR_OPTIONS, currentMonth, familyCode, feedbackCsv,
  needsCouponRemoval, roundState, summarize, type Enrollment, type Feedback, type RoundState,
} from "@/lib/programa";
import { cn } from "@/lib/utils";

const PAGE = 20;
const STATE_LABEL: Record<RoundState, string> = { futura: "Ainda não abriu", aberta: "Por responder", respondeu: "Respondeu", passou: "Passou o prazo" };
const STATE_TONE: Record<RoundState, string> = {
  futura: "text-muted-foreground",
  aberta: "text-amber-700",
  respondeu: "text-emerald-700",
  passou: "text-destructive",
};
const label = (opts: readonly { value: string; label: string }[], v?: string) => opts.find((o) => o.value === v)?.label ?? v ?? "";
const day = (iso: string) => format(parseISO(iso), "d MMM yyyy", { locale: pt });

type Row = Enrollment & { id: string; stripe_subscription_id: string | null };

export default function EquipaPrograma() {
  const team = useIsTeamAdmin();
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [openFamily, setOpenFamily] = useState<string | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const now = useMemo(() => new Date(), []);

  const list = useQuery({
    queryKey: ["equipa-programa", page],
    enabled: team.isAdmin,
    queryFn: async () => {
      const { data, count, error } = await supabase
        .from("program_enrollments" as never)
        .select("id, family_id, entered_at, status, coupon_removed_at, stripe_subscription_id", { count: "exact" })
        .order("entered_at", { ascending: false })
        .range(page * PAGE, page * PAGE + PAGE - 1);
      if (error) throw error;
      const rows = (data ?? []) as Row[];
      const ids = rows.map((r) => r.family_id);
      // Uma só leitura para as respostas da página (sem N+1)
      const { data: fb } = ids.length
        ? await supabase.from("program_feedback" as never).select("family_id, round, answers, submitted_at").in("family_id", ids)
        : { data: [] };
      return { rows, total: count ?? 0, feedback: (fb ?? []) as Feedback[] };
    },
  });

  const all = useQuery({
    queryKey: ["equipa-programa-todas"],
    enabled: team.isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("program_feedback" as never)
        .select("family_id, round, answers, submitted_at")
        .order("submitted_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as Feedback[];
    },
  });

  // Códigos calculados no browser (SHA-256 do id), iguais a program_family_code
  useEffect(() => {
    const ids = new Set([...(list.data?.rows ?? []).map((r) => r.family_id), ...(all.data ?? []).map((f) => f.family_id)]);
    const missing = [...ids].filter((id) => !codes[id]);
    if (!missing.length) return;
    Promise.all(missing.map(async (id) => [id, await familyCode(id)] as const)).then((pairs) =>
      setCodes((c) => ({ ...c, ...Object.fromEntries(pairs) })),
    );
  }, [list.data, all.data, codes]);

  const couponDone = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("program_enrollments" as never).update({ coupon_removed_at: new Date().toISOString() } as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["equipa-programa"] }),
  });

  const [newFamily, setNewFamily] = useState("");
  const enroll = useMutation({
    mutationFn: async (familyId: string) => {
      const { error } = await supabase.from("program_enrollments" as never).insert({ family_id: familyId } as never);
      if (error) throw error;
    },
    onSuccess: () => { setNewFamily(""); qc.invalidateQueries({ queryKey: ["equipa-programa"] }); },
  });

  if (team.isLoading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!team.isAdmin) return <Navigate to="/" replace />;

  const summary = summarize(all.data ?? []);
  const answeredBy = (familyId: string, fb: Feedback[]) => new Set(fb.filter((f) => f.family_id === familyId).map((f) => f.round as number));
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / PAGE));

  const exportCsv = () => {
    const rows = (all.data ?? []).map((f) => ({ ...f, code: codes[f.family_id] ?? "?" }));
    const blob = new Blob([feedbackCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `programa-arranque-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="max-w-5xl space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-heading font-bold">Programa de arranque</h1>
            <p className="text-muted-foreground mt-1">Só a equipa vê esta página. As famílias aparecem pelo código, nunca pelo nome.</p>
          </div>
          <Button variant="outline" onClick={exportCsv} disabled={!all.data?.length}>
            <Download className="h-4 w-4 mr-2" /> Exportar CSV
          </Button>
        </div>

        {/* Resumo por ronda */}
        <section aria-labelledby="resumo" className="space-y-3">
          <h2 id="resumo" className="text-lg font-semibold">Resumo por ronda</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {summary.map((s) => (
              <div key={s.round} className="rounded-2xl border bg-card p-4 space-y-2 text-sm">
                <p className="font-semibold">Ronda {s.round} · {s.responses} {s.responses === 1 ? "resposta" : "respostas"}</p>
                <p>Poupou tempo (0 a 3): <strong>{s.q1Avg ?? "—"}</strong></p>
                <p>Recomendação (0 a 10): <strong>{s.q3Avg ?? "—"}</strong></p>
                <ul className="text-muted-foreground">
                  {Q2_OPTIONS.filter((o) => s.q2Counts[o.value]).map((o) => <li key={o.value}>{o.label}: {s.q2Counts[o.value]}</li>)}
                </ul>
                {s.round === 3 && s.responses > 0 && (
                  <p className="text-muted-foreground">Continuar: {Q5_CONTINUAR_OPTIONS.map((o) => `${o.label} ${s.continuar[o.value]}`).join(" · ")}</p>
                )}
                {s.open.length > 0 && (
                  <details>
                    <summary className="cursor-pointer text-primary">Respostas abertas ({s.open.length})</summary>
                    <ul className="mt-2 space-y-2">
                      {s.open.map((o, i) => (
                        <li key={i} className="border-l-2 pl-2"><p>{o.q4}</p>{o.extra && <p className="text-muted-foreground">{o.extra}</p>}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Lista de famílias */}
        <section aria-labelledby="familias" className="space-y-3">
          <div className="flex items-center gap-1">
            <h2 id="familias" className="text-lg font-semibold">Famílias no programa</h2>
            <InfoTip label="Como se contam as rondas">
              O mês do programa conta a partir da entrada. A ronda abre 5 dias antes do fim de cada mês e fecha no fim. Quem não responde a tempo passa ao preço normal: retirem o cupão no Stripe e marquem "feito".
            </InfoTip>
          </div>
          {list.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          {list.isError && <p className="text-sm text-destructive">Não foi possível carregar a lista. Tenta outra vez.</p>}
          {list.data && list.data.rows.length === 0 && <p className="text-sm text-muted-foreground">Ainda não há famílias no programa.</p>}
          <ul className="space-y-2">
            {list.data?.rows.map((r) => {
              const answered = answeredBy(r.family_id, list.data.feedback);
              const month = currentMonth(r.entered_at, now);
              const warn = needsCouponRemoval(r, answered, now);
              const expanded = openFamily === r.family_id;
              const mine = list.data.feedback.filter((f) => f.family_id === r.family_id).sort((a, b) => a.round - b.round);
              return (
                <li key={r.id} className="rounded-2xl border bg-card p-4 space-y-2" data-testid="programa-familia">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="font-mono font-semibold">{codes[r.family_id] ?? "…"}</span>
                    <span>Entrou a {day(r.entered_at)}</span>
                    <span>{r.status === "saiu" ? "Saiu" : month === "terminado" ? "Terminou" : `Mês ${month}`}</span>
                    {r.stripe_subscription_id && <span className="font-mono text-xs text-muted-foreground">{r.stripe_subscription_id}</span>}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {PROGRAM_ROUNDS.map((round) => {
                      const st = roundState(r.entered_at, round, answered, now);
                      const when = mine.find((f) => f.round === round)?.submitted_at;
                      return (
                        <span key={round} className={STATE_TONE[st]}>
                          Ronda {round}: {STATE_LABEL[st]}{when ? ` (${day(when)})` : ""}
                        </span>
                      );
                    })}
                  </div>
                  {warn && (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                      <AlertTriangle className="h-4 w-4" /> Retirar cupão no Stripe
                      <Button size="sm" variant="outline" disabled={couponDone.isPending} onClick={() => couponDone.mutate(r.id)}>Feito</Button>
                    </div>
                  )}
                  {r.coupon_removed_at && <p className="text-xs text-muted-foreground">Cupão retirado a {day(r.coupon_removed_at)}.</p>}
                  {mine.length > 0 && (
                    <button
                      className="flex items-center gap-1 text-sm text-primary"
                      aria-expanded={expanded}
                      onClick={() => setOpenFamily(expanded ? null : r.family_id)}
                    >
                      <ChevronDown className={cn("h-4 w-4 transition", expanded && "rotate-180")} /> Ver respostas
                    </button>
                  )}
                  {expanded && (
                    <div className="space-y-3 text-sm">
                      {mine.map((f) => (
                        <div key={f.round} className="rounded-lg border p-3 space-y-1">
                          <p className="font-medium">Ronda {f.round} · {day(f.submitted_at)}</p>
                          <p>Poupou tempo: {label(Q1_OPTIONS, f.answers.q1)}</p>
                          <p>Mais útil: {f.answers.q2.map((v) => label(Q2_OPTIONS, v)).join(", ")}</p>
                          <p>Recomendação: {f.answers.q3}</p>
                          <p>Mudar: {f.answers.q4}</p>
                          {f.answers.q5 && <p>Mais: {f.answers.q5}</p>}
                          {f.answers.q5_continuar && <p>Continuar: {label(Q5_CONTINUAR_OPTIONS, f.answers.q5_continuar)}{f.answers.q5_porque ? ` · ${f.answers.q5_porque}` : ""}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {pages > 1 && (
            <div className="flex items-center gap-2 text-sm">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
              <span>Página {page + 1} de {pages}</span>
              <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>Seguinte</Button>
            </div>
          )}
        </section>

        {/* Inscrever à mão (até o Stripe estar ligado) */}
        <section aria-labelledby="inscrever" className="rounded-2xl border bg-card p-4 space-y-2">
          <h2 id="inscrever" className="font-semibold">Inscrever uma família à mão</h2>
          <p className="text-sm text-muted-foreground">Quando os pagamentos estiverem ligados, a inscrição nasce sozinha com o cupão do programa. Até lá, colem aqui o identificador da família (da base de dados).</p>
          <form
            className="flex flex-col sm:flex-row gap-2"
            onSubmit={(e) => { e.preventDefault(); if (/^[0-9a-f-]{36}$/i.test(newFamily.trim())) enroll.mutate(newFamily.trim()); }}
          >
            <Input value={newFamily} onChange={(e) => setNewFamily(e.target.value)} placeholder="Identificador da família" aria-label="Identificador da família" className="font-mono" />
            <Button type="submit" disabled={enroll.isPending || !/^[0-9a-f-]{36}$/i.test(newFamily.trim())}>Inscrever</Button>
          </form>
          {enroll.isError && <p className="text-sm text-destructive">Não foi possível inscrever (a família já está no programa, ou o identificador não existe).</p>}
        </section>
      </div>
    </AppLayout>
  );
}
