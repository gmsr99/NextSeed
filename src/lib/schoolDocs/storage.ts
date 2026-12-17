// R-19 · Rascunhos dos documentos para a escola neste navegador (localStorage).
// Fase a: era o único sítio. Fase b (migração 063): sem a tabela na produção,
// continua a ser o único sítio; com ela, a página grava na conta
// (accountStore.ts) e daqui só se leem os rascunhos antigos, para o adulto
// decidir se os guarda na conta.
import { EMPTY_SHEET, type ProjectDraft, type ReportDraft, type SchoolSheet } from "./types";

const PREFIX = "nexseed:docs-escola:v1";

export type DocKind = "ficha" | "relatorio" | "projeto";
/** Um documento: criança, tipo e período ('' na ficha; 'início:fim' no relatório; ano letivo no projeto). */
export interface DocRef { childId: string; kind: DocKind; period: string }

export const refKey = (r: DocRef) => `${r.kind}:${r.childId}:${r.period}`;
export const reportPeriod = (start: string, end: string) => `${start}:${end}`;

function read<T>(key: string, storage: Pick<Storage, "getItem"> = localStorage): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem espaço ou modo privado: o rascunho fica só em memória
  }
}

/** Guarda com a data, para se poder comparar com a da conta (fase b). */
const stamp = <T extends object>(v: T) => ({ ...v, savedAt: new Date().toISOString() });

export const sheetKey = (childId: string) => `${PREFIX}:ficha:${childId}`;
export const reportKey = (childId: string, start: string, end: string) => `${PREFIX}:relatorio:${childId}:${start}:${end}`;
export const projectKey = (childId: string, anoLetivo: string) => `${PREFIX}:projeto:${childId}:${anoLetivo}`;
const markerKey = (r: DocRef) => `${PREFIX}:feito:${r.childId}:${r.kind}:${r.period}`;

export function loadSheet(childId: string): SchoolSheet {
  return { ...EMPTY_SHEET, ...(read<Partial<SchoolSheet>>(sheetKey(childId)) ?? {}) };
}
export const saveSheet = (childId: string, s: SchoolSheet) => write(sheetKey(childId), stamp(s));

export const loadReport = (childId: string, start: string, end: string) => read<ReportDraft>(reportKey(childId, start, end));
export const saveReport = (childId: string, d: ReportDraft) => write(reportKey(childId, d.startDate, d.endDate), stamp(d));
export const clearReport = (childId: string, start: string, end: string) => localStorage.removeItem(reportKey(childId, start, end));

export const loadProject = (childId: string, ano: string) => read<ProjectDraft>(projectKey(childId, ano));
export const saveProject = (childId: string, d: ProjectDraft) => write(projectKey(childId, d.anoLetivo), stamp(d));
export const clearProject = (childId: string, ano: string) => localStorage.removeItem(projectKey(childId, ano));

/** Chaves dos rascunhos desta família neste aparelho (as das suas crianças, marcas incluídas). */
export function familyDraftKeys(childIds: string[], storage: Pick<Storage, "length" | "key"> = localStorage): string[] {
  const ids = new Set(childIds);
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (!k || !k.startsWith(`${PREFIX}:`)) continue;
    // nexseed:docs-escola:v1:<tipo>:<childId>[:…]
    const childId = k.slice(PREFIX.length + 1).split(":")[1];
    if (childId && ids.has(childId)) keys.push(k);
  }
  return keys;
}

/** "Apagar os rascunhos deste aparelho": só as chaves das crianças desta família. Devolve quantas apagou. */
export function clearFamilyDrafts(childIds: string[], storage: Storage = localStorage): number {
  const keys = familyDraftKeys(childIds, storage);
  for (const k of keys) {
    try { storage.removeItem(k); } catch { /* ignorar */ }
  }
  return keys.length;
}

// ── Fase b: rascunhos do aparelho, para os passar para a conta ──────────────

export interface DeviceDoc { ref: DocRef; data: Record<string, unknown>; savedAt: string | null }

/** Tira o que só serve ao aparelho (a data), para comparar e guardar na conta. */
export function stripLocal(data: Record<string, unknown>): Record<string, unknown> {
  const { savedAt: _s, ...rest } = data;
  return rest;
}

/** A chave do aparelho como documento (null se não for um rascunho). */
export function parseDraftKey(key: string): DocRef | null {
  if (!key.startsWith(`${PREFIX}:`)) return null;
  const [kind, childId, ...rest] = key.slice(PREFIX.length + 1).split(":");
  if (!childId) return null;
  if (kind === "ficha" && rest.length === 0) return { childId, kind, period: "" };
  if (kind === "relatorio" && rest.length === 2) return { childId, kind, period: reportPeriod(rest[0], rest[1]) };
  if (kind === "projeto" && rest.length === 1) return { childId, kind, period: rest[0] };
  return null; // marcas ("feito") e formatos desconhecidos
}

/** Os rascunhos desta família guardados neste aparelho. */
export function deviceDocs(childIds: string[], storage: Pick<Storage, "length" | "key" | "getItem"> = localStorage): DeviceDoc[] {
  const out: DeviceDoc[] = [];
  for (const k of familyDraftKeys(childIds, storage)) {
    const ref = parseDraftKey(k);
    if (!ref) continue;
    const data = read<Record<string, unknown>>(k, storage);
    if (!data || typeof data !== "object") continue;
    out.push({ ref, data, savedAt: typeof data.savedAt === "string" ? data.savedAt : null });
  }
  return out;
}

/** Resumo curto e estável do conteúdo (as chaves por ordem), para saber se mudou. */
export function contentHash(data: unknown): string {
  const stable = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(stable)
      : v && typeof v === "object" ? Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, stable((v as Record<string, unknown>)[k])]))
        : v;
  const s = JSON.stringify(stable(data && typeof data === "object" && !Array.isArray(data) ? stripLocal(data as Record<string, unknown>) : data));
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}.${s.length}`;
}

/** O adulto já decidiu sobre este rascunho do aparelho (e ele não mudou desde então). */
export function isResolved(doc: DeviceDoc, storage: Pick<Storage, "getItem"> = localStorage): boolean {
  try { return storage.getItem(markerKey(doc.ref)) === contentHash(doc.data); } catch { return false; }
}

export function markResolved(doc: DeviceDoc, storage: Pick<Storage, "setItem"> = localStorage) {
  try { storage.setItem(markerKey(doc.ref), contentHash(doc.data)); } catch { /* ignorar */ }
}
