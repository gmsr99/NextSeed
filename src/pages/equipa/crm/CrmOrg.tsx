// I-56 · Ficha da organização: dados e pessoas, oportunidades, linha do tempo
// (as substituídas riscadas), códigos de origem com famílias registadas e
// ativadas (só números), Não contactar (definitivo) e apagar pessoa (RGPD).
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import CrmLayout from "@/components/crm/CrmLayout";
import QuickLog from "@/components/crm/QuickLog";
import { useCrmLists, useCrmMutations, useCrmOrg, useLogActivity, type CrmActivity } from "@/hooks/useCrm";
import { ACTIVITY_TYPES, CHANNELS, COUNTRIES, ORG_STATES, ORG_TYPES, PHASES, PRODUCTS, RESULTS, crmError, label, shortDate } from "@/lib/crm/labels";

const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };

export default function CrmOrg() {
  const { id } = useParams();
  const q = useCrmOrg(id);
  const lists = useCrmLists();
  const m = useCrmMutations();
  const log = useLogActivity();
  const [quickOpp, setQuickOpp] = useState<string | null>(null);
  const [newOpp, setNewOpp] = useState({ tipo: "divulgacao", proxima_acao: "Primeiro contacto", proxima_acao_em: tomorrow() });
  const [person, setPerson] = useState({ nome: "", papel: "contacto", contacto: "" });
  const [confirm, setConfirm] = useState<"nao_contactar" | string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const d = q.data;
  const org = d?.org;
  const tipos = (lists.data ?? []).filter((l) => l.lista === "tipo_oportunidade" && l.ativo);
  const replaced = new Set((d?.acts ?? []).map((a) => a.substitui).filter(Boolean));
  const statByCode = new Map((d?.stats ?? []).map((s) => [s.code_id, s]));
  const blocked = !!org?.nao_contactar_em;

  async function act(fn: () => Promise<unknown>) {
    setError(null);
    try { await fn(); } catch (e) { setError(crmError(e)); }
  }

  if (q.isLoading) return <CrmLayout title="Organização"><p className="text-sm text-muted-foreground">A carregar…</p></CrmLayout>;
  if (!org) return <CrmLayout title="Organização"><p className="text-sm">Não encontrada. <Link className="underline" to="/equipa/crm/lista">Voltar à lista</Link></p></CrmLayout>;

  return (
    <CrmLayout title={org.nome}>
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {blocked ? (
        <section className="rounded-2xl border p-4 text-sm">
          <p><strong>Não contactar</strong> desde {shortDate(org.nao_contactar_em)}. {org.marca_financeira ? "Marca com produtos financeiros para crianças: só sai deste estado com decisão do Elton, registada como nota." : "Definitivo."}</p>
          {org.notas && <p className="mt-2 whitespace-pre-line text-muted-foreground">{org.notas}</p>}
        </section>
      ) : (
        <>
          <section className="rounded-2xl border p-4 text-sm grid gap-1 sm:grid-cols-2">
            <p>Tipo: {label(ORG_TYPES, org.tipo)}</p>
            <p>Estado: {label(ORG_STATES, org.estado)}</p>
            <p>País: {label(COUNTRIES, org.pais)}</p>
            <p>Canal: {label(CHANNELS, org.canal)}{org.ligacao && <> · <a className="underline" href={org.ligacao} target="_blank" rel="noopener noreferrer">ligação</a></>}</p>
            <p>Produto: {label(PRODUCTS, org.produto)}</p>
            <p>Encaixe {org.encaixe ?? "—"} · Prioridade {org.prioridade ?? "—"} · Alcance {org.alcance ?? "—"}</p>
            {org.notas && <p className="sm:col-span-2 whitespace-pre-line text-muted-foreground">{org.notas}</p>}
          </section>

          <section className="space-y-2">
            <h2 className="font-semibold">Pessoas</h2>
            <p className="text-xs text-muted-foreground">Só contactos públicos e profissionais. Nada copiado de grupos privados.</p>
            <ul className="space-y-2">
              {d.people.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
                  <span>{p.nome} · {p.papel ?? "—"} · {p.nao_contactar_em ? "não contactar" : p.estado === "ativa" ? p.contacto ?? "sem contacto" : p.estado.replace("_", " ")}</span>
                  {confirm === p.id ? (
                    <span className="flex gap-2">
                      <Button size="sm" variant="destructive" onClick={() => act(async () => { await m.deletePerson.mutateAsync(p.id); setConfirm(null); })}>Apagar de vez</Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>Cancelar</Button>
                    </span>
                  ) : <Button size="sm" variant="ghost" onClick={() => setConfirm(p.id)}>Apagar pessoa</Button>}
                </li>
              ))}
            </ul>
            <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void act(async () => {
              await m.addPerson.mutateAsync({ organizacao_id: org.id, nome: person.nome, papel: person.papel, contacto: person.contacto || null });
              setPerson({ nome: "", papel: "contacto", contacto: "" });
            }); }}>
              <input required placeholder="Nome" aria-label="Nome da pessoa" className="rounded border px-2 py-1 text-sm" value={person.nome} onChange={(e) => setPerson({ ...person, nome: e.target.value })} />
              <select aria-label="Papel" className="rounded border px-2 py-1 text-sm" value={person.papel} onChange={(e) => setPerson({ ...person, papel: e.target.value })}>
                <option value="decide">Decide</option><option value="divulga">Divulga</option><option value="contacto">Contacto</option>
              </select>
              <input placeholder="Email, telefone ou perfil público" aria-label="Contacto" className="rounded border px-2 py-1 text-sm" value={person.contacto} onChange={(e) => setPerson({ ...person, contacto: e.target.value })} />
              <Button size="sm" type="submit">Juntar pessoa</Button>
            </form>
          </section>

          <section className="space-y-2">
            <h2 className="font-semibold">Oportunidades</h2>
            <ul className="space-y-2">
              {d.opps.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
                  <span>{tipos.find((t) => t.chave === o.tipo)?.rotulo ?? o.tipo} · <strong>{label(PHASES, o.fase)}</strong>
                    {o.proxima_acao && <> · Próximo: {o.proxima_acao}, {shortDate(o.proxima_acao_em)}</>}
                    {o.combinado && <> · Combinado: {o.combinado}</>}</span>
                  {o.fase !== "nao_avancar" && <Button size="sm" onClick={() => setQuickOpp(o.id)}>Registar</Button>}
                </li>
              ))}
            </ul>
            <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void act(() => m.createOpp.mutateAsync({ organizacao_id: org.id, ...newOpp })); }}>
              <select aria-label="Tipo de oportunidade" className="rounded border px-2 py-1 text-sm" value={newOpp.tipo} onChange={(e) => setNewOpp({ ...newOpp, tipo: e.target.value })}>
                {tipos.map((t) => <option key={t.chave} value={t.chave}>{t.rotulo}</option>)}
              </select>
              <input aria-label="Próxima ação" className="rounded border px-2 py-1 text-sm" value={newOpp.proxima_acao} onChange={(e) => setNewOpp({ ...newOpp, proxima_acao: e.target.value })} />
              <input type="date" aria-label="Data da próxima ação" className="rounded border px-2 py-1 text-sm" value={newOpp.proxima_acao_em} onChange={(e) => setNewOpp({ ...newOpp, proxima_acao_em: e.target.value })} />
              <Button size="sm" type="submit">Nova oportunidade</Button>
            </form>
          </section>
        </>
      )}

      <section className="space-y-2">
        <h2 className="font-semibold">Códigos de origem</h2>
        {d.codes.length ? (
          <ul className="space-y-1 text-sm">
            {d.codes.map((c) => { const s = statByCode.get(c.id); return (
              <li key={c.id}><span className="font-mono">{c.code}</span> · {s?.registos ?? 0} famílias registadas · {s?.ativacoes ?? 0} ativaram (1.º plano){c.active ? "" : " · desativado"}</li>
            ); })}
          </ul>
        ) : <p className="text-sm text-muted-foreground">Ainda sem código. Cria-se ao passar uma oportunidade a Ativa (Quadro).</p>}
      </section>

      <section className="space-y-2">
        <h2 className="font-semibold">Linha do tempo</h2>
        <ol className="space-y-2">
          {d.acts.map((a: CrmActivity) => (
            <li key={a.id} className={`rounded-lg border px-3 py-2 text-sm ${replaced.has(a.id) ? "line-through opacity-60" : ""}`}>
              <span className="text-muted-foreground">{shortDate(a.ocorreu_em)} · {a.autor_nome ?? "—"}</span>
              {" · "}{label(ACTIVITY_TYPES, a.tipo)}{a.resultado && <> · {label(RESULTS, a.resultado)}</>}{a.nota && <> · {a.nota}</>}
              {replaced.has(a.id) && <span className="ml-1 no-underline">(corrigido)</span>}
              {!a.automatica && !replaced.has(a.id) && a.oportunidade_id && !blocked && (
                <button className="ml-2 text-xs underline" onClick={() => {
                  const nota = window.prompt("O que estava errado? Escreve a correção (fica um contacto novo).");
                  if (nota) void act(() => log.mutateAsync({ oportunidade: a.oportunidade_id!, tipo: "nota", nota: `Correção: ${nota}`, substitui: a.id }));
                }}>Corrigir</button>
              )}
            </li>
          ))}
        </ol>
      </section>

      {!blocked && (
        <section className="rounded-2xl border border-amber-300 p-4 text-sm space-y-2">
          <h2 className="font-semibold">Não contactar</h2>
          <p>É definitivo: a organização sai de todas as listas, tarefas, quadro e boletim. Não há botão para desfazer.</p>
          {confirm === "nao_contactar" ? (
            <div className="flex gap-2">
              <Button size="sm" variant="destructive" onClick={() => act(async () => {
                const open = d.opps.find((o) => o.fase !== "nao_avancar") ?? d.opps[0];
                if (open) await log.mutateAsync({ oportunidade: open.id, tipo: "nota", resultado: null, nota: "Pediu para não ser contactada" }).then(() =>
                  log.mutateAsync({ oportunidade: open.id, tipo: "mensagem", resultado: "nao_contactar" }));
                else await m.updateOrg.mutateAsync({ id: org.id, nao_contactar_em: new Date().toISOString().slice(0, 10) });
                setConfirm(null);
              })}>Confirmar: não contactar</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>Cancelar</Button>
            </div>
          ) : <Button size="sm" variant="outline" onClick={() => setConfirm("nao_contactar")}>Não contactar…</Button>}
        </section>
      )}
      <QuickLog open={!!quickOpp} onOpenChange={(v) => !v && setQuickOpp(null)} oppId={quickOpp} />
    </CrmLayout>
  );
}
