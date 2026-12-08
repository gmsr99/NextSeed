// P-47 (nota do Elton, 7 dez): o plano da semana diz, para cada criança, que
// páginas (ou que lição) fazer em cada manual. A linha é feita pela app a partir
// do rumo do ano, sem depender da IA, e guarda-se com o plano para uma semana
// passada continuar a mostrar as páginas dessa semana.
//
// Fronteira (doc 10, INS-05): só o nome do manual, o título do tema e números de
// página. Nunca texto nem exercícios do manual.
import type { AnnualContent } from "./annualPlan";
import { MANUAL_DISCIPLINES } from "./manualIndex";

/** Chave reservada dentro de `weekly_plans.weekly_content` (sem migração). */
export const MANUAL_WEEK_KEY = "_manuais";

/** Linhas "📖 <manual>: …" de uma criança, por criança. */
export type ManualWeek = Record<string, string[]>;

const order = (d: string) => {
  const i = (MANUAL_DISCIPLINES as readonly string[]).indexOf(d);
  return i === -1 ? MANUAL_DISCIPLINES.length : i;
};

/**
 * Uma linha por manual, a partir das linhas do rumo desta semana:
 * - pelo índice: "📖 Matemática 2: Frações (pp. 24–27) · Decimais (pp. 28–30)";
 * - lição seguinte sem índice: "📖 Português 2: lição seguinte";
 * - lição seguinte com índice: "📖 Estudo do Meio: lição seguinte (previstas: Lição 4 · Lição 5)".
 */
export function manualWeekLines(focus: Record<string, AnnualContent[]> | null | undefined): string[] {
  const out: string[] = [];
  const disciplines = Object.keys(focus ?? {}).sort((a, b) => order(a) - order(b));
  for (const d of disciplines) {
    const byManual = new Map<string, AnnualContent[]>();
    for (const c of focus![d]) {
      if (!c.fromManual) continue;
      const title = (c.domain ?? "").trim() || "Manual";
      byManual.set(title, [...(byManual.get(title) ?? []), c]);
    }
    for (const [title, items] of byManual) {
      const slices = items.map((c) => c.manualSlice).filter((x): x is string => !!x);
      const next = items.some((c) => c.nextLesson);
      const text = next
        ? slices.length > 0 ? `lição seguinte (previstas: ${slices.join(" · ")})` : "lição seguinte"
        : slices.length > 0 ? slices.join(" · ") : items.map((c) => c.content).join(" · ");
      out.push(`📖 ${title}: ${text}`);
    }
  }
  return out;
}

/** Separa as linhas dos manuais do resto de `weekly_content` (o que a família escreve). */
export function splitWeeklyContent(
  wc: Record<string, unknown> | null | undefined,
): { content: Record<string, Record<string, string>>; manuals: ManualWeek } {
  const content: Record<string, Record<string, string>> = {};
  const manuals: ManualWeek = {};
  if (!wc || typeof wc !== "object" || Array.isArray(wc)) return { content, manuals };
  for (const [k, v] of Object.entries(wc)) {
    if (!v || typeof v !== "object" || Array.isArray(v)) continue;
    if (k === MANUAL_WEEK_KEY) {
      for (const [childId, text] of Object.entries(v as Record<string, unknown>)) {
        const lines = typeof text === "string" ? text.split("\n").map((l) => l.trim()).filter(Boolean) : [];
        if (lines.length > 0) manuals[childId] = lines;
      }
    } else {
      content[k] = v as Record<string, string>;
    }
  }
  return { content, manuals };
}

/** Junta as linhas dos manuais ao `weekly_content` a guardar (null se não houver nada). */
export function joinWeeklyContent(
  content: Record<string, Record<string, string>>,
  manuals: ManualWeek,
): Record<string, Record<string, string>> | null {
  // Como antes: o que a família escreveu guarda-se inteiro, se tiver algum texto
  const kept = Object.values(content).some((disc) => Object.values(disc).some((v) => v.trim())) ? content : {};
  const m = Object.fromEntries(
    Object.entries(manuals).filter(([, lines]) => lines.length > 0).map(([id, lines]) => [id, lines.join("\n")]),
  );
  const out = Object.keys(m).length > 0 ? { ...kept, [MANUAL_WEEK_KEY]: m } : kept;
  return Object.keys(out).length > 0 ? out : null;
}

/** A Helvetica dos PDF não tem emojis: no PDF a linha vai sem o 📖. */
export function pdfManualLine(line: string): string {
  return line.replace(/^📖\s*/u, "");
}
