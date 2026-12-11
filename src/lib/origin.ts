// I-57 · Código de origem (por que canal chegou a família). Guardado neste
// separador do browser (sessionStorage, sem cookies) desde a ligação até ao
// registo. Um código mal escrito é ignorado em silêncio; a base de dados só o
// grava se existir e estiver ativo (migração 057).

export const ORIGIN_KEY = "nexseed:origem";
const CODE_RE = /^[A-Z0-9_-]{2,32}$/;

/** Código normalizado (maiúsculas, sem espaços) ou null se não serve. */
export function normalizeOrigin(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  let v = raw.trim();
  try { v = decodeURIComponent(v); } catch { return null; }
  v = v.trim().toUpperCase();
  return CODE_RE.test(v) ? v : null;
}

/** Lê o código de /r/CODIGO ou de ?origem=CODIGO. */
export function originFromUrl(pathname: string, search: string): { code: string | null; fromPath: boolean } {
  const m = /^\/r\/([^/?#]+)\/?$/.exec(pathname);
  if (m) return { code: normalizeOrigin(m[1]), fromPath: true };
  let q: string | null = null;
  try { q = new URLSearchParams(search).get("origem"); } catch { /* endereço estranho */ }
  return { code: normalizeOrigin(q), fromPath: false };
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const store = (): Store | null => { try { return window.sessionStorage; } catch { return null; } };

export function saveOrigin(code: string, s: Store | null = store()): void {
  try { s?.setItem(ORIGIN_KEY, code); } catch { /* sem armazenamento: segue sem código */ }
}

export function readOrigin(s: Store | null = store()): string | null {
  try { return normalizeOrigin(s?.getItem(ORIGIN_KEY) ?? null); } catch { return null; }
}

export function clearOrigin(s: Store | null = store()): void {
  try { s?.removeItem(ORIGIN_KEY); } catch { /* nada */ }
}

/**
 * No arranque da app: guarda o código do endereço e limpa o endereço.
 * /r/CODIGO leva ao registo; ?origem= sai do endereço e o resto fica.
 * Devolve o endereço novo (ou null se não muda).
 */
export function captureOrigin(loc: { pathname: string; search: string; hash: string }, s: Store | null = store()): string | null {
  const { code, fromPath } = originFromUrl(loc.pathname, loc.search);
  if (code) saveOrigin(code, s);
  if (fromPath) return "/login?registo=1";
  if (!new URLSearchParams(loc.search).has("origem")) return null;
  const params = new URLSearchParams(loc.search);
  params.delete("origem");
  const rest = params.toString();
  return loc.pathname + (rest ? `?${rest}` : "") + loc.hash;
}
