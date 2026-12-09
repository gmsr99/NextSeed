import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Export de dados RGPD (FASE 4.5) — devolve um JSON com todos os dados da
// família. Usa o JWT do próprio utilizador, por isso a RLS garante que só
// saem dados a que ele tem acesso. verify_jwt=true.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Tabelas com dados da família/utilizador (a RLS filtra por família)
const TABLES = [
  "families",
  "family_members",
  "children",
  "weekly_plans",
  "weekly_plan_items",
  "activities",
  "projects",
  "curriculum_coverage",
  "child_milestones",
  "extracurricular_activities",
  "calendar_events",
  "world_missions",
  "mission_completions",
  "mission_rewards",
  "reward_redemptions",
  "literacy_progress",
  "child_content_progress",
  "child_manuals",
  "family_calendars",
  "family_methodologies",
  "family_week_routines",
  "family_traditions",
  "pilot_features",
  "family_notification_prefs",
  "user_spaces",
  "sunday_reminders_sent",
  "fin_profiles",
  "fin_lessons",
  "fin_signals",
  "fin_skill_events",
  "fin_rituals",
  "fin_snapshots",
  "feedback_submissions",
  "feedback_answers",
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método não permitido" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
  );

  const { data: { user }, error: userErr } = await userClient.auth.getUser();
  if (userErr || !user) {
    return new Response(JSON.stringify({ error: "Sessão inválida" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const data: Record<string, unknown[]> = {};
  for (const table of TABLES) {
    const { data: rows, error } = await userClient.from(table).select("*");
    // Best-effort por tabela: uma falha não deve impedir o resto do export
    data[table] = error ? [] : (rows ?? []);
  }

  // I-47: o Fórum é entre famílias (a RLS deixa ler as mensagens de todos), por
  // isso exporta-se só o que é de quem pede. Sem a migração 049, fica vazio.
  const FORUM: [string, string][] = [
    ["forum_profiles", "user_id"],
    ["forum_topics", "author_id"],
    ["forum_posts", "author_id"],
    ["forum_thanks", "user_id"],
    ["forum_follows", "user_id"],
  ];
  for (const [table, col] of FORUM) {
    const { data: rows, error } = await userClient.from(table).select("*").eq(col, user.id);
    data[table] = error ? [] : (rows ?? []);
  }

  // Tabelas que a equipa (team_admins) lê de todas as famílias: filtrar sempre
  // pela família de quem pede, para a exportação de alguém da equipa não levar
  // dados de outras famílias. Sem a migração respetiva, ficam vazias.
  // I-04 (050): faturação. I-51 (051): programa de arranque. I-52 (052): agenda na Google.
  const { data: myFamily } = await userClient.rpc("my_family_id");
  const FAMILY_SCOPED = ["billing_customers", "subscriptions", "program_enrollments", "program_feedback", "fin_feedback_responses", "family_trials"];
  for (const table of FAMILY_SCOPED) {
    if (!myFamily) { data[table] = []; continue; }
    const { data: rows, error } = await userClient.from(table).select("*").eq("family_id", myFamily);
    data[table] = error ? [] : (rows ?? []);
  }
  // I-53 (053): o que já se mostrou a este adulto nos inquéritos da Financinhas
  {
    const { data: rows, error } = await userClient.from("fin_feedback_state").select("key, shown_at").eq("user_id", user.id);
    data.fin_feedback_state = error ? [] : (rows ?? []);
  }
  // Endereços da agenda: só os do próprio adulto, sem o hash do token
  {
    const { data: rows, error } = await userClient.from("calendar_feeds")
      .select("id, include_study_days, show_child_names, created_at, last_access_at, revoked_at")
      .eq("user_id", user.id);
    data.calendar_feeds = error ? [] : (rows ?? []);
  }

  const payload = {
    app: "NexSeed",
    exported_at: new Date().toISOString(),
    requested_by: user.email ?? user.id,
    data,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
