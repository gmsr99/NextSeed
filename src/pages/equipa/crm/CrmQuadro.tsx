// I-56 · Quadro por fases. Arrastar no computador; "Mudar fase" em qualquer
// ecrã. Se o critério falhar, a carta fica e aparece a mensagem da BD, com o
// atalho para resolver (ex.: "Criar código").
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CrmLayout from "@/components/crm/CrmLayout";
import { useCrmMutations, useCrmOpps, type CrmOpp } from "@/hooks/useCrm";
import { normalizeOrigin } from "@/lib/origin";
import { PHASES, PHASE_ORDER, crmError, label, shortDate, type Phase } from "@/lib/crm/labels";

export default function CrmQuadro() {
  const opps = useCrmOpps();
  const m = useCrmMutations();
  const [msg, setMsg] = useState<{ opp: CrmOpp; text: string } | null>(null);
  const [code, setCode] = useState("");
  const [drag, setDrag] = useState<string | null>(null);

  async function move(o: CrmOpp, fase: Phase) {
    if (fase === o.fase) return;
    setMsg(null);
    const extra: Partial<CrmOpp> = {};
    if (fase === "em_pausa") {
      const v = window.prompt("Quando voltamos a falar? (AAAA-MM-DD)");
      if (!v) return;
      extra.voltar_em = v;
    }
    if (fase === "nao_avancar") {
      setMsg({ opp: o, text: "Para não avançar, registem o contacto com o resultado \"Sem interesse\" e o motivo (botão Registar)." });
      return;
    }
    try {
      await m.updateOpp.mutateAsync({ id: o.id, fase, ...extra });
    } catch (e) {
      setMsg({ opp: o, text: crmError(e) });
    }
  }

  async function createCode() {
    if (!msg) return;
    const c = normalizeOrigin(code);
    if (!c) { setMsg({ ...msg, text: "O código tem 2 a 32 letras, números, - ou _." }); return; }
    try {
      await m.createCodeForOpp.mutateAsync({ opp: msg.opp, code: c, channel: "parceiro" });
      await m.updateOpp.mutateAsync({ id: msg.opp.id, fase: "ativa" });
      setMsg(null); setCode("");
    } catch (e) {
      setMsg({ ...msg, text: crmError(e) });
    }
  }

  const byPhase = (f: Phase) => (opps.data ?? []).filter((o) => o.fase === f && !o.org?.nao_contactar_em);

  return (
    <CrmLayout title="CRM · Quadro">
      {msg && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm space-y-2" role="alert">
          <p><strong>{msg.opp.org?.nome}:</strong> {msg.text}</p>
          {msg.text.includes("código de origem") && (
            <div className="flex flex-wrap items-center gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ex.: PARCEIRO-JAN" aria-label="Novo código"
                className="rounded border px-2 py-1 uppercase" maxLength={32} />
              <Button size="sm" onClick={createCode}>Criar código</Button>
            </div>
          )}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-7">
        {PHASE_ORDER.map((f) => (
          <section key={f} aria-label={label(PHASES, f)} className="min-h-24 rounded-xl bg-muted/40 p-2"
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => { const o = opps.data?.find((x) => x.id === drag); if (o) void move(o, f); setDrag(null); }}>
            <h2 className="mb-2 text-sm font-semibold">{label(PHASES, f)} <span className="text-muted-foreground">({byPhase(f).length})</span></h2>
            <ul className="space-y-2">
              {byPhase(f).map((o) => (
                <li key={o.id} draggable onDragStart={() => setDrag(o.id)} className="rounded-lg border bg-card p-2 text-sm shadow-sm">
                  <Link className="font-medium underline" to={`/equipa/crm/org/${o.organizacao_id}`}>{o.org?.nome}</Link>
                  {o.proxima_acao && <p className="text-xs text-muted-foreground">{o.proxima_acao} · {shortDate(o.proxima_acao_em)}</p>}
                  <label className="mt-1 block text-xs">
                    <span className="sr-only">Mudar fase de {o.org?.nome}</span>
                    <select className="mt-1 w-full rounded border px-1 py-0.5" value={o.fase} onChange={(e) => void move(o, e.target.value as Phase)} aria-label={`Mudar fase de ${o.org?.nome}`}>
                      {PHASE_ORDER.map((p) => <option key={p} value={p}>{label(PHASES, p)}</option>)}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </CrmLayout>
  );
}
