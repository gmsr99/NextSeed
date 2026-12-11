// Validação do corpo de analyze-curriculum-coverage (T-32). Sem Deno: testado no vitest.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const MAX_COVERAGE_ITEMS = 50;

const text = (v: unknown, max: number): string | null =>
  typeof v === "string" ? v.slice(0, max) : null;

export interface CoverageItem {
  id: string;
  type: "activity" | "project";
  title: string;
  description: string | null;
  discipline: string | null;
  child_id: string | null;
  school_year: string;
}

/** Itens válidos (cortados aos limites) ou null se o pedido não serve. */
export function validateCoverageItems(raw: unknown): CoverageItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_COVERAGE_ITEMS) return null;
  const out: CoverageItem[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") return null;
    const o = r as Record<string, unknown>;
    if (typeof o.id !== "string" || !UUID.test(o.id)) return null;
    if (o.type !== "activity" && o.type !== "project") return null;
    const school_year = text(o.school_year, 40);
    if (!school_year) return null;
    out.push({
      id: o.id,
      type: o.type,
      title: text(o.title, 200) ?? "",
      description: text(o.description, 1000),
      discipline: text(o.discipline, 60),
      child_id: typeof o.child_id === "string" && UUID.test(o.child_id) ? o.child_id : null,
      school_year,
    });
  }
  return out;
}
