// R-19 fase b · Documentos para a escola guardados na conta (migração 063).
// Uma linha de school_documents por criança, tipo e período. A RLS deixa ler e
// escrever só à própria família; a equipa não lê. Nada disto vai ao Gemini:
// a página não chama nenhuma edge function.
//
// Sem a 063 (tabela em falta), `available` fica false e a página continua a
// guardar no aparelho, como na fase a.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { supabase } from "@/lib/supabase";
import { contentHash, isResolved, refKey, stripLocal, type DeviceDoc, type DocKind, type DocRef } from "./storage";

export interface AccountDoc { ref: DocRef; data: Record<string, unknown>; updatedAt: string }

/** A tabela ainda não existe (PostgREST: PGRST205; Postgres: 42P01). */
export const tableMissing = (e: { code?: string } | null | undefined) =>
  !!e && (e.code === "PGRST205" || e.code === "42P01");

/** O cliente do Supabase (os testes passam um falso). */
export type DocsClient = Pick<typeof supabase, "from">;

const TABLE = "school_documents" as const;
// Tabela da 063, ainda fora dos tipos gerados (entra com `npm run db:types` depois de aplicada)
const docs = (client: DocsClient) => (client as unknown as SupabaseClient).from(TABLE);

interface Row { child_id: string; kind: DocKind; period: string; data: Record<string, unknown> | null; updated_at: string }

/**
 * Lê os documentos das crianças desta família. `available: false` quando a
 * 063 ainda não está na produção. Outros erros (rede) seguem para quem chama.
 */
export async function fetchAccountDocs(client: DocsClient, childIds: string[]): Promise<{ available: boolean; docs: AccountDoc[] }> {
  if (!childIds.length) {
    // Sem crianças não há nada a ler, mas é preciso saber se a tabela existe
    const { error } = await docs(client).select("id").limit(1);
    if (tableMissing(error)) return { available: false, docs: [] };
    if (error) throw error;
    return { available: true, docs: [] };
  }
  const { data, error } = await docs(client).select("child_id, kind, period, data, updated_at").in("child_id", childIds);
  if (tableMissing(error)) return { available: false, docs: [] };
  if (error) throw error;
  return {
    available: true,
    docs: ((data ?? []) as Row[]).map((r) => ({
      ref: { childId: r.child_id, kind: r.kind, period: r.period ?? "" },
      data: r.data ?? {},
      updatedAt: r.updated_at,
    })),
  };
}

// ── Fotos: só caminhos ──────────────────────────────────────────────────────

/** Parece uma imagem ou um endereço (e não um caminho do bucket)? */
const looksLikeUrl = (v: string) => /^data:/i.test(v) || v.includes("://");

/**
 * O que vai para a conta: sem a data do aparelho e, das fotos, só caminhos do
 * bucket privado (nunca imagens nem endereços assinados).
 */
export function sanitizeForAccount(data: Record<string, unknown>): Record<string, unknown> {
  const out = stripLocal(data);
  if (Array.isArray(out.selectedPhotos)) {
    out.selectedPhotos = (out.selectedPhotos as unknown[]).filter((p): p is string => typeof p === "string" && !looksLikeUrl(p));
  }
  if ("coverPhoto" in out) {
    const c = out.coverPhoto;
    out.coverPhoto = typeof c === "string" && !looksLikeUrl(c) ? c : null;
  }
  return out;
}

/** Grava (cria ou substitui) um documento na conta. Devolve a data da gravação. */
export async function saveAccountDoc(client: DocsClient, familyId: string, ref: DocRef, data: Record<string, unknown>): Promise<string> {
  const { data: row, error } = await docs(client)
    .upsert({ family_id: familyId, child_id: ref.childId, kind: ref.kind, period: ref.period, data: sanitizeForAccount(data) }, { onConflict: "child_id,kind,period" })
    .select("updated_at")
    .single();
  if (error) throw error;
  return row?.updated_at ?? new Date().toISOString();
}

/** "Apagar estes documentos": todos os da família, na conta. */
export async function deleteAccountDocs(client: DocsClient, familyId: string): Promise<void> {
  const { error } = await docs(client).delete().eq("family_id", familyId);
  if (error) throw error;
}

// ── Rascunhos do aparelho que ainda não estão na conta ─────────────────────

export interface DeviceConflict { device: DeviceDoc; account: AccountDoc }
export interface DevicePending {
  /** Só no aparelho: "Guardar na conta o que está neste aparelho". */
  onlyDevice: DeviceDoc[];
  /** No aparelho e na conta, diferentes: o adulto escolhe, com as duas datas. */
  conflicts: DeviceConflict[];
  /** Iguais nos dois sítios: nada a perguntar (marca-se como resolvido). */
  same: DeviceDoc[];
}

/**
 * Compara o que está no aparelho com o que está na conta. Os rascunhos sobre
 * os quais o adulto já decidiu (e que não mudaram) não voltam a aparecer.
 * Nunca decide por ninguém: só arruma para a página perguntar.
 */
export function devicePending(
  device: DeviceDoc[],
  account: AccountDoc[],
  resolved: (d: DeviceDoc) => boolean = (d) => isResolved(d),
): DevicePending {
  const byRef = new Map(account.map((a) => [refKey(a.ref), a]));
  const out: DevicePending = { onlyDevice: [], conflicts: [], same: [] };
  for (const d of device) {
    if (resolved(d)) continue;
    const a = byRef.get(refKey(d.ref));
    if (!a) out.onlyDevice.push(d);
    else if (contentHash(sanitizeForAccount(d.data)) === contentHash(a.data)) out.same.push(d);
    else out.conflicts.push({ device: d, account: a });
  }
  return out;
}

/** Nome do documento para a caixa de escolha. */
export function docLabel(ref: DocRef, childName: string): string {
  if (ref.kind === "ficha") return `Ficha da família · ${childName}`;
  if (ref.kind === "projeto") return `Projeto educativo ${ref.period} · ${childName}`;
  const [s, e] = ref.period.split(":");
  return `Relatório do período (${fmtDate(s)} a ${fmtDate(e)}) · ${childName}`;
}

const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${Number(d)}/${Number(m)}/${y}` : iso;
};

/** Data para mostrar ao adulto; os rascunhos antigos não a têm. */
export function whenLabel(iso: string | null): string {
  if (!iso) return "data desconhecida (guardado antes de 18 dez 2026)";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "data desconhecida";
  return d.toLocaleString("pt-PT", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
