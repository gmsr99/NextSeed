// I-56 · Registo rápido: organização, tipo, resultado e nota. Os campos extra
// só aparecem quando o resultado os pede. Mostra logo a tarefa criada.
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCrmLists, useCrmOpps, useLogActivity } from "@/hooks/useCrm";
import { ACTIVITY_TYPES, PHASES, RESULTS, RESULT_EXTRA, crmError, label, shortDate, type Result } from "@/lib/crm/labels";

interface Props { open: boolean; onOpenChange: (v: boolean) => void; oppId?: string | null }

const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-sm ${on ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`;

export default function QuickLog({ open, onOpenChange, oppId }: Props) {
  const opps = useCrmOpps();
  const lists = useCrmLists();
  const log = useLogActivity();
  const [q, setQ] = useState("");
  const [opp, setOpp] = useState<string | null>(oppId ?? null);
  const [tipo, setTipo] = useState("mensagem");
  const [resultado, setResultado] = useState<Result | null>(null);
  const [nota, setNota] = useState("");
  const [extra, setExtra] = useState<Record<string, string | boolean>>({});
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) { setOpp(oppId ?? null); setTipo("mensagem"); setResultado(null); setNota(""); setExtra({}); setDone(null); setError(null); setQ(""); }
  }, [open, oppId]);

  const open_ = useMemo(() => (opps.data ?? []).filter((o) => o.fase !== "nao_avancar" && !o.org?.nao_contactar_em), [opps.data]);
  const found = useMemo(() => {
    const n = q.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const list = [...open_].sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em));
    return (n ? list.filter((o) => (o.org?.nome ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(n)) : list).slice(0, 6);
  }, [open_, q]);
  const chosen = open_.find((o) => o.id === opp) ?? null;
  const need = resultado ? RESULT_EXTRA[resultado] : undefined;
  const motivos = (lists.data ?? []).filter((l) => l.lista === "motivo_nao_avancar" && l.ativo);

  async function save() {
    if (!chosen) { setError("Escolham a organização."); return; }
    setError(null);
    try {
      const r = await log.mutateAsync({
        oportunidade: chosen.id, tipo, resultado: tipo === "nota" ? null : resultado, nota: nota || null,
        extra: need === "data" ? { data: extra.data } : need === "combinado" ? { combinado: extra.combinado, inicio_em: extra.inicio_em }
          : need === "motivo" ? { motivo: extra.motivo, lembrar: !!extra.lembrar } : need === "voltar_em" ? (extra.voltar_em ? { voltar_em: extra.voltar_em } : {}) : {},
      });
      setDone(r.tarefa ? `Próximo: ${r.tarefa}, ${shortDate(r.prazo)}` : `Registado. Fase: ${label(PHASES, r.fase)}`);
    } catch (e) {
      setError(crmError(e));
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registar contacto</DialogTitle>
          <DialogDescription>A app cria sozinha o passo seguinte. Nada é enviado às organizações.</DialogDescription>
        </DialogHeader>
        {done ? (
          <div className="space-y-4">
            <p className="rounded-lg border bg-accent/40 p-3 text-sm font-medium" role="status">{done}</p>
            <div className="flex gap-2">
              <Button onClick={() => { setDone(null); setResultado(null); setNota(""); setExtra({}); }}>Registar outro</Button>
              <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Organização</legend>
              {chosen ? (
                <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                  <span>{chosen.org?.nome} · {label(PHASES, chosen.fase)}</span>
                  {!oppId && <button className="underline text-muted-foreground" onClick={() => setOpp(null)}>Trocar</button>}
                </div>
              ) : (
                <>
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar pelo nome" aria-label="Pesquisar organização"
                    className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <div className="flex flex-wrap gap-2">
                    {found.map((o) => (
                      <button key={o.id} className={chip(false)} onClick={() => setOpp(o.id)}>{o.org?.nome}{open_.filter((x) => x.organizacao_id === o.organizacao_id).length > 1 ? ` (${label(PHASES, o.fase)})` : ""}</button>
                    ))}
                    {!found.length && <p className="text-sm text-muted-foreground">Sem conversas abertas com esse nome.</p>}
                  </div>
                </>
              )}
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Tipo</legend>
              <div className="flex flex-wrap gap-2">
                {Object.entries(ACTIVITY_TYPES).map(([k, v]) => <button key={k} className={chip(tipo === k)} aria-pressed={tipo === k} onClick={() => setTipo(k)}>{v}</button>)}
              </div>
            </fieldset>

            {tipo !== "nota" && (
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Resultado</legend>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(RESULTS).map(([k, v]) => <button key={k} className={chip(resultado === k)} aria-pressed={resultado === k} onClick={() => setResultado(k as Result)}>{v}</button>)}
                </div>
              </fieldset>
            )}

            {need === "data" && (
              <label className="block text-sm">Data da reunião
                <input type="date" className="mt-1 block rounded-lg border px-3 py-2" value={(extra.data as string) ?? ""} onChange={(e) => setExtra({ ...extra, data: e.target.value })} />
              </label>
            )}
            {need === "combinado" && (
              <div className="space-y-2">
                <label className="block text-sm">O que foi combinado
                  <input className="mt-1 block w-full rounded-lg border px-3 py-2" maxLength={500} value={(extra.combinado as string) ?? ""} onChange={(e) => setExtra({ ...extra, combinado: e.target.value })} />
                </label>
                <label className="block text-sm">Data para começar
                  <input type="date" className="mt-1 block rounded-lg border px-3 py-2" value={(extra.inicio_em as string) ?? ""} onChange={(e) => setExtra({ ...extra, inicio_em: e.target.value })} />
                </label>
              </div>
            )}
            {need === "motivo" && (
              <div className="space-y-2">
                <label className="block text-sm">Motivo
                  <select className="mt-1 block rounded-lg border px-3 py-2" value={(extra.motivo as string) ?? ""} onChange={(e) => setExtra({ ...extra, motivo: e.target.value })}>
                    <option value="">Escolher…</option>
                    {motivos.map((m) => <option key={m.chave} value={m.chave}>{m.rotulo}</option>)}
                  </select>
                </label>
                {!chosen?.reativada && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={!!extra.lembrar} onChange={(e) => setExtra({ ...extra, lembrar: e.target.checked })} /> Lembrar daqui a 12 meses
                  </label>
                )}
              </div>
            )}
            {need === "voltar_em" && (
              <label className="block text-sm">Voltar a falar em (opcional; sem data, 3 meses)
                <input type="date" className="mt-1 block rounded-lg border px-3 py-2" value={(extra.voltar_em as string) ?? ""} onChange={(e) => setExtra({ ...extra, voltar_em: e.target.value })} />
              </label>
            )}
            {resultado === "nao_contactar" && (
              <p className="text-sm text-amber-700">Não contactar é definitivo: a organização ou a pessoa sai de todas as listas e tarefas.</p>
            )}

            <label className="block text-sm">Nota (opcional)
              <textarea className="mt-1 block w-full rounded-lg border px-3 py-2" rows={2} maxLength={500} value={nota} onChange={(e) => setNota(e.target.value)} />
            </label>
            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
            <Button onClick={save} disabled={log.isPending || !chosen || (tipo !== "nota" && tipo !== "reuniao" && !resultado)} className="w-full">
              {log.isPending ? "A guardar…" : "Guardar"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
