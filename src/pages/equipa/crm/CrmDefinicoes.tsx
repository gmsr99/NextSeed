// I-56 · Definições do CRM: importar o Sheet (ensaio e confirmação por lotes
// de 50), listas e prazos, revisão anual das pessoas sem contacto há 24 meses.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import CrmLayout from "@/components/crm/CrmLayout";
import { supabase } from "@/lib/supabase";
import { crmImportCommit, crmImportPreview, useCrmEnabled, useCrmLists, useCrmMutations } from "@/hooks/useCrm";
import { decodeBytes, parseSheet, type ParsedFile } from "@/lib/crm/importSheet";
import { crmError, shortDate } from "@/lib/crm/labels";
import { readBytes } from "@/lib/imageCompression";

type Preview = { linha: number; nome: string; estado: "entra" | "duplicado" | "recusada"; motivo: string | null };
const LISTS: Record<string, string> = { motivo_nao_avancar: "Motivos de não avançar", origem: "Origens", tipo_oportunidade: "Tipos de oportunidade" };

export default function CrmDefinicoes() {
  const lists = useCrmLists();
  const m = useCrmMutations();
  const { enabled } = useCrmEnabled();
  const [file, setFile] = useState<ParsedFile | null>(null);
  const [preview, setPreview] = useState<Preview[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [novo, setNovo] = useState<Record<string, string>>({});

  const revisao = useQuery({
    queryKey: ["crm", "revisao"], enabled,
    queryFn: async () => {
      const limite = new Date(); limite.setMonth(limite.getMonth() - 24);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from("crm_people").select("id, nome, ultimo_contacto_em, criado_em, organizacao_id").is("nao_contactar_em", null)
        .or(`ultimo_contacto_em.lt.${limite.toISOString()},and(ultimo_contacto_em.is.null,criado_em.lt.${limite.toISOString()})`);
      if (error) throw error;
      return data as { id: string; nome: string; ultimo_contacto_em: string | null; criado_em: string }[];
    },
  });

  async function onFile(f: File | undefined) {
    setPreview(null); setMsg(null);
    if (!f) return;
    const { text, encoding } = decodeBytes(await readBytes(f));
    const parsed = parseSheet(text, encoding);
    setFile(parsed);
    if (parsed.missing.length) return;
    setBusy(true);
    try { setPreview(await crmImportPreview(parsed.rows.map((r) => r.row))); }
    catch (e) { setMsg(crmError(e)); }
    finally { setBusy(false); }
  }

  async function commit() {
    if (!file || !preview) return;
    setBusy(true); setMsg(null);
    const lote = crypto.randomUUID();
    const rows = file.rows.map((r) => r.row).filter((_, i) => preview[i]?.estado === "entra");
    let n = 0;
    try {
      for (let i = 0; i < rows.length; i += 50) n += await crmImportCommit(rows.slice(i, i + 50), lote);
      setMsg(`Entraram ${n} organizações.`);
      setPreview(null); setFile(null);
    } catch (e) { setMsg(crmError(e)); }
    finally { setBusy(false); }
  }

  const count = (s: Preview["estado"]) => preview?.filter((p) => p.estado === s).length ?? 0;

  return (
    <CrmLayout title="CRM · Definições">
      <section className="rounded-2xl border p-4 space-y-3">
        <h2 className="font-semibold">Importar o Sheet "Afiliados e parceiros"</h2>
        <p className="text-sm text-muted-foreground">Exportem o Sheet em CSV. Primeiro vê-se o ensaio (nada é gravado); depois confirmam. As pessoas não vêm no Sheet: juntam-se na ficha.</p>
        <input type="file" accept=".csv,text/csv" aria-label="Ficheiro CSV" onChange={(e) => void onFile(e.target.files?.[0])} />
        {file?.missing.length ? <p className="text-sm text-destructive" role="alert">Faltam colunas obrigatórias: {file.missing.join(", ")}.</p> : null}
        {file?.warnings.map((w) => <p key={w} className="text-sm text-amber-700">{w}</p>)}
        {busy && <p className="text-sm text-muted-foreground">A verificar…</p>}
        {preview && file && (
          <>
            <p className="text-sm font-medium" role="status">Ensaio: {count("entra")} entram · {count("duplicado")} duplicadas · {count("recusada")} recusadas</p>
            <ol className="max-h-96 space-y-1 overflow-y-auto text-sm" data-testid="crm-ensaio">
              {preview.map((p, i) => (
                <li key={p.linha} className="rounded border px-2 py-1">
                  <span className={p.estado === "entra" ? "text-primary" : p.estado === "duplicado" ? "text-amber-700" : "text-destructive"}>{p.estado}</span>
                  {" · "}{p.nome || "(sem nome)"}{p.motivo && <> · {p.motivo}</>}
                  {file.rows[i]?.changes.length ? <ul className="ml-4 list-disc text-xs text-muted-foreground">{file.rows[i].changes.map((c) => <li key={c}>{c}</li>)}</ul> : null}
                </li>
              ))}
            </ol>
            <Button onClick={commit} disabled={busy || count("entra") === 0}>Confirmar a importação ({count("entra")})</Button>
          </>
        )}
        {msg && <p className="text-sm" role="status">{msg}</p>}
      </section>

      <section className="rounded-2xl border p-4 space-y-3">
        <h2 className="font-semibold">Prazos</h2>
        <ul className="grid gap-2 sm:grid-cols-2 text-sm">
          {(lists.data ?? []).filter((l) => l.lista === "prazo").map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-2">
              <span>{l.rotulo}</span>
              <input type="number" min={0} max={60} aria-label={l.rotulo} className="w-16 rounded border px-2 py-1" defaultValue={l.dias ?? 0}
                onBlur={(e) => { const v = Number(e.target.value); if (v !== l.dias) m.saveListItem.mutate({ id: l.id, dias: v }); }} />
            </li>
          ))}
        </ul>
      </section>

      {Object.entries(LISTS).map(([key, title]) => (
        <section key={key} className="rounded-2xl border p-4 space-y-2">
          <h2 className="font-semibold">{title}</h2>
          <ul className="space-y-1 text-sm">
            {(lists.data ?? []).filter((l) => l.lista === key).map((l) => (
              <li key={l.id} className={`flex items-center justify-between ${l.ativo ? "" : "opacity-50"}`}>
                <span>{l.rotulo}</span>
                <Button size="sm" variant="ghost" onClick={() => m.saveListItem.mutate({ id: l.id, ativo: !l.ativo })}>{l.ativo ? "Desativar" : "Ativar"}</Button>
              </li>
            ))}
          </ul>
          <form className="flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const rotulo = (novo[key] ?? "").trim(); if (!rotulo) return;
            const chave = rotulo.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60);
            m.addListItem.mutate({ lista: key, chave, rotulo, ordem: 99 });
            setNovo({ ...novo, [key]: "" });
          }}>
            <input aria-label={`Novo em ${title}`} className="rounded border px-2 py-1 text-sm" value={novo[key] ?? ""} onChange={(e) => setNovo({ ...novo, [key]: e.target.value })} />
            <Button size="sm" type="submit">Acrescentar</Button>
          </form>
        </section>
      ))}

      <section className="rounded-2xl border p-4 space-y-2">
        <h2 className="font-semibold">Revisão anual das pessoas</h2>
        <p className="text-sm text-muted-foreground">Pessoas sem contacto há 24 meses. Nada se apaga sozinho: decidam na ficha (manter, apagar ou não contactar).</p>
        {revisao.data?.length ? (
          <ul className="text-sm space-y-1">{revisao.data.map((p) => <li key={p.id}>{p.nome} · último contacto {shortDate(p.ultimo_contacto_em ?? p.criado_em)}</li>)}</ul>
        ) : <p className="text-sm text-muted-foreground">Ninguém para rever.</p>}
      </section>
    </CrmLayout>
  );
}
