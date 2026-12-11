// I-56 · Dados do CRM da equipa (migração 058). A RLS só deixa a equipa.
// As regras (próxima tarefa, fases, dias úteis) vivem na BD.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";

/* eslint-disable @typescript-eslint/no-explicit-any */
const db = supabase as any;

export interface CrmOrg {
  id: string; nome: string; tipo: string; pais: string | null; canal: string | null; ligacao: string | null;
  publico: string[]; alcance: number | null; produto: string | null; encaixe: number | null; prioridade: string | null;
  estado: string; marca_financeira: boolean; notas: string | null; nao_contactar_em: string | null; responsavel: string | null;
  atualizado_em: string;
}
export interface CrmOpp {
  id: string; organizacao_id: string; tipo: string; fase: string; combinado: string | null; inicio_em: string | null;
  proxima_acao: string | null; proxima_acao_em: string | null; voltar_em: string | null; motivo: string | null;
  origin_code_id: string | null; responsavel: string | null; atualizado_em: string; reativada: boolean;
  org?: { nome: string; nao_contactar_em: string | null };
}
export interface CrmTask {
  id: string; oportunidade_id: string | null; organizacao_id: string | null; o_que: string; prazo: string;
  lembrete_em: string | null; responsavel: string | null; origem: string;
  opp?: { fase: string; org?: { nome: string } } | null;
}
export interface CrmPerson {
  id: string; organizacao_id: string | null; nome: string; papel: string | null; contacto: string | null; estado: string;
  base_legal: string; consentimento_em: string | null; nao_contactar_em: string | null; ultimo_contacto_em: string | null;
}
export interface CrmActivity {
  id: string; oportunidade_id: string | null; tipo: string; resultado: string | null; nota: string | null; ocorreu_em: string;
  automatica: boolean; autor_nome: string | null; substitui: string | null;
}
export interface CrmListItem { id: string; lista: string; chave: string; rotulo: string; dias: number | null; ordem: number; ativo: boolean }

const KEY = ["crm"];

export function useCrmEnabled() {
  const team = useIsTeamAdmin();
  return { enabled: team.isAdmin, loading: team.isLoading };
}

export function useCrmLists() {
  const { enabled } = useCrmEnabled();
  return useQuery({
    queryKey: [...KEY, "lists"], enabled, staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await db.from("crm_lists").select("*").order("lista").order("ordem");
      if (error) throw error;
      return data as CrmListItem[];
    },
  });
}

export function useCrmOrgs() {
  const { enabled } = useCrmEnabled();
  return useQuery({
    queryKey: [...KEY, "orgs"], enabled,
    queryFn: async () => {
      const { data, error } = await db.from("crm_organizations").select("*").order("atualizado_em", { ascending: false }).limit(2000);
      if (error) throw error;
      return data as CrmOrg[];
    },
  });
}

export function useCrmOpps() {
  const { enabled } = useCrmEnabled();
  return useQuery({
    queryKey: [...KEY, "opps"], enabled,
    queryFn: async () => {
      const { data, error } = await db.from("crm_opportunities").select("*, org:crm_organizations(nome, nao_contactar_em)").order("proxima_acao_em").limit(2000);
      if (error) throw error;
      return data as CrmOpp[];
    },
  });
}

export function useCrmOpenTasks() {
  const { enabled } = useCrmEnabled();
  return useQuery({
    queryKey: [...KEY, "tasks"], enabled,
    queryFn: async () => {
      const { data, error } = await db.from("crm_tasks")
        .select("*, opp:crm_opportunities(fase, org:crm_organizations(nome))")
        .is("feita_em", null).is("cancelada_em", null).order("prazo").limit(500);
      if (error) throw error;
      return data as CrmTask[];
    },
  });
}

