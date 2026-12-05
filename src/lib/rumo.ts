// P-46 (5 dez 2026): o Rumo do ano junta o calendário e as áreas num só
// separador, com duas vistas em sub-rotas. Lógica pura, testada à parte.
import { MIN_WEEKS_FOR_COLOR, PACE_LABEL, paceState, type PaceState, type Steps, type YearClock } from "./dashboard";

export type RumoView = "calendario" | "areas";
export const RUMO_VIEWS: RumoView[] = ["calendario", "areas"];
export const RUMO_BASE = "/roteiro-anual";
/** Valor do seletor para ver todas as crianças (só no Calendário) */
export const FAMILY = "__familia__";
export const RUMO_VIEW_LABEL: Record<RumoView, string> = { calendario: "Calendário", areas: "Áreas" };

const LAST_VIEW_KEY = "nexseed:rumo-vista";

export const isRumoView = (v: string | null | undefined): v is RumoView => v === "calendario" || v === "areas";

/** Caminho de uma vista, mantendo os parâmetros (criança, disciplina…). */
export function rumoPath(view: RumoView, search = ""): string {
  const q = search && !search.startsWith("?") ? `?${search}` : search;
  return `${RUMO_BASE}/${view}${q === "?" ? "" : q}`;
}

/** Última vista usada neste dispositivo (por omissão, o Calendário). */
export function lastRumoView(storage: Pick<Storage, "getItem"> | null = safeStorage()): RumoView {
  try {
    const v = storage?.getItem(LAST_VIEW_KEY);
    return isRumoView(v) ? v : "calendario";
  } catch {
    return "calendario";
  }
}

export function rememberRumoView(view: RumoView, storage: Pick<Storage, "setItem"> | null = safeStorage()): void {
  try {
    storage?.setItem(LAST_VIEW_KEY, view);
  } catch {
    /* modo privado ou armazenamento cheio: não faz mal */
  }
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

/**
 * Endereços antigos das Áreas de Aprendizagem (/learning-areas, /curriculum)
 * → vista Áreas, com os mesmos parâmetros e a âncora. Os nomes antigos dos
 * parâmetros (child, discipline) passam aos novos (crianca, disciplina).
 */
export function legacyAreasTarget(search: string, hash: string): string {
  const p = new URLSearchParams(search);
  const rename: [string, string][] = [["child", "crianca"], ["childId", "crianca"], ["discipline", "disciplina"]];
  for (const [from, to] of rename) {
    const v = p.get(from);
    if (v !== null) {
      p.delete(from);
      if (!p.has(to)) p.set(to, v);
    }
  }
  if (!p.has("origem")) p.set("origem", "redirect");
  const q = p.toString();
  return `${RUMO_BASE}/areas${q ? `?${q}` : ""}${hash ?? ""}`;
}

export type RumoOrigin = "menu" | "inicio" | "email" | "redirect" | "link" | "vista";
export const RUMO_ORIGINS: RumoOrigin[] = ["menu", "inicio", "email", "redirect", "link", "vista"];
export const toRumoOrigin = (v: string | null | undefined): RumoOrigin =>
  (RUMO_ORIGINS as string[]).includes(v ?? "") ? (v as RumoOrigin) : "link";

// ─── Faixa "Ritmo do ano" ────────────────────────────────────────────────────
// Reutiliza o cálculo do Início (dashboard.ts: paceState, PACE_LABEL); só
// escreve a frase curta. O ritmo é uma orientação, nunca uma dívida.

export interface RhythmLine {
  state: PaceState;
  /** Há cor (verde, âmbar, rosa)? Só com pelo menos 4 semanas e metas no rumo até hoje */
  colored: boolean;
  text: string;
}

export function rhythmLine(s: Steps, clock: YearClock): RhythmLine {
  const state = paceState(s, clock);
  const colored = state !== "a_ganhar" && state !== "sem_marcas" && clock.elapsed >= MIN_WEEKS_FOR_COLOR && s.plannedByNow > 0;
  const shown: PaceState = colored || state === "sem_marcas" ? state : "a_ganhar";
  const left = s.total - s.given;
  let tail: string;
  if (state === "sem_marcas") tail = "marquem o que já deram para ver o ritmo";
  else if (left <= 0) tail = "os temas do ano estão todos dados";
  else if (shown === "a_ganhar" && clock.elapsed < MIN_WEEKS_FOR_COLOR) tail = "o ritmo ganha forma ao fim de 4 semanas";
  else if (clock.left <= 0) tail = `faltam ${left} ${left === 1 ? "tema" : "temas"}; julho fica de folga`;
  else {
    const need = Math.max(1, Math.round(left / clock.left));
    tail = `faltam cerca de ${need} ${need === 1 ? "tema" : "temas"} por semana até 30 de junho`;
  }
  return { state: shown, colored, text: `${PACE_LABEL[shown]} · ${tail}` };
}
