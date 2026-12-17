// R-19 · Rascunhos dos documentos para a escola, guardados só neste navegador.
// Decisão consciente (fase a): sem tabela nova nem migração; a ficha e os
// textos ficam no localStorage da família. Na fase b passam para o Supabase.
import { EMPTY_SHEET, type ProjectDraft, type ReportDraft, type SchoolSheet } from "./types";

const PREFIX = "nexseed:docs-escola:v1";

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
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

export const sheetKey = (childId: string) => `${PREFIX}:ficha:${childId}`;
export const reportKey = (childId: string, start: string, end: string) => `${PREFIX}:relatorio:${childId}:${start}:${end}`;
export const projectKey = (childId: string, anoLetivo: string) => `${PREFIX}:projeto:${childId}:${anoLetivo}`;

export function loadSheet(childId: string): SchoolSheet {
  return { ...EMPTY_SHEET, ...(read<Partial<SchoolSheet>>(sheetKey(childId)) ?? {}) };
}
export const saveSheet = (childId: string, s: SchoolSheet) => write(sheetKey(childId), s);

export const loadReport = (childId: string, start: string, end: string) => read<ReportDraft>(reportKey(childId, start, end));
export const saveReport = (childId: string, d: ReportDraft) => write(reportKey(childId, d.startDate, d.endDate), d);
export const clearReport = (childId: string, start: string, end: string) => localStorage.removeItem(reportKey(childId, start, end));

export const loadProject = (childId: string, ano: string) => read<ProjectDraft>(projectKey(childId, ano));
export const saveProject = (childId: string, d: ProjectDraft) => write(projectKey(childId, d.anoLetivo), d);
export const clearProject = (childId: string, ano: string) => localStorage.removeItem(projectKey(childId, ano));

/** Chaves dos rascunhos desta família neste aparelho (as das suas crianças). */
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
