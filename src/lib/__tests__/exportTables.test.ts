// T-32: nenhuma tabela com dados de famílias fica fora da exportação (RGPD).
// Lê a fotografia do esquema da produção (scripts/db-test/prod_schema.sql) e
// as migrações por aplicar, e compara com supabase/functions/_shared/exportTables.ts.
// O apagamento é testado na BD (supabase/tests/160_apagamento_cascata.test.sql).
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXPORT_EXCLUDED, EXPORT_TABLES } from "../../../supabase/functions/_shared/exportTables";

const root = resolve(__dirname, "../../..");
const LINK = /^\s+(family_id|child_id|user_id|author_id|plan_id|submitted_by|reporter_id)\s/m;

/** Tabelas (nome → corpo) criadas num ficheiro SQL */
function tablesIn(sql: string): Map<string, string> {
  const out = new Map<string, string>();
  const re = /create table (?:if not exists )?(?:public\.)?([a-z_]+)\s*\(([\s\S]*?)\n\);/gi;
  for (const m of sql.matchAll(re)) out.set(m[1], m[2]);
  return out;
}

function familyTables(): string[] {
  const all = tablesIn(readFileSync(resolve(root, "scripts/db-test/prod_schema.sql"), "utf8"));
  for (const f of readdirSync(resolve(root, "supabase/migrations")).filter((f) => f.endsWith(".sql"))) {
    for (const [t, body] of tablesIn(readFileSync(resolve(root, "supabase/migrations", f), "utf8"))) {
      if (!all.has(t)) all.set(t, body);
    }
  }
  // Tabelas da equipa, sem dados de famílias (CRM: contactos de terceiros, I-56)
  return [...all].filter(([t, body]) => LINK.test(body) && !t.startsWith("crm_")).map(([t]) => t).sort();
}

describe("exportação de dados (T-32)", () => {
  const exported = new Set(EXPORT_TABLES.map((t) => t.table));

  it("cada tabela com dados de famílias está no export ou tem motivo para ficar de fora", () => {
    const missing = familyTables().filter((t) => !exported.has(t) && !(t in EXPORT_EXCLUDED));
    expect(missing).toEqual([]);
  });

  it("encontra as tabelas principais (o teste não está vazio)", () => {
    const found = familyTables();
    for (const t of ["children", "activities", "weekly_plans", "fin_lessons"]) expect(found).toContain(t);
    expect(found.length).toBeGreaterThan(40);
  });

  it("sem repetidos e sem tabelas no export e nas exclusões ao mesmo tempo", () => {
    expect(exported.size).toBe(EXPORT_TABLES.length);
    expect(Object.keys(EXPORT_EXCLUDED).filter((t) => exported.has(t))).toEqual([]);
  });

  it("o endereço da agenda nunca leva o hash do token", () => {
    const feeds = EXPORT_TABLES.find((t) => t.table === "calendar_feeds");
    expect(feeds?.select).toBeDefined();
    expect(feeds?.select).not.toContain("token");
  });

  it("as tabelas que a equipa lê de todas as famílias filtram pela família ou pela pessoa", () => {
    for (const t of ["families", "billing_customers", "subscriptions", "program_enrollments", "program_feedback",
      "fin_feedback_responses", "family_trials", "feedback_submissions", "feedback_answers"]) {
      const e = EXPORT_TABLES.find((x) => x.table === t);
      expect(e?.filter.kind, t).not.toBe("rls");
    }
  });

  it("P-04: as colunas novas (children.daily_minutes, family_week_routines.summer) saem pelas tabelas de sempre", () => {
    for (const t of ["children", "family_week_routines"]) {
      const e = EXPORT_TABLES.find((x) => x.table === t);
      expect(e, t).toBeDefined();
      expect(e?.select ?? "*", t).toBe("*");
    }
  });
});