export function useCrmOrg(id: string | undefined) {
  const { enabled } = useCrmEnabled();
  return useQuery({
    queryKey: [...KEY, "org", id], enabled: enabled && !!id,
    queryFn: async () => {
      const [org, people, opps, acts, codes] = await Promise.all([
        db.from("crm_organizations").select("*").eq("id", id).maybeSingle(),
        db.from("crm_people").select("*").eq("organizacao_id", id).order("criado_em"),
        db.from("crm_opportunities").select("*").eq("organizacao_id", id).order("criado_em"),
        db.from("crm_activities").select("*").eq("organizacao_id", id).order("ocorreu_em", { ascending: false }).limit(200),
        db.from("referral_codes").select("id, code, channel, active").eq("crm_org_id", id),
      ]);
      for (const r of [org, people, opps, acts]) if (r.error) throw r.error;
      const codeIds = (codes.data ?? []).map((c: { id: string }) => c.id);
      const stats = codeIds.length ? await db.rpc("origin_code_stats", { ids: codeIds }) : { data: [] };
      return {
        org: org.data as CrmOrg | null,
        people: (people.data ?? []) as CrmPerson[],
        opps: (opps.data ?? []) as CrmOpp[],
        acts: (acts.data ?? []) as CrmActivity[],
        codes: (codes.data ?? []) as { id: string; code: string; channel: string; active: boolean }[],
        stats: (stats.data ?? []) as { code_id: string; registos: number; ativacoes: number }[],
      };
    },
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: KEY });
}

export interface LogInput {
  oportunidade: string; tipo: string; resultado?: string | null; nota?: string | null; pessoa?: string | null;
  extra?: Record<string, unknown>; substitui?: string | null;
}
export function useLogActivity() {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: async (i: LogInput) => {
      const { data, error } = await db.rpc("crm_log_activity", {
        p_oportunidade: i.oportunidade, p_tipo: i.tipo, p_resultado: i.resultado ?? null, p_nota: i.nota ?? null,
        p_pessoa: i.pessoa ?? null, p_extra: i.extra ?? {}, p_substitui: i.substitui ?? null,
      });
      if (error) throw error;
      return data as { atividade: string; fase: string; tarefa: string | null; prazo: string | null };
    },
    onSuccess: inv,
  });
}

function useRun<A>(fn: (a: A) => Promise<{ error: unknown; data?: unknown }>) {
  const inv = useInvalidate();
  return useMutation({
    mutationFn: async (a: A) => { const { data, error } = await fn(a); if (error) throw error; return data; },
    onSuccess: inv,
  });
}

export function useCrmMutations() {
  const createOrg = useRun((o: Partial<CrmOrg>) => db.from("crm_organizations").insert(o).select("id").single());
  const updateOrg = useRun(({ id, ...o }: Partial<CrmOrg> & { id: string }) => db.from("crm_organizations").update(o).eq("id", id));
  const createOpp = useRun((o: Partial<CrmOpp>) => db.from("crm_opportunities").insert(o).select("id").single());
  const updateOpp = useRun(({ id, ...o }: Partial<CrmOpp> & { id: string }) => db.from("crm_opportunities").update(o).eq("id", id));
  const completeTask = useRun((a: { id: string; next?: string; nextEm?: string }) =>
    db.rpc("crm_complete_task", { p_task: a.id, p_next: a.next ?? null, p_next_em: a.nextEm ?? null }));
  const postponeTask = useRun((a: { id: string; prazo: string }) => db.from("crm_tasks").update({ prazo: a.prazo }).eq("id", a.id));
  const addPerson = useRun((p: Partial<CrmPerson>) => db.from("crm_people").insert(p));
  const deletePerson = useRun((id: string) => db.rpc("crm_delete_person", { p_id: id }));
  const createCodeForOpp = useRun(async (a: { opp: CrmOpp; code: string; channel: string }) => {
    const r = await db.from("referral_codes").insert({ code: a.code, channel: a.channel, crm_org_id: a.opp.organizacao_id }).select("id").single();
    if (r.error) return r;
    return db.from("crm_opportunities").update({ origin_code_id: r.data.id }).eq("id", a.opp.id);
  });
  const saveListItem = useRun(({ id, ...i }: Partial<CrmListItem> & { id: string }) => db.from("crm_lists").update(i).eq("id", id));
  const addListItem = useRun((i: Partial<CrmListItem>) => db.from("crm_lists").insert(i));
  return { createOrg, updateOrg, createOpp, updateOpp, completeTask, postponeTask, addPerson, deletePerson, createCodeForOpp, saveListItem, addListItem };
}

export async function crmImportPreview(rows: unknown[]) {
  const { data, error } = await db.rpc("crm_import_preview", { linhas: rows });
  if (error) throw error;
  return data as { linha: number; nome: string; estado: "entra" | "duplicado" | "recusada"; motivo: string | null }[];
}
export async function crmImportCommit(rows: unknown[], lote: string) {
  const { data, error } = await db.rpc("crm_import_commit", { linhas: rows, lote });
  if (error) throw error;
  return data as number;
}
