// I-56 · Lista: pesquisa sem acentos, filtros, 50 por página, exportação CSV
// (organizações e oportunidades; as pessoas não entram) e nova organização.
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CrmLayout from "@/components/crm/CrmLayout";
import { useCrmMutations, useCrmOpps, useCrmOrgs } from "@/hooks/useCrm";
import { CHANNELS, COUNTRIES, ORG_STATES, ORG_TYPES, PHASES, PRODUCTS, crmError, label } from "@/lib/crm/labels";
import { toCsv } from "@/lib/crm/csv";

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const PAGE = 50;

export default function CrmLista() {
  const orgs = useCrmOrgs();
  const opps = useCrmOpps();
  const m = useCrmMutations();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [f, setF] = useState({ tipo: "", pais: "", produto: "", fase: "", prioridade: "" });
  const [page, setPage] = useState(0);
  const [novo, setNovo] = useState({ nome: "", tipo: "comunidade_ensino_domestico", canal: "instagram", ligacao: "" });
  const [error, setError] = useState<string | null>(null);

  const fasesByOrg = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const o of opps.data ?? []) { if (!map.has(o.organizacao_id)) map.set(o.organizacao_id, new Set()); map.get(o.organizacao_id)!.add(o.fase); }
    return map;
  }, [opps.data]);

  const rows = useMemo(() => (orgs.data ?? []).filter((o) =>
    (!q || fold(o.nome).includes(fold(q))) && (!f.tipo || o.tipo === f.tipo) && (!f.pais || o.pais === f.pais) &&
    (!f.produto || o.produto === f.produto) && (!f.prioridade || o.prioridade === f.prioridade) &&
    (!f.fase || fasesByOrg.get(o.id)?.has(f.fase))), [orgs.data, q, f, fasesByOrg]);
  const shown = rows.slice(page * PAGE, page * PAGE + PAGE);

  function download(name: string, csv: string) {
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportOrgs() {
    download("crm-organizacoes.csv", toCsv(["Nome", "Tipo", "País", "Canal", "Ligação", "Produto", "Encaixe", "Prioridade", "Estado", "Alcance"],
      rows.map((o) => [o.nome, label(ORG_TYPES, o.tipo), label(COUNTRIES, o.pais), label(CHANNELS, o.canal), o.ligacao ?? "", label(PRODUCTS, o.produto),
        String(o.encaixe ?? ""), o.prioridade ?? "", label(ORG_STATES, o.estado), String(o.alcance ?? "")])));
  }
  function exportOpps() {
    const ids = new Set(rows.map((o) => o.id));
    download("crm-oportunidades.csv", toCsv(["Organização", "Tipo", "Fase", "Próxima ação", "Data", "Combinado"],
      (opps.data ?? []).filter((o) => ids.has(o.organizacao_id)).map((o) => [o.org?.nome ?? "", o.tipo, label(PHASES, o.fase), o.proxima_acao ?? "", o.proxima_acao_em ?? "", o.combinado ?? ""])));
  }

  const sel = (k: keyof typeof f, opts: Record<string, string>, name: string) => (
    <select aria-label={name} className="rounded border px-2 py-1 text-sm" value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setPage(0); }}>
      <option value="">{name}: todos</option>
      {Object.entries(opts).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );

  return (
    <CrmLayout title="CRM · Lista">
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Pesquisar pelo nome" aria-label="Pesquisar" className="rounded border px-3 py-1.5 text-sm" />
        {sel("tipo", ORG_TYPES, "Tipo")}{sel("pais", COUNTRIES, "País")}{sel("produto", PRODUCTS, "Produto")}{sel("fase", PHASES, "Fase")}
        {sel("prioridade", { A: "A", B: "B", C: "C" }, "Prioridade")}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={exportOrgs}>Exportar organizações (CSV)</Button>
        <Button size="sm" variant="outline" onClick={exportOpps}>Exportar oportunidades (CSV)</Button>
      </div>
      <table className="w-full text-sm">
        <thead><tr className="text-left text-muted-foreground"><th className="py-1">Nome</th><th>Tipo</th><th>Estado</th><th>Prior.</th></tr></thead>
        <tbody>
          {shown.map((o) => (
            <tr key={o.id} className="border-t">
              <td className="py-1.5"><Link className="underline" to={`/equipa/crm/org/${o.id}`}>{o.nome}</Link></td>
              <td>{label(ORG_TYPES, o.tipo)}</td><td>{label(ORG_STATES, o.estado)}</td><td>{o.prioridade ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center gap-2 text-sm">
        <Button size="sm" variant="ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</Button>
        <span>{rows.length ? `${page * PAGE + 1}–${Math.min(rows.length, (page + 1) * PAGE)} de ${rows.length}` : "Nenhuma"}</span>
        <Button size="sm" variant="ghost" disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)}>Seguinte</Button>
      </div>

      <form className="rounded-2xl border p-4 flex flex-wrap items-end gap-2" onSubmit={async (e) => {
        e.preventDefault(); setError(null);
        try {
          const r = await m.createOrg.mutateAsync({ nome: novo.nome, tipo: novo.tipo, canal: novo.canal, ligacao: novo.ligacao || null }) as { id: string };
          nav(`/equipa/crm/org/${r.id}`);
        } catch (err) { setError(crmError(err)); }
      }}>
        <h2 className="w-full font-semibold">Nova organização</h2>
        <input required placeholder="Nome" aria-label="Nome da organização" className="rounded border px-2 py-1 text-sm" value={novo.nome} onChange={(e) => setNovo({ ...novo, nome: e.target.value })} />
        <select aria-label="Tipo da organização" className="rounded border px-2 py-1 text-sm" value={novo.tipo} onChange={(e) => setNovo({ ...novo, tipo: e.target.value })}>
          {Object.entries(ORG_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select aria-label="Canal" className="rounded border px-2 py-1 text-sm" value={novo.canal} onChange={(e) => setNovo({ ...novo, canal: e.target.value })}>
          {Object.entries(CHANNELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <input placeholder="Ligação pública" aria-label="Ligação pública" className="rounded border px-2 py-1 text-sm" value={novo.ligacao} onChange={(e) => setNovo({ ...novo, ligacao: e.target.value })} />
        <Button size="sm" type="submit">Criar</Button>
        {error && <p className="w-full text-sm text-destructive" role="alert">{error}</p>}
      </form>
    </CrmLayout>
  );
}
