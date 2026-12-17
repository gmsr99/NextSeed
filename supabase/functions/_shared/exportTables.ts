// Tabelas da exportação de dados (RGPD, export-family-data). Sem Deno nem rede:
// o vitest confirma que nenhuma tabela com dados de famílias fica de fora
// (src/lib/__tests__/exportTables.test.ts, contra a fotografia do esquema).
//
// Filtro, sempre explícito (a equipa lê algumas tabelas de todas as famílias,
// por isso a RLS sozinha não chega):
//   family  family_id = a família de quem pede
//   user    user_id (ou a coluna indicada) = quem pede
//   rls     tabelas sem family_id, ligadas a uma criança ou a um plano; a RLS
//           só deixa ver as da própria família (a equipa não as lê)

export type ExportFilter =
  | { kind: "family" }
  | { kind: "user"; column?: string }
  | { kind: "rls" };

export interface ExportTable {
  table: string;
  filter: ExportFilter;
  /** colunas a exportar (omissão: todas) */
  select?: string;
}

const fam = (table: string): ExportTable => ({ table, filter: { kind: "family" } });
const own = (table: string, column = "user_id", select?: string): ExportTable => ({ table, filter: { kind: "user", column }, select });
const rls = (table: string): ExportTable => ({ table, filter: { kind: "rls" } });

export const EXPORT_TABLES: ExportTable[] = [
  { table: "families", filter: { kind: "family" } },
  fam("family_members"), fam("children"), fam("weekly_plans"), rls("weekly_plan_items"),
  fam("activities"), fam("projects"), fam("curriculum_coverage"), fam("child_milestones"),
  fam("extracurricular_activities"), fam("calendar_events"), fam("world_missions"), rls("mission_completions"),
  fam("mission_mastery"), fam("mission_mastery_events"),
  fam("mission_rewards"), rls("reward_redemptions"), rls("literacy_progress"), rls("child_content_progress"),
  fam("child_manuals"), fam("family_calendars"), fam("family_methodologies"), fam("family_week_routines"),
  fam("family_traditions"), fam("pilot_features"), fam("family_notification_prefs"), fam("family_event_settings"),
  fam("family_invites"), fam("sunday_reminders_sent"), fam("family_usage"), fam("ai_usage"),
  fam("fin_profiles"), fam("fin_lessons"), fam("fin_signals"), fam("fin_skill_events"), fam("fin_rituals"), fam("fin_snapshots"),
  fam("billing_customers"), fam("subscriptions"), fam("program_enrollments"), fam("program_feedback"),
  fam("fin_feedback_responses"), fam("family_trials"),
  // R-19 fase b (063): ficha e rascunhos dos documentos para a escola
  fam("school_documents"),
  own("user_spaces"), own("feedback_submissions"), own("feedback_answers"), own("feedback_trigger_state"),
  own("para_ti_leituras_lidas"), own("fin_feedback_state", "user_id", "key, shown_at"),
  // Endereços da agenda: sem o hash do token
  own("calendar_feeds", "user_id", "id, include_study_days, show_child_names, created_at, last_access_at, revoked_at"),
  // Fórum: só o que é de quem pede
  own("forum_profiles"), own("forum_topics", "author_id"), own("forum_posts", "author_id"),
  own("forum_thanks"), own("forum_follows"), own("forum_reports", "reporter_id"),
  own("community_events", "submitted_by"),
];

/** Tabelas com family_id/child_id/user_id que ficam de fora, e porquê. */
export const EXPORT_EXCLUDED: Record<string, string> = {
  analytics_events: "eventos de uso, sem dados pessoais (só a equipa lê; ficam anónimos ao apagar a conta)",
  team_admins: "pertença à equipa, não é dado da família",
};
