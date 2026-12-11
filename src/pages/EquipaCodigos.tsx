// I-57 · /equipa/codigos: códigos de origem por canal. Criar, copiar a
// ligação, ativar/desativar e ver quantas famílias entraram e ativaram
// (1.º plano). Só números (origin_code_stats, migração 057). Só a equipa.
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { normalizeOrigin } from "@/lib/origin";
import { CHANNELS, channelLabel, originLink } from "@/lib/originCodes";

interface Code { id: string; code: string; channel: string; active: boolean; created_at: string; crm_org_id: string | null }
interface Stat { code_id: string; registos: number; ativacoes: number }

export default function EquipaCodigos() {
  const team = useIsTeamAdmin();
  const qc = useQueryClient();
  const [code, setCode] = useState("");
  const [channel, setChannel] = useState<string>("instagram");
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["referral-codes"],
    enabled: team.isAdmin,
    queryFn: async () => {
      const [codes, stats] = await Promise.all([
        supabase.from("referral_codes" as never).select("id, code, channel, active, created_at, crm_org_id").order("created_at", { ascending: false }),
        supabase.rpc("origin_code_stats" as never),
      ]);
      if (codes.error) throw codes.error;
      const byId = new Map(((stats.data ?? []) as unknown as Stat[]).map((s) => [s.code_id, s]));
      return ((codes.data ?? []) as unknown as Code[]).map((c) => ({ ...c, stat: byId.get(c.id) }));
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const clean = normalizeOrigin(code);
      if (!clean) throw new Error("formato");
      const { error } = await supabase.from("referral_codes" as never).insert({ code: clean, channel } as never);
      if (error) throw error;
      return clean;
    },
    onSuccess: (c) => { setCode(""); setMsg(`Código ${c} criado.`); qc.invalidateQueries({ queryKey: ["referral-codes"] }); },
    onError: (e: Error & { code?: string }) => setMsg(
      e.message === "formato" ? "O código tem de ter 2 a 32 letras, números, - ou _ (sem espaços nem acentos)."
        : e.code === "23505" ? "Esse código já existe." : "Não foi possível criar o código."),
  });

  const toggle = useMutation({
    mutationFn: async (c: Code) => {
      const { error } = await supabase.from("referral_codes" as never).update({ active: !c.active } as never).eq("id", c.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["referral-codes"] }),
  });

  async function copy(c: string) {
    try {
      await navigator.clipboard.writeText(originLink(c));
      setCopied(c);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setMsg(`Copia à mão: ${originLink(c)}`);
    }
  }

  if (team.isLoading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!team.isAdmin) return <Navigate to="/" replace />;

  return (
    <AppLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold">Códigos de origem</h1>
          <p className="mt-1 text-muted-foreground">
            Um código por canal ou parceiro. Quem abre a ligação e cria conta fica com esse código. Só números: nenhuma família é identificável.
          </p>
        </div>

        <form
          className="rounded-2xl border bg-card p-4 flex flex-wrap items-end gap-3"
          onSubmit={(e) => { e.preventDefault(); setMsg(null); create.mutate(); }}
        >
          <label className="flex flex-col text-sm">
            <span className="mb-1 font-medium">Código</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="ex.: INSTA-JAN" maxLength={32}
              className="rounded-lg border px-3 py-2 uppercase" aria-describedby="codigo-ajuda" />
          </label>
          <label className="flex flex-col text-sm">
            <span className="mb-1 font-medium">Canal</span>
            <select value={channel} onChange={(e) => setChannel(e.target.value)} className="rounded-lg border px-3 py-2">
              {CHANNELS.map((c) => <option key={c} value={c}>{channelLabel(c)}</option>)}
            </select>
          </label>
          <Button type="submit" disabled={create.isPending}>{create.isPending ? "A criar…" : "Criar código"}</Button>
          <p id="codigo-ajuda" className="w-full text-xs text-muted-foreground">Letras, números, - e _. A ligação fica nexseed.pt/r/CÓDIGO.</p>
        </form>
        {msg && <p className="text-sm" role="status">{msg}</p>}

        {q.isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
        {q.isError && <p className="text-sm text-destructive">Não foi possível carregar os códigos.</p>}
        {q.data && q.data.length === 0 && <p className="text-sm text-muted-foreground">Ainda não há códigos.</p>}
        {q.data && q.data.length > 0 && (
          <table className="w-full text-sm" data-testid="codigos">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-2">Código</th><th>Canal</th><th className="text-right">Entraram</th><th className="text-right">Ativaram</th><th></th>
              </tr>
            </thead>
            <tbody>
              {q.data.map((c) => (
                <tr key={c.id} className={`border-t ${c.active ? "" : "opacity-60"}`}>
                  <td className="py-2 font-mono">{c.code}</td>
                  <td>{channelLabel(c.channel)}</td>
                  <td className="text-right font-semibold">{c.stat?.registos ?? 0}</td>
                  <td className="text-right font-semibold">{c.stat?.ativacoes ?? 0}</td>
                  <td className="text-right space-x-2 whitespace-nowrap">
                    <Button size="sm" variant="outline" onClick={() => copy(c.code)} aria-label={`Copiar a ligação de ${c.code}`}>
                      <Copy className="h-3.5 w-3.5" aria-hidden /> {copied === c.code ? "Copiada" : "Ligação"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggle.mutate(c)}>{c.active ? "Desativar" : "Ativar"}</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="text-xs text-muted-foreground">"Ativaram" = famílias que geraram o primeiro plano com atividades.</p>
      </div>
    </AppLayout>
  );
}
