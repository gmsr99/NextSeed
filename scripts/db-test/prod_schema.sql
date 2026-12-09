-- Estrutura do esquema public da produção (lqznbdfgyeikeepxgeoo), sem dados.
-- Gerado por scripts/db-test/snapshot.mjs a 2026-12-09. Não editar à mão.

set check_function_bodies = off;

create extension if not exists pg_stat_statements with schema extensions;

create extension if not exists pg_trgm with schema extensions;

create extension if not exists unaccent with schema extensions;

create text search configuration public.pt_unaccent (parser = default);

alter text search configuration public.pt_unaccent add mapping for asciiword with pg_catalog.portuguese_stem;

alter text search configuration public.pt_unaccent add mapping for word with extensions.unaccent, pg_catalog.portuguese_stem;

alter text search configuration public.pt_unaccent add mapping for numword with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for email with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for url with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for host with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for sfloat with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for version with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for hword_numpart with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for hword_part with extensions.unaccent, pg_catalog.portuguese_stem;

alter text search configuration public.pt_unaccent add mapping for hword_asciipart with pg_catalog.portuguese_stem;

alter text search configuration public.pt_unaccent add mapping for numhword with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for asciihword with pg_catalog.portuguese_stem;

alter text search configuration public.pt_unaccent add mapping for hword with extensions.unaccent, pg_catalog.portuguese_stem;

alter text search configuration public.pt_unaccent add mapping for url_path with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for file with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for float with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for int with pg_catalog.simple;

alter text search configuration public.pt_unaccent add mapping for uint with pg_catalog.simple;

create table if not exists public.activities (
  id uuid not null,
  family_id uuid not null,
  child_id uuid,
  plan_item_id uuid,
  title text not null,
  description text,
  discipline text,
  activity_date date not null,
  photos text[],
  is_public boolean,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  extra_disciplines text[] not null
);

create table if not exists public.ai_usage (
  family_id uuid not null,
  day date not null,
  calls integer not null
);

create table if not exists public.analytics_events (
  id uuid not null,
  user_id uuid not null,
  family_id uuid,
  event text not null,
  props jsonb not null,
  screen text,
  session_id uuid,
  app_version text,
  created_at timestamp with time zone not null
);

create table if not exists public.app_config (
  id boolean not null,
  billing_enabled boolean not null,
  free_features text[] not null,
  updated_at timestamp with time zone not null,
  calendar_sync_open boolean not null,
  retention_enabled boolean not null
);

create table if not exists public.billing_customers (
  family_id uuid not null,
  stripe_customer_id text not null,
  created_at timestamp with time zone not null
);

create table if not exists public.billing_events (
  id uuid not null,
  stripe_event_id text not null,
  type text not null,
  received_at timestamp with time zone not null,
  processed_at timestamp with time zone,
  error text
);

create table if not exists public.calendar_events (
  id uuid not null,
  family_id uuid not null,
  child_id uuid,
  title text not null,
  date date not null,
  start_time time without time zone,
  end_time time without time zone,
  notes text,
  type text not null,
  created_at timestamp with time zone not null,
  community_event_id uuid
);

create table if not exists public.calendar_feeds (
  id uuid not null,
  family_id uuid not null,
  user_id uuid not null,
  token_hash text not null,
  include_study_days boolean not null,
  show_child_names boolean not null,
  created_at timestamp with time zone not null,
  last_access_at timestamp with time zone,
  revoked_at timestamp with time zone,
  access_window_start timestamp with time zone,
  access_count integer not null
);

create table if not exists public.child_content_progress (
  id uuid not null,
  child_id uuid not null,
  content_id uuid not null,
  status text not null,
  success_level integer,
  taught_on date,
  notes text,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null,
  review_count smallint not null
);

create table if not exists public.child_manuals (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  discipline text not null,
  title text not null,
  entries jsonb not null,
  start_date date not null,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.child_milestones (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  date date not null,
  title text not null,
  description text,
  photo_url text,
  category text not null,
  created_at timestamp with time zone not null
);

create table if not exists public.children (
  id uuid not null,
  family_id uuid not null,
  name text not null,
  birth_date date not null,
  school_year text not null,
  school text,
  curriculum text,
  manuals text,
  interests text[],
  learning_preferences text,
  learning_pace text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
);

create table if not exists public.community_events (
  id uuid not null,
  kind text not null,
  title text not null,
  description text not null,
  organizer_name text not null,
  municipality_code text not null,
  venue text,
  starts_at timestamp with time zone not null,
  ends_at timestamp with time zone not null,
  all_day boolean not null,
  recurrence text not null,
  recurrence_until date,
  age_min smallint,
  age_max smallint,
  categories text[] not null,
  is_free boolean not null,
  price_text text,
  url text,
  public_contact text,
  source text not null,
  source_url text,
  status text not null,
  rejection_reason text,
  declaration_accepted boolean not null,
  submitted_by uuid,
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.curriculum_contents (
  id uuid not null,
  school_year text not null,
  discipline text not null,
  period text not null,
  domain text not null,
  content text not null,
  sort_order integer not null,
  created_at timestamp with time zone not null
);

create table if not exists public.curriculum_coverage (
  id uuid not null,
  family_id uuid not null,
  activity_id uuid,
  project_id uuid,
  curriculum_id uuid not null,
  confidence numeric(3,2),
  source text not null,
  created_at timestamp with time zone not null
);

create table if not exists public.curriculum_disciplines (
  id uuid not null,
  school_year text not null,
  discipline_key text not null,
  discipline_name text not null,
  weekly_minutes integer,
  objectives jsonb not null,
  created_at timestamp with time zone not null
);

create table if not exists public.extracurricular_activities (
  id uuid not null,
  family_id uuid not null,
  child_id uuid,
  name text not null,
  type text,
  location text,
  day_of_week integer,
  start_time text,
  end_time text,
  travel_time_minutes integer not null,
  notes text,
  is_active boolean not null,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone
);

create table if not exists public.families (
  id uuid not null,
  user_id uuid not null,
  name text not null,
  email text not null,
  created_at timestamp with time zone,
  onboarding_completed_at timestamp with time zone,
  onboarding_step smallint not null,
  financinhas_enabled boolean not null
);

create table if not exists public.family_calendars (
  family_id uuid not null,
  year_start date not null,
  year_end date not null,
  breaks jsonb not null,
  review_weeks boolean not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.family_event_settings (
  family_id uuid not null,
  municipality_code text,
  preferences jsonb not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.family_invites (
  id uuid not null,
  family_id uuid not null,
  email text not null,
  invited_by uuid not null,
  status text not null,
  created_at timestamp with time zone
);

create table if not exists public.family_members (
  id uuid not null,
  family_id uuid not null,
  user_id uuid not null,
  role text not null,
  joined_at timestamp with time zone,
  email text
);

create table if not exists public.family_methodologies (
  family_id uuid not null,
  methodology_id uuid not null,
  priority smallint not null,
  selected_at timestamp with time zone not null
);

create table if not exists public.family_notification_prefs (
  family_id uuid not null,
  sunday_reminder boolean not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.family_traditions (
  family_id uuid not null,
  tradition text not null,
  calendar text not null,
  proprio_pt boolean not null,
  consent_version text not null,
  consented_at timestamp with time zone not null,
  updated_at timestamp with time zone not null,
  catechism_name text,
  catechism_questions jsonb not null,
  catechism_pos smallint not null
);

create table if not exists public.family_trials (
  family_id uuid not null,
  started_at timestamp with time zone not null,
  trial_week date,
  generations integer not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.family_usage (
  family_id uuid not null,
  day date not null,
  kind text not null,
  calls integer not null
);

create table if not exists public.family_week_routines (
  family_id uuid not null,
  days jsonb not null,
  outing boolean not null,
  updated_at timestamp with time zone not null,
  schedule_mode text not null
);

create table if not exists public.feedback_answers (
  id uuid not null,
  submission_id uuid not null,
  user_id uuid not null,
  question_key text not null,
  value jsonb not null,
  created_at timestamp with time zone not null
);

create table if not exists public.feedback_config (
  key text not null,
  value jsonb not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.feedback_submissions (
  id uuid not null,
  user_id uuid not null,
  family_id uuid,
  instrument text not null,
  status text not null,
  evento_gatilho text,
  ecra_origem text,
  app_version text,
  session_id uuid,
  created_at timestamp with time zone not null,
  completed_at timestamp with time zone
);

create table if not exists public.feedback_trigger_state (
  user_id uuid not null,
  key text not null,
  counter integer not null,
  shown_count integer not null,
  last_shown_at timestamp with time zone,
  scheduled_for timestamp with time zone,
  consumed boolean not null,
  meta jsonb not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.fin_feedback_responses (
  id uuid not null,
  family_id uuid not null,
  user_id uuid not null,
  instrument text not null,
  tier text,
  track_session smallint,
  lesson_id uuid,
  answers jsonb not null,
  created_at timestamp with time zone not null
);

create table if not exists public.fin_feedback_state (
  user_id uuid not null,
  family_id uuid not null,
  key text not null,
  shown_at timestamp with time zone not null
);

create table if not exists public.fin_lesson_discards (
  id uuid not null,
  tier text,
  discovery_mode text,
  discarded_on date not null
);

create table if not exists public.fin_lessons (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  status text not null,
  given_on date,
  tier text,
  track_session smallint,
  theme_numbers smallint[] not null,
  skill_codes text[] not null,
  discovery_mode text,
  protagonist text,
  module_week smallint not null,
  universe text,
  real_situation text,
  title text,
  notebook_prompt text,
  quiz_md text,
  activities_md text,
  challenge_md text,
  adult_guide_md text,
  tracking_md text,
  content_md text,
  notes text,
  source text not null,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.fin_profiles (
  child_id uuid not null,
  family_id uuid not null,
  stage text not null,
  allowance_cents integer,
  ritual_weekday smallint not null,
  character_mode text not null,
  started_on date not null,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.fin_rituals (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  week_start date not null,
  done boolean not null,
  amount_cents integer,
  choice_text text,
  floor_used boolean not null,
  floor_restored boolean not null,
  question text,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.fin_signals (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  lesson_id uuid,
  origin text not null,
  skill_code text not null,
  target_level smallint not null,
  description text not null,
  status text not null,
  resolved_on date,
  created_at timestamp with time zone not null
);

create table if not exists public.fin_skill_events (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  skill_code text not null,
  level smallint not null,
  origin text not null,
  note text,
  observed_on date not null,
  signal_id uuid,
  created_at timestamp with time zone not null
);

create table if not exists public.fin_snapshots (
  id uuid not null,
  family_id uuid not null,
  child_id uuid not null,
  kind text not null,
  answers jsonb not null,
  taken_on date not null,
  created_at timestamp with time zone not null
);

create table if not exists public.forum_config (
  id boolean not null,
  aberto boolean not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.forum_follows (
  topic_id uuid not null,
  user_id uuid not null,
  last_read_at timestamp with time zone not null,
  muted boolean not null
);

create table if not exists public.forum_posts (
  id uuid not null,
  topic_id uuid not null,
  body text not null,
  quoted_post_id uuid,
  author_id uuid not null,
  hidden boolean not null,
  hidden_reason text,
  created_at timestamp with time zone not null,
  edited_at timestamp with time zone,
  search_tsv tsvector generated always as (to_tsvector('pt_unaccent'::regconfig, COALESCE(body, ''::text))) stored
);

create table if not exists public.forum_profiles (
  user_id uuid not null,
  display_name text not null,
  municipality_code text,
  about text,
  rules_accepted_at timestamp with time zone,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.forum_reports (
  id uuid not null,
  topic_id uuid not null,
  post_id uuid,
  reason text not null,
  note text,
  reporter_id uuid,
  status text not null,
  decided_by uuid,
  decided_at timestamp with time zone,
  decision_note text,
  created_at timestamp with time zone not null
);

create table if not exists public.forum_thanks (
  id uuid not null,
  topic_id uuid not null,
  post_id uuid,
  user_id uuid not null,
  created_at timestamp with time zone not null
);

create table if not exists public.forum_topics (
  id uuid not null,
  space text not null,
  title text not null,
  body text not null,
  is_question boolean not null,
  solved_post_id uuid,
  region text,
  municipality_code text,
  pinned boolean not null,
  hidden boolean not null,
  hidden_reason text,
  author_id uuid,
  author_left boolean not null,
  reply_count integer not null,
  created_at timestamp with time zone not null,
  edited_at timestamp with time zone,
  last_activity_at timestamp with time zone not null,
  search_tsv tsvector generated always as ((setweight(to_tsvector('pt_unaccent'::regconfig, COALESCE(title, ''::text)), 'A'::"char") || setweight(to_tsvector('pt_unaccent'::regconfig, COALESCE(body, ''::text)), 'B'::"char"))) stored
);

create table if not exists public.literacy_progress (
  id uuid not null,
  child_id uuid not null,
  area text not null,
  module_id text not null,
  status text not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.methodologies (
  id uuid not null,
  slug text not null,
  name text not null,
  category text not null,
  short_description text not null,
  philosophy_summary text,
  intensity text not null,
  materials_cost text not null,
  age_min smallint not null,
  age_max smallint not null,
  ai_generation_style text not null,
  keywords text[] not null,
  sort_order smallint not null,
  is_active boolean not null,
  created_at timestamp with time zone not null
);

create table if not exists public.methodology_activities (
  id uuid not null,
  methodology_id uuid not null,
  discipline_key text not null,
  age_min smallint not null,
  age_max smallint not null,
  activity_title text not null,
  activity_description text not null,
  materials text[] not null,
  duration_minutes smallint,
  sort_order smallint not null,
  created_at timestamp with time zone not null
);

create table if not exists public.methodology_compatibility (
  methodology_a_id uuid not null,
  methodology_b_id uuid not null,
  compatibility text not null,
  notes text
);

create table if not exists public.methodology_principles (
  id uuid not null,
  methodology_id uuid not null,
  title text not null,
  description text not null,
  sort_order smallint not null,
  created_at timestamp with time zone not null
);

create table if not exists public.mission_completions (
  id uuid not null,
  mission_id uuid,
  child_id uuid not null,
  completed_at timestamp with time zone,
  reflection text,
  learned text,
  photo_url text,
  points_earned integer,
  template_mission_id text
);

create table if not exists public.mission_rewards (
  id uuid not null,
  family_id uuid not null,
  title text not null,
  description text,
  points_cost integer not null,
  emoji text,
  is_active boolean not null,
  created_at timestamp with time zone not null
);

create table if not exists public.municipalities (
  code text not null,
  name text not null,
  district text not null,
  lat double precision not null,
  lng double precision not null
);

create table if not exists public.nexseed_curriculum (
  id uuid not null,
  school_year text not null,
  discipline_key text not null,
  discipline_name text not null,
  area text,
  objective text not null,
  description text,
  activities jsonb,
  skills text[],
  difficulty text,
  source text,
  is_active boolean not null,
  created_at timestamp with time zone not null
);

create table if not exists public.para_ti_leituras_lidas (
  user_id uuid not null,
  family_id uuid not null,
  leitura_id text not null,
  lida_em timestamp with time zone not null
);

create table if not exists public.pilot_features (
  family_id uuid not null,
  feature text not null,
  created_at timestamp with time zone not null
);

create table if not exists public.program_enrollments (
  id uuid not null,
  family_id uuid not null,
  entered_at timestamp with time zone not null,
  status text not null,
  stripe_subscription_id text,
  coupon_removed_at timestamp with time zone,
  created_at timestamp with time zone not null
);

create table if not exists public.program_feedback (
  id uuid not null,
  family_id uuid not null,
  round smallint not null,
  answers jsonb not null,
  submitted_at timestamp with time zone not null,
  submitted_by uuid
);

create table if not exists public.projects (
  id uuid not null,
  family_id uuid not null,
  child_id uuid,
  title text not null,
  description text,
  status text,
  start_date date,
  end_date date,
  phases jsonb,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
);

create table if not exists public.reward_redemptions (
  id uuid not null,
  child_id uuid not null,
  reward_id uuid not null,
  points_spent integer not null,
  status text not null,
  requested_at timestamp with time zone not null,
  resolved_at timestamp with time zone,
  notes text
);

create table if not exists public.subscriptions (
  id uuid not null,
  family_id uuid not null,
  stripe_subscription_id text not null,
  status text not null,
  price_lookup_key text,
  tier smallint,
  "interval" text,
  current_period_end timestamp with time zone,
  cancel_at_period_end boolean not null,
  coupon text,
  updated_at timestamp with time zone not null
);

create table if not exists public.sunday_reminders_sent (
  family_id uuid not null,
  week_start date not null,
  sent_at timestamp with time zone not null
);

create table if not exists public.team_admins (
  user_id uuid not null,
  note text,
  created_at timestamp with time zone not null
);

create table if not exists public.user_spaces (
  user_id uuid not null,
  family_id uuid,
  spaces text[] not null,
  last_space text,
  created_at timestamp with time zone not null,
  updated_at timestamp with time zone not null
);

create table if not exists public.weekly_plan_items (
  id uuid not null,
  plan_id uuid not null,
  child_id uuid not null,
  day_of_week integer not null,
  time_slot text not null,
  discipline text not null,
  title text not null,
  description text,
  materials text[],
  is_friday_world boolean,
  sort_order integer,
  created_at timestamp with time zone,
  completed_at timestamp with time zone
);

create table if not exists public.weekly_plans (
  id uuid not null,
  family_id uuid not null,
  week_start date not null,
  child_interests jsonb,
  friday_activity text,
  notes text,
  status text,
  generated_at timestamp with time zone,
  sent_at timestamp with time zone,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  reading_theme text,
  version integer not null,
  weekly_content jsonb
);

create table if not exists public.world_missions (
  id uuid not null,
  family_id uuid not null,
  title text not null,
  description text,
  category text,
  points integer,
  is_template boolean,
  created_at timestamp with time zone
);

CREATE OR REPLACE FUNCTION public.accept_family_invite(p_family_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_email text;
  v_own uuid;
begin
  select email into v_email from auth.users where id = auth.uid();

  if not exists (
    select 1 from public.family_invites
    where family_id = p_family_id
      and lower(email) = lower(v_email)
      and status = 'pending'
  ) then
    raise exception 'Convite não encontrado ou já utilizado';
  end if;

  select id into v_own from public.families
  where user_id = auth.uid() and id <> p_family_id;

  if v_own is not null then
    if exists (select 1 from public.children where family_id = v_own)
       or exists (select 1 from public.weekly_plans where family_id = v_own)
       or exists (select 1 from public.activities where family_id = v_own)
       or exists (select 1 from public.calendar_events where family_id = v_own)
    then
      raise exception 'Esta conta já tem uma família com crianças ou planos. Para se juntar a outra família, fale connosco: não apagamos nada sem confirmar.'
        using errcode = 'P0001';
    end if;
    -- Família criada automaticamente e sem dados: sai, para não tapar a do convite
    delete from public.families where id = v_own;
  end if;

  insert into public.family_members (family_id, user_id, email, role)
  values (p_family_id, auth.uid(), v_email, 'member')
  on conflict (family_id, user_id)
  do update set email = excluded.email;

  update public.family_invites
  set status = 'accepted'
  where family_id = p_family_id and lower(email) = lower(v_email);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_funnel()
 RETURNS TABLE(registos integer, com_primeiro_plano integer, mediana_horas numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_team_admin() THEN RAISE EXCEPTION 'forbidden'; END IF;

  RETURN QUERY
  WITH first_plan AS (
    SELECT family_id, min(created_at) AS first_at
    FROM public.analytics_events
    WHERE event = 'plan_generated' AND family_id IS NOT NULL
    GROUP BY family_id
  )
  SELECT
    (SELECT count(*) FROM public.families)::int,
    (SELECT count(*) FROM first_plan)::int,
    (SELECT round(
        percentile_cont(0.5) WITHIN GROUP (
          ORDER BY extract(epoch FROM (fp.first_at - f.created_at)) / 3600.0
        )::numeric, 1)
     FROM first_plan fp
     JOIN public.families f ON f.id = fp.family_id);
END;
$function$
;

CREATE OR REPLACE FUNCTION public.admin_weekly_metrics(p_weeks integer DEFAULT 8)
 RETURNS TABLE(week_start date, active_families integer, plans_generated integer, plans_viewed_midweek integer, plan_edit_rate numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.is_team_admin() THEN RAISE EXCEPTION 'forbidden'; END IF;

  RETURN QUERY
  WITH weeks AS (
    SELECT generate_series(
      (date_trunc('week', now()) - make_interval(weeks => p_weeks - 1))::date,
      date_trunc('week', now())::date,
      interval '1 week'
    )::date AS wk
  ),
  ev AS (
    SELECT
      date_trunc('week', created_at)::date AS wk,
      event,
      family_id,
      props->>'day_of_week' AS dow
    FROM public.analytics_events
    WHERE created_at >= date_trunc('week', now()) - make_interval(weeks => p_weeks - 1)
  )
  SELECT
    w.wk,
    count(DISTINCT e.family_id)::int AS active_families,
    count(*) FILTER (WHERE e.event = 'plan_generated')::int AS plans_generated,
    count(*) FILTER (WHERE e.event = 'plan_viewed' AND e.dow IN ('2','3','4'))::int AS plans_viewed_midweek,
    round(
      count(DISTINCT e.family_id) FILTER (WHERE e.event = 'plan_edited')::numeric
      / nullif(count(DISTINCT e.family_id) FILTER (WHERE e.event = 'plan_generated'), 0)
    , 2) AS plan_edit_rate
  FROM weeks w
  LEFT JOIN ev e ON e.wk = w.wk
  GROUP BY w.wk
  ORDER BY w.wk;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.ai_quota_take(p_limit integer DEFAULT 300)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_family uuid := public.my_family_id();
  v_day date := (now() at time zone 'Europe/Lisbon')::date;
  v_calls integer;
begin
  if v_family is null then
    return jsonb_build_object('ok', false, 'reason', 'sem_familia');
  end if;
  insert into public.ai_usage as u (family_id, day, calls)
  values (v_family, v_day, 1)
  on conflict (family_id, day) do update set calls = u.calls + 1
  returning calls into v_calls;
  if v_calls > greatest(p_limit, 1) then
    return jsonb_build_object('ok', false, 'reason', 'limite_diario', 'calls', v_calls, 'limit', p_limit);
  end if;
  return jsonb_build_object('ok', true, 'calls', v_calls, 'limit', p_limit);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.bump_trigger_counter(p_key text)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$
  INSERT INTO public.feedback_trigger_state (user_id, key, counter)
  VALUES (auth.uid(), p_key, 1)
  ON CONFLICT (user_id, key) DO UPDATE
    SET counter = public.feedback_trigger_state.counter + 1,
        updated_at = now()
  RETURNING counter;
$function$
;

CREATE OR REPLACE FUNCTION public.calendar_feed_hit(p_hash text)
 RETURNS TABLE(feed_id uuid, family_id uuid, include_study_days boolean, show_child_names boolean, limited boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  f public.calendar_feeds%rowtype;
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then return; end if;
  select * into f from public.calendar_feeds c where c.token_hash = p_hash and c.revoked_at is null;
  if not found then return; end if;
  -- quem criou o endereço ainda é da família (responsável ou membro)?
  if not exists (select 1 from public.families x where x.id = f.family_id and x.user_id = f.user_id)
     and not exists (select 1 from public.family_members m where m.family_id = f.family_id and m.user_id = f.user_id) then
    return;
  end if;
  if f.access_window_start is null or f.access_window_start < now() - interval '1 hour' then
    update public.calendar_feeds set access_window_start = now(), access_count = 1, last_access_at = now() where id = f.id;
    f.access_count := 1;
  else
    update public.calendar_feeds set access_count = access_count + 1, last_access_at = now() where id = f.id;
    f.access_count := f.access_count + 1;
  end if;
  return query select f.id, f.family_id, f.include_study_days, f.show_child_names, f.access_count > 60;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.calendar_feeds_before_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at then
    raise exception 'endereço desligado' using errcode = '42501';
  end if;
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.community_events_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  new.submitted_by := old.submitted_by;
  if not public.is_team_admin() then
    new.status := case when new.status = 'cancelado' then 'cancelado' else 'pendente' end;
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.rejection_reason := null;
  elsif new.status is distinct from old.status then
    new.reviewed_by := auth.uid();
    new.reviewed_at := now();
    if new.status <> 'recusado' then
      new.rejection_reason := null;
    end if;
  end if;
  return new;
end
$function$
;

CREATE OR REPLACE FUNCTION public.family_plan()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case
    when (select auth.uid()) is null then 'comunidade'
    when not coalesce((select billing_enabled from public.app_config where id), false) then 'familia'
    when exists (
      select 1 from public.subscriptions s
      where s.family_id = public.my_family_id()
        and s.status in ('active', 'trialing', 'past_due')
    ) then 'familia'
    when exists (
      select 1 from public.families f
      where f.id = public.my_family_id() and now() < f.created_at + make_interval(days => public.trial_days())
    ) then 'familia'
    else 'comunidade'
  end;
$function$
;

CREATE OR REPLACE FUNCTION public.fin_feedback_answers_valid(p_instrument text, a jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  allowed text[];
  k text;
  opt_text constant integer := 300;
begin
  if a is null or jsonb_typeof(a) <> 'object' then return false; end if;
  allowed := case p_instrument
    when 'I1' then array['envolvimento', 'duracao', 'momento']
    when 'I2' then array['motivo', 'outra_texto']
    when 'I3' then array['papel', 'notebooklm', 'dificuldade', 'fora', 'fora_texto', 'mealheiros']
    when 'I4' then array['desapontado', 'sozinha', 'falta', 'nivel_errado']
    else null end;
  if allowed is null then return false; end if;
  for k in select jsonb_object_keys(a) loop
    if not (k = any (allowed)) then return false; end if;
    -- todos os valores são texto
    if jsonb_typeof(a->k) <> 'string' then return false; end if;
  end loop;
  if p_instrument = 'I1' then
    return coalesce(a->>'envolvimento', '') in ('pouco', 'foi_indo', 'muito')
       and coalesce(a->>'duracao', '') in ('curta', 'certa', 'longa')
       and char_length(coalesce(a->>'momento', '')) <= opt_text;
  elsif p_instrument = 'I2' then
    return coalesce(a->>'motivo', '') in ('tempo', 'notebooklm', 'crianca', 'nao_percebi', 'ainda_vamos', 'outra')
       and char_length(coalesce(a->>'outra_texto', '')) <= opt_text;
  elsif p_instrument = 'I3' then
    return coalesce(a->>'papel', '') in ('1', '2', '3', '4', '5')
       and coalesce(a->>'notebooklm', '') in ('facil', 'algum_trabalho', 'nao_consegui')
       and coalesce(a->>'dificuldade', '') in ('faceis', 'certas', 'dificeis')
       and coalesce(a->>'fora', '') in ('sim', 'ainda_nao')
       and char_length(coalesce(a->>'fora_texto', '')) <= opt_text
       and coalesce(a->>'mealheiros', '') in ('todas', 'as_vezes', 'ainda_nao', 'nao_usamos');
  else
    return coalesce(a->>'desapontado', '') in ('muito', 'pouco', 'indiferente')
       and coalesce(a->>'sozinha', '') in ('sim', 'talvez', 'nao')
       and char_length(btrim(coalesce(a->>'falta', ''))) between 3 and 1000
       and char_length(coalesce(a->>'nivel_errado', '')) <= 1000;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.fin_note_discard(p_lesson uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  insert into public.fin_lesson_discards (tier, discovery_mode)
  select l.tier, l.discovery_mode from public.fin_lessons l
  where l.id = p_lesson and l.family_id = public.my_family_id()
    and l.status = 'por_dar' and l.source = 'app';
$function$
;

CREATE OR REPLACE FUNCTION public.fin_usage_metrics()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object(
    'por_escalao', coalesce((
      select jsonb_agg(row_to_json(t) order by t.tier) from (
        select l.tier,
          count(*) filter (where l.source = 'app') as geradas,
          count(*) filter (where l.source = 'app' and l.status = 'dada') as dadas,
          round(avg(l.given_on - l.created_at::date) filter (where l.source = 'app' and l.status = 'dada' and l.given_on is not null), 1) as dias_ate_dar,
          round(coalesce((select count(*) from public.fin_signals s join public.fin_lessons x on x.id = s.lesson_id
                          where s.status = 'confirmado' and x.tier is not distinct from l.tier and x.status = 'dada'), 0)::numeric
                / nullif(count(*) filter (where l.status = 'dada'), 0), 2) as vi_isto_por_aula,
          (select count(*) from public.fin_lesson_discards d where d.tier is not distinct from l.tier) as apagadas_por_dar,
          count(distinct l.family_id) as familias
        from public.fin_lessons l group by l.tier
      ) t), '[]'::jsonb),
    'por_modo', coalesce((
      select jsonb_agg(row_to_json(m) order by m.modo) from (
        select coalesce(l.discovery_mode, 'sem modo') as modo,
          count(*) filter (where l.source = 'app') as geradas,
          count(*) filter (where l.status = 'dada') as dadas
        from public.fin_lessons l group by 1
      ) m), '[]'::jsonb),
    'inqueritos', coalesce((
      select jsonb_object_agg(i.instrument, jsonb_build_object('mostrados', i.mostrados, 'respondidos', i.respondidos)) from (
        select x.instrument,
          (select count(*) from public.fin_feedback_state s where split_part(s.key, ':', 1) = x.instrument) as mostrados,
          (select count(*) from public.fin_feedback_responses r where r.instrument = x.instrument) as respondidos
        from (values ('I1'), ('I2'), ('I3'), ('I4')) as x(instrument)
      ) i), '{}'::jsonb)
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_after_write()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_topic uuid;
begin
  if tg_table_name = 'forum_topics' then v_topic := new.id; else v_topic := new.topic_id; end if;
  if new.author_id is not null then
    insert into public.forum_follows (topic_id, user_id, last_read_at)
    values (v_topic, new.author_id, now())
    on conflict (topic_id, user_id) do update set last_read_at = now();
  end if;
  if tg_table_name = 'forum_posts' then
    update public.forum_topics
       set reply_count = (select count(*) from public.forum_posts where topic_id = v_topic and not hidden),
           last_activity_at = now()
     where id = v_topic;
  end if;
  return null;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_can_use()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null
     and (public.is_team_admin() or coalesce((select aberto from public.forum_config where id), false));
$function$
;

CREATE OR REPLACE FUNCTION public.forum_daily_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_day_start timestamptz := date_trunc('day', now() at time zone 'Europe/Lisbon') at time zone 'Europe/Lisbon';
  v_count integer;
begin
  if public.is_team_admin() then return new; end if;
  select (select count(*) from public.forum_topics where author_id = new.author_id and created_at >= v_day_start)
       + (select count(*) from public.forum_posts where author_id = new.author_id and created_at >= v_day_start)
    into v_count;
  if v_count >= 20 then
    raise exception 'limite_diario' using hint = 'Chegaste ao limite de mensagens de hoje no Fórum. Amanhã há mais.';
  end if;
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_has_profile()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.forum_profiles
    where user_id = (select auth.uid()) and rules_accepted_at is not null
  );
$function$
;

CREATE OR REPLACE FUNCTION public.forum_moderate(p_report_id uuid, p_action text, p_note text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  r public.forum_reports;
begin
  if not public.is_team_admin() then raise exception 'forbidden'; end if;
  if p_action not in ('manter', 'esconder') then raise exception 'ação inválida'; end if;
  select * into r from public.forum_reports where id = p_report_id;
  if not found then raise exception 'aviso não encontrado'; end if;
  update public.forum_reports
     set status = case when p_action = 'manter' then 'mantido' else 'escondido' end,
         decided_by = auth.uid(), decided_at = now(), decision_note = left(p_note, 300)
   where topic_id = r.topic_id and post_id is not distinct from r.post_id and status = 'pendente';
  if r.post_id is null then
    update public.forum_topics
       set hidden = (p_action = 'esconder'),
           hidden_reason = case when p_action = 'esconder' then coalesce(nullif(btrim(p_note), ''), 'Não segue as regras do Fórum.') end
     where id = r.topic_id;
  else
    update public.forum_posts
       set hidden = (p_action = 'esconder'),
           hidden_reason = case when p_action = 'esconder' then coalesce(nullif(btrim(p_note), ''), 'Não segue as regras do Fórum.') end
     where id = r.post_id;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_posts_before_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.body is distinct from old.body then
    new.edited_at := now();
    if new.hidden and not exists (select 1 from public.forum_reports r
                                  where r.post_id = new.id and r.status = 'pendente') then
      insert into public.forum_reports (topic_id, post_id, reason, note, reporter_id)
      values (new.topic_id, new.id, 'revisao', 'O autor editou a mensagem escondida e pede para voltar.', new.author_id);
    end if;
  end if;
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_posts_recount()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_topic uuid := coalesce(new.topic_id, old.topic_id);
begin
  update public.forum_topics
     set reply_count = (select count(*) from public.forum_posts where topic_id = v_topic and not hidden)
   where id = v_topic;
  return null;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_reports_after_insert()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_families integer;
begin
  if new.reason = 'revisao' then return null; end if;
  select count(distinct coalesce(
           (select f.id from public.families f where f.user_id = r.reporter_id limit 1),
           (select m.family_id from public.family_members m where m.user_id = r.reporter_id limit 1)))
    into v_families
    from public.forum_reports r
   where r.topic_id = new.topic_id
     and r.post_id is not distinct from new.post_id
     and r.status = 'pendente' and r.reason <> 'revisao';
  if new.reason = 'crianca' or v_families >= 2 then
    if new.post_id is null then
      update public.forum_topics set hidden = true, hidden_reason = 'Em revisão pela equipa.' where id = new.topic_id;
    else
      update public.forum_posts set hidden = true, hidden_reason = 'Em revisão pela equipa.' where id = new.post_id;
    end if;
  end if;
  return null;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_search(p_query text, p_limit integer DEFAULT 20, p_offset integer DEFAULT 0)
 RETURNS TABLE(topic_id uuid, space text, title text, snippet text, matched_in text, rank real, last_activity_at timestamp with time zone, total bigint)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  q tsquery;
begin
  if p_query is null or char_length(btrim(p_query)) < 2 or char_length(p_query) > 200 then return; end if;
  q := websearch_to_tsquery('public.pt_unaccent'::regconfig, p_query);
  if q is null or q::text = '' then return; end if;
  return query
  with hits as (
    select t.id, t.space, t.title, t.body as texto, 'conversa'::text as onde, ts_rank(t.search_tsv, q)::real as r, t.last_activity_at
      from public.forum_topics t
     where t.search_tsv @@ q
    union all
    select t.id, t.space, t.title, p.body, 'resposta', (ts_rank(p.search_tsv, q) * 0.8)::real, t.last_activity_at
      from public.forum_posts p join public.forum_topics t on t.id = p.topic_id
     where p.search_tsv @@ q
  ), best as (
    select distinct on (h.id) h.* from hits h order by h.id, h.r desc
  )
  select b.id, b.space, b.title,
         ts_headline('public.pt_unaccent'::regconfig, left(b.texto, 3000), q,
                     'MaxWords=24, MinWords=8, MaxFragments=1, StartSel=«, StopSel=»'),
         b.onde, b.r, b.last_activity_at, count(*) over ()
    from best b
   order by b.r desc, b.last_activity_at desc
   limit least(greatest(coalesce(p_limit, 20), 1), 50) offset greatest(coalesce(p_offset, 0), 0);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_set_open(p_aberto boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden'; end if;
  update public.forum_config set aberto = coalesce(p_aberto, false), updated_at = now() where id;
  return coalesce(p_aberto, false);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_set_pinned(p_topic_id uuid, p_pinned boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden'; end if;
  update public.forum_topics set pinned = coalesce(p_pinned, false) where id = p_topic_id;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_similar(p_title text)
 RETURNS TABLE(topic_id uuid, space text, title text, reply_count integer, score real)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  with q as (
    select public.forum_unaccent(lower(btrim(p_title))) as t,
           websearch_to_tsquery('public.pt_unaccent'::regconfig, replace(btrim(p_title), ' ', ' or ')) as ts
  )
  select f.id, f.space, f.title, f.reply_count,
         greatest(extensions.word_similarity(q.t, public.forum_unaccent(lower(f.title))),
                  ts_rank(f.search_tsv, q.ts))::real as score
    from public.forum_topics f, q
   where char_length(coalesce(p_title, '')) between 8 and 100
     and not f.hidden
     and (extensions.word_similarity(q.t, public.forum_unaccent(lower(f.title))) >= 0.35 or f.search_tsv @@ q.ts)
   order by score desc, f.last_activity_at desc
   limit 3;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_team_ids()
 RETURNS uuid[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when public.forum_can_use()
    then coalesce((select array_agg(user_id) from public.team_admins), array[]::uuid[])
    else array[]::uuid[] end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_topics_after_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- Conta apagada e ninguém mais respondeu: a conversa sai
  if old.author_id is not null and new.author_id is null then
    if not exists (select 1 from public.forum_posts p
                   where p.topic_id = new.id and p.author_id <> old.author_id) then
      delete from public.forum_topics where id = new.id;
    end if;
    return null;
  end if;
  if new.hidden and new.body is distinct from old.body
     and not exists (select 1 from public.forum_reports r
                     where r.topic_id = new.id and r.post_id is null and r.status = 'pendente') then
    insert into public.forum_reports (topic_id, post_id, reason, note, reporter_id)
    values (new.id, null, 'revisao', 'O autor editou a mensagem escondida e pede para voltar.', new.author_id);
  end if;
  return null;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_topics_before_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  -- Conta apagada: a conversa fica sem texto e marcada como "saiu"
  if old.author_id is not null and new.author_id is null then
    new.body := '';
    new.author_left := true;
    new.is_question := false;
    return new;
  end if;
  if new.solved_post_id is not null and new.solved_post_id is distinct from old.solved_post_id
     and not exists (select 1 from public.forum_posts where id = new.solved_post_id and topic_id = new.id) then
    raise exception 'a resposta não é desta conversa';
  end if;
  if new.title is distinct from old.title or new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_unaccent(t text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE PARALLEL SAFE
 SET search_path TO ''
AS $function$
  select extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, ''));
$function$
;

CREATE OR REPLACE FUNCTION public.forum_unread_count()
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when not public.forum_can_use() then 0 else (
    select count(*)::integer
      from public.forum_follows f
     where f.user_id = (select auth.uid()) and not f.muted
       and exists (select 1 from public.forum_posts p
                    where p.topic_id = f.topic_id and p.created_at > f.last_read_at
                      and p.author_id <> (select auth.uid()) and not p.hidden)
  ) end;
$function$
;

CREATE OR REPLACE FUNCTION public.forum_unread_count_for(p_user uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case
    when not (coalesce((select aberto from public.forum_config where id), false)
              or exists (select 1 from public.team_admins a where a.user_id = p_user)) then 0
    else (
      select count(*)::integer from public.forum_follows f
       where f.user_id = p_user and not f.muted
         and exists (select 1 from public.forum_posts p
                      where p.topic_id = f.topic_id and p.created_at > f.last_read_at
                        and p.author_id <> p_user and not p.hidden)
    ) end;
$function$
;

CREATE OR REPLACE FUNCTION public.funnel_metrics(p_days integer DEFAULT 90)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return (
    with f as (
      select fa.id, fa.created_at,
        exists (select 1 from public.children c where c.family_id = fa.id) as criancas,
        (select min(coalesce(w.generated_at, w.created_at)) from public.weekly_plans w where w.family_id = fa.id) as primeiro_plano,
        coalesce((select t.generations from public.family_trials t where t.family_id = fa.id), 0) > 1
          or exists (select 1 from public.weekly_plans w where w.family_id = fa.id and w.version > 1) as regenerou,
        exists (select 1 from public.child_manuals m where m.family_id = fa.id) as manual,
        (select count(distinct w.week_start) from public.weekly_plans w where w.family_id = fa.id) > 1 as outra_semana,
        exists (select 1 from public.subscriptions s where s.family_id = fa.id and s.status in ('active', 'trialing', 'past_due')) as familia
      from public.families fa
      where fa.created_at > now() - make_interval(days => greatest(coalesce(p_days, 90), 1))
    )
    select jsonb_build_object(
      'dias', greatest(coalesce(p_days, 90), 1),
      'contas', count(*),
      'criancas', count(*) filter (where criancas),
      'primeiro_plano', count(primeiro_plano),
      'regeneracoes', count(*) filter (where regenerou),
      'manual', count(*) filter (where manual),
      'outra_semana', count(*) filter (where outra_semana),
      'familia', count(*) filter (where familia),
      'mediana_minutos_ate_1o_plano', (select percentile_cont(0.5) within group (order by extract(epoch from (primeiro_plano - created_at)) / 60) from f where primeiro_plano is not null),
      'ate_10_minutos', count(*) filter (where primeiro_plano is not null and primeiro_plano - created_at <= interval '10 minutes')
    ) from f
  );
end;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_new_user_family()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_invited uuid := nullif(new.raw_user_meta_data->>'family_id', '')::uuid;
begin
  if v_invited is not null and exists (
    select 1 from public.family_invites i
    where i.family_id = v_invited
      and lower(i.email) = lower(new.email)
      and i.status = 'pending'
  ) then
    return new;  -- junta-se à família que o convidou em accept_family_invite
  end if;

  insert into public.families (user_id, name, email)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'family_name', ''), split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (user_id) do nothing;
  return new;
exception
  when invalid_text_representation then
    -- family_id nos metadados que não é um uuid: segue o caminho normal
    insert into public.families (user_id, name, email)
    values (new.id, split_part(new.email, '@', 1), new.email)
    on conflict (user_id) do nothing;
    return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.has_feature(p_feature text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null
     and (public.family_plan() = 'familia'
          or p_feature = any(coalesce((select free_features from public.app_config where id), array[]::text[])));
$function$
;

CREATE OR REPLACE FUNCTION public.is_team_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.team_admins WHERE user_id = auth.uid());
$function$
;

CREATE OR REPLACE FUNCTION public.my_family_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT COALESCE(
    (SELECT id FROM public.families WHERE user_id = auth.uid() LIMIT 1),
    (SELECT family_id FROM public.family_members WHERE user_id = auth.uid() LIMIT 1)
  )
$function$
;

CREATE OR REPLACE FUNCTION public.my_last_survey_at()
 RETURNS timestamp with time zone
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select greatest(
    (select max(s.created_at) from public.feedback_submissions s where s.user_id = (select auth.uid()) and s.instrument <> 'D'),
    (select max(p.submitted_at) from public.program_feedback p where p.submitted_by = (select auth.uid())),
    (select max(f.shown_at) from public.fin_feedback_state f where f.user_id = (select auth.uid()))
  );
$function$
;

CREATE OR REPLACE FUNCTION public.program_answers_valid(p_round integer, a jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  allowed text[] := case when p_round = 3
    then array['q1', 'q2', 'q3', 'q4', 'q5_continuar', 'q5_porque']
    else array['q1', 'q2', 'q3', 'q4', 'q5'] end;
  k text;
  n integer;
begin
  if p_round is null or p_round not between 1 and 3 then return false; end if;
  if a is null or jsonb_typeof(a) <> 'object' then return false; end if;
  for k in select jsonb_object_keys(a) loop
    if not (k = any (allowed)) then return false; end if;
  end loop;
  -- 1. Poupou tempo?
  if coalesce(a->>'q1', '') not in ('nada', 'um_pouco', 'bastante', 'muito') then return false; end if;
  -- 2. Mais útil: 1 ou 2 opções da lista, sem repetir
  if coalesce(jsonb_typeof(a->'q2'), '') <> 'array' then return false; end if;
  n := jsonb_array_length(a->'q2');
  if n not between 1 and 2 then return false; end if;
  if exists (
    select 1 from jsonb_array_elements(a->'q2') e
    where jsonb_typeof(e) <> 'string'
       or (e #>> '{}') not in ('plano_semanal', 'rumo_do_ano', 'diario', 'portefolio_relatorios', 'financinhas', 'comunidade_agenda', 'outra')
  ) then return false; end if;
  if (select count(distinct e) from jsonb_array_elements_text(a->'q2') e) <> n then return false; end if;
  -- 3. Recomendação 0 a 10 (inteiro)
  if coalesce(jsonb_typeof(a->'q3'), '') <> 'number' then return false; end if;
  if (a->>'q3')::numeric not between 0 and 10 or (a->>'q3')::numeric <> trunc((a->>'q3')::numeric) then return false; end if;
  -- 4. Uma coisa a mudar: obrigatória, 10 a 1000 caracteres
  if coalesce(jsonb_typeof(a->'q4'), '') <> 'string' or char_length(btrim(a->>'q4')) not between 10 and 1000 then return false; end if;
  -- 5.
  if p_round = 3 then
    if coalesce(a->>'q5_continuar', '') not in ('sim', 'ainda_nao_sei', 'nao') then return false; end if;
    if a ? 'q5_porque' and (jsonb_typeof(a->'q5_porque') <> 'string' or char_length(a->>'q5_porque') > 1000) then return false; end if;
  else
    if a ? 'q5' and (jsonb_typeof(a->'q5') <> 'string' or char_length(a->>'q5') > 2000) then return false; end if;
  end if;
  return true;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.program_family_code(p_family uuid)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select 'P-' || upper(substr(encode(sha256(convert_to(p_family::text, 'UTF8')), 'hex'), 1, 6));
$function$
;

CREATE OR REPLACE FUNCTION public.program_round_opens_at(p_entered timestamp with time zone, p_round integer)
 RETURNS timestamp with time zone
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  select p_entered + make_interval(months => p_round) - interval '5 days';
$function$
;

CREATE OR REPLACE FUNCTION public.remove_family_member(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.families
    WHERE id = public.my_family_id() AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Apenas o responsável da família pode remover membros';
  END IF;

  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Não podes remover-te a ti próprio';
  END IF;

  DELETE FROM public.family_members
  WHERE family_id = public.my_family_id() AND user_id = p_user_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.retention_candidates(p_months integer DEFAULT 9)
 RETURNS TABLE(codigo text, ultima_atividade timestamp with time zone, meses_sem_atividade numeric, fotos integer, aviso_em date, fotos_apagadas_em date)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  billing boolean := coalesce((select billing_enabled from public.app_config where id), false);
begin
  if not public.is_team_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
  with adults as (
    select f.id as family_id, f.user_id from public.families f
    union
    select m.family_id, m.user_id from public.family_members m
  ), last as (
    select f.id as family_id, f.created_at,
      greatest(
        (select max(u.last_sign_in_at) from adults a join auth.users u on u.id = a.user_id where a.family_id = f.id),
        (select max(e.created_at) from public.analytics_events e where e.family_id = f.id and e.event = 'session_start'),
        (select max(x.created_at) from public.activities x where x.family_id = f.id),
        (select max(coalesce(w.generated_at, w.created_at)) from public.weekly_plans w where w.family_id = f.id),
        f.created_at
      ) as ultima
    from public.families f
    where not billing or not exists (
      select 1 from public.subscriptions s where s.family_id = f.id and s.status in ('active', 'trialing', 'past_due'))
  )
  select public.program_family_code(l.family_id),
         l.ultima,
         round((extract(epoch from (now() - l.ultima)) / 2629800)::numeric, 1),
         coalesce((select sum(coalesce(array_length(x.photos, 1), 0)) from public.activities x where x.family_id = l.family_id), 0)::integer,
         (l.ultima + make_interval(months => greatest(coalesce(p_months, 9), 1)))::date,
         (l.ultima + make_interval(months => greatest(coalesce(p_months, 9), 1)) + interval '30 days')::date
    from last l
   where l.ultima < now() - make_interval(months => greatest(coalesce(p_months, 9), 1))
   order by l.ultima;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.set_financinhas_enabled(p_on boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_family uuid := public.my_family_id();
begin
  if v_family is null or p_on is null then
    raise exception 'Sem família associada a esta conta.';
  end if;
  update public.families set financinhas_enabled = p_on where id = v_family;
  return p_on;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.set_plan_item_titles(p_changes jsonb)
 RETURNS integer
 LANGUAGE sql
 SET search_path TO ''
AS $function$
  with c as (
    select (x->>'id')::uuid as id, left(x->>'title', 300) as title
    from jsonb_array_elements(coalesce(p_changes, '[]'::jsonb)) x
    where jsonb_typeof(p_changes) = 'array'
    limit 200
  ), u as (
    update public.weekly_plan_items w set title = c.title
    from c where w.id = c.id and c.title is not null and length(c.title) > 0
    returning 1
  )
  select count(*)::integer from u;
$function$
;

CREATE OR REPLACE FUNCTION public.trial_days()
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select 7 $function$
;

CREATE OR REPLACE FUNCTION public.trial_max_generations()
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select 20 $function$
;

CREATE OR REPLACE FUNCTION public.trial_take(p_week date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  fam uuid := public.my_family_id();
  created timestamptz;
  billing boolean := coalesce((select billing_enabled from public.app_config where id), false);
  paid boolean;
  in_trial boolean;
  t public.family_trials%rowtype;
begin
  if (select auth.uid()) is null or fam is null then return jsonb_build_object('ok', false, 'reason', 'sem_familia'); end if;
  if p_week is null or extract(isodow from p_week) <> 1 then return jsonb_build_object('ok', false, 'reason', 'semana'); end if;
  select f.created_at into created from public.families f where f.id = fam;
  in_trial := now() < coalesce(created, now()) + make_interval(days => public.trial_days());
  paid := exists (select 1 from public.subscriptions s where s.family_id = fam and s.status in ('active', 'trialing', 'past_due'));

  insert into public.family_trials (family_id, started_at) values (fam, coalesce(created, now()))
  on conflict (family_id) do nothing;
  select * into t from public.family_trials where family_id = fam for update;

  if in_trial and t.trial_week is null then
    update public.family_trials set trial_week = p_week where family_id = fam;
    t.trial_week := p_week;
  end if;

  -- Travas: só com a faturação ligada e sem o Família pago
  if billing and not paid then
    if not in_trial then
      -- Comunidade: o plano da semana de experiência fica visível; gerar outra pede o Família
      return jsonb_build_object('ok', false, 'reason', 'familia', 'trial', false);
    end if;
    if p_week <> t.trial_week then
      return jsonb_build_object('ok', false, 'reason', 'familia', 'trial', true);
    end if;
    if t.generations >= public.trial_max_generations() then
      return jsonb_build_object('ok', false, 'reason', 'limite', 'generations', t.generations);
    end if;
  end if;

  update public.family_trials set generations = generations + 1, updated_at = now() where family_id = fam
  returning generations into t.generations;
  return jsonb_build_object('ok', true, 'trial', in_trial, 'generations', t.generations, 'trial_week', t.trial_week);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.usage_take(p_kind text, p_limit integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_family uuid := public.my_family_id();
  v_day date := (now() at time zone 'Europe/Lisbon')::date;
  v_calls integer;
begin
  if v_family is null then
    return jsonb_build_object('ok', false, 'reason', 'sem_familia');
  end if;
  if p_kind is null or p_kind !~ '^[a-z_]{1,40}$' then
    raise exception 'tipo inválido';
  end if;
  insert into public.family_usage as u (family_id, day, kind, calls)
  values (v_family, v_day, p_kind, 1)
  on conflict (family_id, day, kind) do update set calls = u.calls + 1
  returning calls into v_calls;
  if v_calls > greatest(p_limit, 1) then
    return jsonb_build_object('ok', false, 'reason', 'limite_diario', 'calls', v_calls, 'limit', p_limit);
  end if;
  return jsonb_build_object('ok', true, 'calls', v_calls, 'limit', p_limit);
end;
$function$
;

alter table public.activities alter column extra_disciplines set default '{}'::text[];

alter table public.activities alter column id set default extensions.uuid_generate_v4();

alter table public.activities alter column photos set default '{}'::text[];

alter table public.activities alter column is_public set default false;

alter table public.activities alter column created_at set default now();

alter table public.activities alter column updated_at set default now();

alter table public.ai_usage alter column day set default ((now() AT TIME ZONE 'Europe/Lisbon'::text))::date;

alter table public.ai_usage alter column calls set default 0;

alter table public.analytics_events alter column created_at set default now();

alter table public.analytics_events alter column id set default gen_random_uuid();

alter table public.analytics_events alter column user_id set default auth.uid();

alter table public.analytics_events alter column props set default '{}'::jsonb;

alter table public.app_config alter column billing_enabled set default false;

alter table public.app_config alter column free_features set default ARRAY[]::text[];

alter table public.app_config alter column calendar_sync_open set default false;

alter table public.app_config alter column retention_enabled set default false;

alter table public.app_config alter column id set default true;

alter table public.app_config alter column updated_at set default now();

alter table public.billing_customers alter column created_at set default now();

alter table public.billing_events alter column id set default gen_random_uuid();

alter table public.billing_events alter column received_at set default now();

alter table public.calendar_events alter column created_at set default now();

alter table public.calendar_events alter column id set default gen_random_uuid();

alter table public.calendar_events alter column type set default 'evento'::text;

alter table public.calendar_feeds alter column id set default gen_random_uuid();

alter table public.calendar_feeds alter column access_count set default 0;

alter table public.calendar_feeds alter column created_at set default now();

alter table public.calendar_feeds alter column show_child_names set default false;

alter table public.calendar_feeds alter column include_study_days set default false;

alter table public.calendar_feeds alter column user_id set default auth.uid();

alter table public.child_content_progress alter column id set default gen_random_uuid();

alter table public.child_content_progress alter column status set default 'a_aprender'::text;

alter table public.child_content_progress alter column review_count set default 0;

alter table public.child_content_progress alter column updated_at set default now();

alter table public.child_content_progress alter column created_at set default now();

alter table public.child_manuals alter column created_at set default now();

alter table public.child_manuals alter column updated_at set default now();

alter table public.child_manuals alter column id set default gen_random_uuid();

alter table public.child_manuals alter column entries set default '[]'::jsonb;

alter table public.child_manuals alter column start_date set default CURRENT_DATE;

alter table public.child_milestones alter column id set default gen_random_uuid();

alter table public.child_milestones alter column category set default 'geral'::text;

alter table public.child_milestones alter column created_at set default now();

alter table public.children alter column interests set default '{}'::text[];

alter table public.children alter column updated_at set default now();

alter table public.children alter column id set default extensions.uuid_generate_v4();

alter table public.children alter column created_at set default now();

alter table public.community_events alter column recurrence set default 'none'::text;

alter table public.community_events alter column updated_at set default now();

alter table public.community_events alter column created_at set default now();

alter table public.community_events alter column submitted_by set default auth.uid();

alter table public.community_events alter column status set default 'pendente'::text;

alter table public.community_events alter column source set default 'manual'::text;

alter table public.community_events alter column all_day set default false;

alter table public.community_events alter column kind set default 'evento'::text;

alter table public.community_events alter column id set default gen_random_uuid();

alter table public.curriculum_contents alter column created_at set default now();

alter table public.curriculum_contents alter column id set default gen_random_uuid();

alter table public.curriculum_contents alter column sort_order set default 0;

alter table public.curriculum_coverage alter column id set default gen_random_uuid();

alter table public.curriculum_coverage alter column created_at set default now();

alter table public.curriculum_coverage alter column source set default 'ai'::text;

alter table public.curriculum_disciplines alter column id set default gen_random_uuid();

alter table public.curriculum_disciplines alter column objectives set default '[]'::jsonb;

alter table public.curriculum_disciplines alter column created_at set default now();

alter table public.extracurricular_activities alter column travel_time_minutes set default 0;

alter table public.extracurricular_activities alter column is_active set default true;

alter table public.extracurricular_activities alter column id set default gen_random_uuid();

alter table public.extracurricular_activities alter column created_at set default now();

alter table public.families alter column onboarding_step set default 0;

alter table public.families alter column financinhas_enabled set default false;

alter table public.families alter column created_at set default now();

alter table public.families alter column id set default extensions.uuid_generate_v4();

alter table public.family_calendars alter column breaks set default '[]'::jsonb;

alter table public.family_calendars alter column review_weeks set default true;

alter table public.family_calendars alter column updated_at set default now();

alter table public.family_event_settings alter column updated_at set default now();

alter table public.family_event_settings alter column preferences set default '{}'::jsonb;

alter table public.family_invites alter column status set default 'pending'::text;

alter table public.family_invites alter column created_at set default now();

alter table public.family_invites alter column id set default gen_random_uuid();

alter table public.family_members alter column role set default 'member'::text;

alter table public.family_members alter column id set default gen_random_uuid();

alter table public.family_members alter column joined_at set default now();

alter table public.family_methodologies alter column priority set default 1;

alter table public.family_methodologies alter column selected_at set default now();

alter table public.family_notification_prefs alter column updated_at set default now();

alter table public.family_notification_prefs alter column sunday_reminder set default true;

alter table public.family_traditions alter column consented_at set default now();

alter table public.family_traditions alter column updated_at set default now();

alter table public.family_traditions alter column catechism_questions set default '[]'::jsonb;

alter table public.family_traditions alter column calendar set default 'atual'::text;

alter table public.family_traditions alter column catechism_pos set default 0;

alter table public.family_traditions alter column proprio_pt set default true;

alter table public.family_trials alter column generations set default 0;

alter table public.family_trials alter column updated_at set default now();

alter table public.family_usage alter column day set default ((now() AT TIME ZONE 'Europe/Lisbon'::text))::date;

alter table public.family_usage alter column calls set default 0;

alter table public.family_week_routines alter column updated_at set default now();

alter table public.family_week_routines alter column schedule_mode set default 'blocos'::text;

alter table public.family_week_routines alter column days set default '["full", "full", "full", "full", "full"]'::jsonb;

alter table public.family_week_routines alter column outing set default true;

alter table public.feedback_answers alter column user_id set default auth.uid();

alter table public.feedback_answers alter column created_at set default now();

alter table public.feedback_answers alter column id set default gen_random_uuid();

alter table public.feedback_config alter column updated_at set default now();

alter table public.feedback_submissions alter column user_id set default auth.uid();

alter table public.feedback_submissions alter column created_at set default now();

alter table public.feedback_submissions alter column status set default 'shown'::text;

alter table public.feedback_submissions alter column id set default gen_random_uuid();

alter table public.feedback_trigger_state alter column user_id set default auth.uid();

alter table public.feedback_trigger_state alter column shown_count set default 0;

alter table public.feedback_trigger_state alter column consumed set default false;

alter table public.feedback_trigger_state alter column meta set default '{}'::jsonb;

alter table public.feedback_trigger_state alter column updated_at set default now();

alter table public.feedback_trigger_state alter column counter set default 0;

alter table public.fin_feedback_responses alter column user_id set default auth.uid();

alter table public.fin_feedback_responses alter column created_at set default now();

alter table public.fin_feedback_responses alter column id set default gen_random_uuid();

alter table public.fin_feedback_state alter column user_id set default auth.uid();

alter table public.fin_feedback_state alter column shown_at set default now();

alter table public.fin_lesson_discards alter column id set default gen_random_uuid();

alter table public.fin_lesson_discards alter column discarded_on set default CURRENT_DATE;

alter table public.fin_lessons alter column created_at set default now();

alter table public.fin_lessons alter column id set default gen_random_uuid();

alter table public.fin_lessons alter column status set default 'por_dar'::text;

alter table public.fin_lessons alter column theme_numbers set default '{}'::smallint[];

alter table public.fin_lessons alter column skill_codes set default '{}'::text[];

alter table public.fin_lessons alter column module_week set default 1;

alter table public.fin_lessons alter column source set default 'app'::text;

alter table public.fin_lessons alter column updated_at set default now();

alter table public.fin_profiles alter column character_mode set default 'generico'::text;

alter table public.fin_profiles alter column updated_at set default now();

alter table public.fin_profiles alter column stage set default 'trilho'::text;

alter table public.fin_profiles alter column ritual_weekday set default 6;

alter table public.fin_profiles alter column created_at set default now();

alter table public.fin_profiles alter column started_on set default CURRENT_DATE;

alter table public.fin_rituals alter column done set default true;

alter table public.fin_rituals alter column floor_used set default false;

alter table public.fin_rituals alter column updated_at set default now();

alter table public.fin_rituals alter column created_at set default now();

alter table public.fin_rituals alter column floor_restored set default false;

alter table public.fin_rituals alter column id set default gen_random_uuid();

alter table public.fin_signals alter column origin set default 'aula'::text;

alter table public.fin_signals alter column created_at set default now();

alter table public.fin_signals alter column id set default gen_random_uuid();

alter table public.fin_signals alter column status set default 'pendente'::text;

alter table public.fin_skill_events alter column id set default gen_random_uuid();

alter table public.fin_skill_events alter column created_at set default now();

alter table public.fin_skill_events alter column observed_on set default CURRENT_DATE;

alter table public.fin_snapshots alter column created_at set default now();

alter table public.fin_snapshots alter column id set default gen_random_uuid();

alter table public.fin_snapshots alter column answers set default '{}'::jsonb;

alter table public.fin_snapshots alter column taken_on set default CURRENT_DATE;

alter table public.forum_config alter column aberto set default false;

alter table public.forum_config alter column id set default true;

alter table public.forum_config alter column updated_at set default now();

alter table public.forum_follows alter column user_id set default auth.uid();

alter table public.forum_follows alter column last_read_at set default now();

alter table public.forum_follows alter column muted set default false;

alter table public.forum_posts alter column id set default gen_random_uuid();

alter table public.forum_posts alter column created_at set default now();

alter table public.forum_posts alter column hidden set default false;

alter table public.forum_posts alter column author_id set default auth.uid();

alter table public.forum_profiles alter column updated_at set default now();

alter table public.forum_profiles alter column created_at set default now();

alter table public.forum_profiles alter column user_id set default auth.uid();

alter table public.forum_reports alter column status set default 'pendente'::text;

alter table public.forum_reports alter column created_at set default now();

alter table public.forum_reports alter column reporter_id set default auth.uid();

alter table public.forum_reports alter column id set default gen_random_uuid();

alter table public.forum_thanks alter column id set default gen_random_uuid();

alter table public.forum_thanks alter column created_at set default now();

alter table public.forum_thanks alter column user_id set default auth.uid();

alter table public.forum_topics alter column hidden set default false;

alter table public.forum_topics alter column pinned set default false;

alter table public.forum_topics alter column is_question set default false;

alter table public.forum_topics alter column id set default gen_random_uuid();

alter table public.forum_topics alter column last_activity_at set default now();

alter table public.forum_topics alter column reply_count set default 0;

alter table public.forum_topics alter column created_at set default now();

alter table public.forum_topics alter column author_left set default false;

alter table public.forum_topics alter column author_id set default auth.uid();

alter table public.literacy_progress alter column id set default gen_random_uuid();

alter table public.literacy_progress alter column status set default 'not_started'::text;

alter table public.literacy_progress alter column updated_at set default now();

alter table public.methodologies alter column sort_order set default 0;

alter table public.methodologies alter column is_active set default true;

alter table public.methodologies alter column created_at set default now();

alter table public.methodologies alter column id set default gen_random_uuid();

alter table public.methodologies alter column keywords set default '{}'::text[];

alter table public.methodology_activities alter column created_at set default now();

alter table public.methodology_activities alter column sort_order set default 0;

alter table public.methodology_activities alter column id set default gen_random_uuid();

alter table public.methodology_activities alter column materials set default '{}'::text[];

alter table public.methodology_principles alter column created_at set default now();

alter table public.methodology_principles alter column sort_order set default 0;

alter table public.methodology_principles alter column id set default gen_random_uuid();

alter table public.mission_completions alter column points_earned set default 10;

alter table public.mission_completions alter column id set default extensions.uuid_generate_v4();

alter table public.mission_completions alter column completed_at set default now();

alter table public.mission_rewards alter column id set default gen_random_uuid();

alter table public.mission_rewards alter column is_active set default true;

alter table public.mission_rewards alter column created_at set default now();

alter table public.nexseed_curriculum alter column created_at set default now();

alter table public.nexseed_curriculum alter column id set default gen_random_uuid();

alter table public.nexseed_curriculum alter column source set default 'nexseed'::text;

alter table public.nexseed_curriculum alter column is_active set default true;

alter table public.para_ti_leituras_lidas alter column lida_em set default now();

alter table public.pilot_features alter column created_at set default now();

alter table public.program_enrollments alter column entered_at set default now();

alter table public.program_enrollments alter column status set default 'ativo'::text;

alter table public.program_enrollments alter column id set default gen_random_uuid();

alter table public.program_enrollments alter column created_at set default now();

alter table public.program_feedback alter column id set default gen_random_uuid();

alter table public.program_feedback alter column submitted_at set default now();

alter table public.program_feedback alter column submitted_by set default auth.uid();

alter table public.projects alter column phases set default '[]'::jsonb;

alter table public.projects alter column status set default 'active'::text;

alter table public.projects alter column id set default extensions.uuid_generate_v4();

alter table public.projects alter column updated_at set default now();

alter table public.projects alter column created_at set default now();

alter table public.reward_redemptions alter column requested_at set default now();

alter table public.reward_redemptions alter column id set default gen_random_uuid();

alter table public.reward_redemptions alter column status set default 'pending'::text;

alter table public.subscriptions alter column id set default gen_random_uuid();

alter table public.subscriptions alter column updated_at set default now();

alter table public.subscriptions alter column cancel_at_period_end set default false;

alter table public.sunday_reminders_sent alter column sent_at set default now();

alter table public.team_admins alter column created_at set default now();

alter table public.user_spaces alter column created_at set default now();

alter table public.user_spaces alter column updated_at set default now();

alter table public.user_spaces alter column spaces set default ARRAY['nexseed'::text];

alter table public.weekly_plan_items alter column materials set default '{}'::text[];

alter table public.weekly_plan_items alter column id set default extensions.uuid_generate_v4();

alter table public.weekly_plan_items alter column created_at set default now();

alter table public.weekly_plan_items alter column sort_order set default 0;

alter table public.weekly_plan_items alter column is_friday_world set default false;

alter table public.weekly_plans alter column id set default extensions.uuid_generate_v4();

alter table public.weekly_plans alter column child_interests set default '{}'::jsonb;

alter table public.weekly_plans alter column version set default 1;

alter table public.weekly_plans alter column updated_at set default now();

alter table public.weekly_plans alter column created_at set default now();

alter table public.weekly_plans alter column status set default 'draft'::text;

alter table public.world_missions alter column created_at set default now();

alter table public.world_missions alter column id set default extensions.uuid_generate_v4();

alter table public.world_missions alter column is_template set default false;

alter table public.world_missions alter column points set default 10;

alter table public.activities add constraint activities_extra_disciplines_len CHECK ((cardinality(extra_disciplines) <= 8));

alter table public.activities add constraint activities_pkey PRIMARY KEY (id);

alter table public.ai_usage add constraint ai_usage_pkey PRIMARY KEY (family_id, day);

alter table public.analytics_events add constraint analytics_events_pkey PRIMARY KEY (id);

alter table public.app_config add constraint app_config_id_check CHECK (id);

alter table public.app_config add constraint app_config_pkey PRIMARY KEY (id);

alter table public.billing_customers add constraint billing_customers_pkey PRIMARY KEY (family_id);

alter table public.billing_customers add constraint billing_customers_stripe_customer_id_check CHECK ((stripe_customer_id ~ '^cus_[A-Za-z0-9]+$'::text));

alter table public.billing_customers add constraint billing_customers_stripe_customer_id_key UNIQUE (stripe_customer_id);

alter table public.billing_events add constraint billing_events_pkey PRIMARY KEY (id);

alter table public.billing_events add constraint billing_events_stripe_event_id_key UNIQUE (stripe_event_id);

alter table public.calendar_events add constraint calendar_events_pkey PRIMARY KEY (id);

alter table public.calendar_events add constraint calendar_events_type_check CHECK ((type = ANY (ARRAY['evento'::text, 'consulta'::text, 'saida'::text, 'visita'::text])));

alter table public.calendar_feeds add constraint calendar_feeds_pkey PRIMARY KEY (id);

alter table public.calendar_feeds add constraint calendar_feeds_token_hash_check CHECK ((token_hash ~ '^[0-9a-f]{64}$'::text));

alter table public.calendar_feeds add constraint calendar_feeds_token_hash_key UNIQUE (token_hash);

alter table public.child_content_progress add constraint child_content_progress_child_id_content_id_key UNIQUE (child_id, content_id);

alter table public.child_content_progress add constraint child_content_progress_pkey PRIMARY KEY (id);

alter table public.child_content_progress add constraint child_content_progress_review_count_check CHECK (((review_count >= 0) AND (review_count <= 20)));

alter table public.child_content_progress add constraint child_content_progress_status_check CHECK ((status = ANY (ARRAY['a_aprender'::text, 'em_progresso'::text, 'dominado'::text])));

alter table public.child_content_progress add constraint child_content_progress_success_level_check CHECK (((success_level >= 1) AND (success_level <= 3)));

alter table public.child_manuals add constraint child_manuals_discipline_check CHECK ((discipline = ANY (ARRAY['portugues'::text, 'matematica'::text, 'estudo_do_meio'::text, 'ingles'::text, 'artes_visuais'::text])));

alter table public.child_manuals add constraint child_manuals_pkey PRIMARY KEY (id);

alter table public.child_milestones add constraint child_milestones_pkey PRIMARY KEY (id);

alter table public.children add constraint children_pkey PRIMARY KEY (id);

alter table public.children add constraint children_school_year_check CHECK ((school_year = ANY (ARRAY['Pré-escolar'::text, 'Pré-escolar 3 anos'::text, 'Pré-escolar 4 anos'::text, 'Pré-escolar 5/6 anos'::text, '1º ano'::text, '2º ano'::text, '3º ano'::text, '4º ano'::text, '5º ano'::text, '6º ano'::text])));

alter table public.community_events add constraint community_events_age_max_check CHECK (((age_max >= 0) AND (age_max <= 18)));

alter table public.community_events add constraint community_events_age_min_check CHECK (((age_min >= 0) AND (age_min <= 18)));

alter table public.community_events add constraint community_events_categories_check CHECK ((((array_length(categories, 1) >= 1) AND (array_length(categories, 1) <= 3)) AND (categories <@ ARRAY['natureza'::text, 'ciencia'::text, 'arte_manuais'::text, 'musica_danca'::text, 'teatro_espetaculos'::text, 'livros_historias'::text, 'movimento'::text, 'historia_patrimonio'::text])));

alter table public.community_events add constraint community_events_check CHECK ((ends_at >= starts_at));

alter table public.community_events add constraint community_events_check1 CHECK (((age_min IS NULL) OR (age_max IS NULL) OR (age_min <= age_max)));

alter table public.community_events add constraint community_events_check2 CHECK (((recurrence = 'none'::text) OR ((recurrence_until IS NOT NULL) AND (recurrence_until >= (starts_at)::date) AND (recurrence_until <= (((starts_at)::date + '6 mons'::interval))::date))));

alter table public.community_events add constraint community_events_declaration_accepted_check CHECK (declaration_accepted);

alter table public.community_events add constraint community_events_description_check CHECK (((char_length(description) >= 1) AND (char_length(description) <= 500)));

alter table public.community_events add constraint community_events_kind_check CHECK ((kind = ANY (ARRAY['encontro'::text, 'evento'::text])));

alter table public.community_events add constraint community_events_organizer_name_check CHECK (((char_length(organizer_name) >= 2) AND (char_length(organizer_name) <= 120)));

alter table public.community_events add constraint community_events_pkey PRIMARY KEY (id);

alter table public.community_events add constraint community_events_price_text_check CHECK ((char_length(price_text) <= 80));

alter table public.community_events add constraint community_events_public_contact_check CHECK ((char_length(public_contact) <= 120));

alter table public.community_events add constraint community_events_recurrence_check CHECK ((recurrence = ANY (ARRAY['none'::text, 'weekly'::text])));

alter table public.community_events add constraint community_events_rejection_reason_check CHECK ((rejection_reason = ANY (ARRAY['nao_familias'::text, 'incompleto'::text, 'duplicado'::text, 'publicidade'::text, 'outro'::text])));

alter table public.community_events add constraint community_events_source_url_check CHECK (((source_url IS NULL) OR (source_url ~ '^https://'::text)));

alter table public.community_events add constraint community_events_status_check CHECK ((status = ANY (ARRAY['pendente'::text, 'publicado'::text, 'recusado'::text, 'cancelado'::text])));

alter table public.community_events add constraint community_events_title_check CHECK (((char_length(title) >= 3) AND (char_length(title) <= 80)));

alter table public.community_events add constraint community_events_url_check CHECK (((url IS NULL) OR (url ~ '^https://'::text)));

alter table public.community_events add constraint community_events_venue_check CHECK ((char_length(venue) <= 200));

alter table public.curriculum_contents add constraint curriculum_contents_discipline_check CHECK ((discipline = ANY (ARRAY['portugues'::text, 'matematica'::text, 'estudo_do_meio'::text, 'artes_visuais'::text, 'formacao_pessoal_social'::text])));

alter table public.curriculum_contents add constraint curriculum_contents_period_check CHECK ((period = ANY (ARRAY['1'::text, '2'::text, '3'::text, 'all'::text])));

alter table public.curriculum_contents add constraint curriculum_contents_pkey PRIMARY KEY (id);

alter table public.curriculum_contents add constraint curriculum_contents_school_year_check CHECK ((school_year = ANY (ARRAY['pre'::text, '1'::text, '2'::text, '3'::text, '4'::text, '5'::text, '6'::text])));

alter table public.curriculum_coverage add constraint activity_or_project CHECK ((((activity_id IS NOT NULL) AND (project_id IS NULL)) OR ((activity_id IS NULL) AND (project_id IS NOT NULL))));

alter table public.curriculum_coverage add constraint curriculum_coverage_confidence_check CHECK (((confidence >= (0)::numeric) AND (confidence <= (1)::numeric)));

alter table public.curriculum_coverage add constraint curriculum_coverage_pkey PRIMARY KEY (id);

alter table public.curriculum_coverage add constraint curriculum_coverage_source_check CHECK ((source = ANY (ARRAY['ai'::text, 'manual'::text])));

alter table public.curriculum_disciplines add constraint curriculum_disciplines_pkey PRIMARY KEY (id);

alter table public.curriculum_disciplines add constraint curriculum_disciplines_school_year_discipline_key_key UNIQUE (school_year, discipline_key);

alter table public.extracurricular_activities add constraint extracurricular_activities_day_of_week_check CHECK (((day_of_week >= 1) AND (day_of_week <= 7)));

alter table public.extracurricular_activities add constraint extracurricular_activities_pkey PRIMARY KEY (id);

alter table public.families add constraint families_pkey PRIMARY KEY (id);

alter table public.families add constraint families_user_id_key UNIQUE (user_id);

alter table public.family_calendars add constraint family_calendars_check CHECK ((year_end > year_start));

alter table public.family_calendars add constraint family_calendars_pkey PRIMARY KEY (family_id);

alter table public.family_event_settings add constraint family_event_settings_pkey PRIMARY KEY (family_id);

alter table public.family_event_settings add constraint family_event_settings_preferences_check CHECK ((jsonb_typeof(preferences) = 'object'::text));

alter table public.family_invites add constraint family_invites_family_id_email_key UNIQUE (family_id, email);

alter table public.family_invites add constraint family_invites_pkey PRIMARY KEY (id);

alter table public.family_members add constraint family_members_family_id_user_id_key UNIQUE (family_id, user_id);

alter table public.family_members add constraint family_members_pkey PRIMARY KEY (id);

alter table public.family_methodologies add constraint family_methodologies_pkey PRIMARY KEY (family_id, methodology_id);

alter table public.family_methodologies add constraint family_methodologies_priority_check CHECK (((priority >= 1) AND (priority <= 3)));

alter table public.family_notification_prefs add constraint family_notification_prefs_pkey PRIMARY KEY (family_id);

alter table public.family_traditions add constraint family_traditions_calendar_check CHECK ((calendar = ANY (ARRAY['atual'::text, 'tradicional'::text])));

alter table public.family_traditions add constraint family_traditions_catechism_name_len CHECK (((catechism_name IS NULL) OR (char_length(catechism_name) <= 120)));

alter table public.family_traditions add constraint family_traditions_catechism_pos CHECK ((catechism_pos >= 0));

alter table public.family_traditions add constraint family_traditions_catechism_size CHECK (((jsonb_typeof(catechism_questions) = 'array'::text) AND (jsonb_array_length(catechism_questions) <= 600)));

alter table public.family_traditions add constraint family_traditions_pkey PRIMARY KEY (family_id);

alter table public.family_traditions add constraint family_traditions_tradition_check CHECK ((tradition = 'catolica'::text));

alter table public.family_trials add constraint family_trials_generations_check CHECK ((generations >= 0));

alter table public.family_trials add constraint family_trials_pkey PRIMARY KEY (family_id);

alter table public.family_usage add constraint family_usage_kind_check CHECK ((kind ~ '^[a-z_]{1,40}$'::text));

alter table public.family_usage add constraint family_usage_pkey PRIMARY KEY (family_id, day, kind);

alter table public.family_week_routines add constraint family_week_routines_days_check CHECK (((jsonb_typeof(days) = 'array'::text) AND (jsonb_array_length(days) = 5)));

alter table public.family_week_routines add constraint family_week_routines_pkey PRIMARY KEY (family_id);

alter table public.family_week_routines add constraint family_week_routines_schedule_mode_check CHECK ((schedule_mode = ANY (ARRAY['blocos'::text, 'horas'::text])));

alter table public.feedback_answers add constraint feedback_answers_pkey PRIMARY KEY (id);

alter table public.feedback_answers add constraint feedback_answers_submission_id_question_key_key UNIQUE (submission_id, question_key);

alter table public.feedback_config add constraint feedback_config_pkey PRIMARY KEY (key);

alter table public.feedback_submissions add constraint feedback_submissions_instrument_check CHECK ((instrument = ANY (ARRAY['A'::text, 'B1'::text, 'B2'::text, 'B3'::text, 'B4'::text, 'B5'::text, 'C'::text, 'D'::text])));

alter table public.feedback_submissions add constraint feedback_submissions_pkey PRIMARY KEY (id);

alter table public.feedback_submissions add constraint feedback_submissions_status_check CHECK ((status = ANY (ARRAY['shown'::text, 'partial'::text, 'completed'::text, 'dismissed'::text])));

alter table public.feedback_trigger_state add constraint feedback_trigger_state_pkey PRIMARY KEY (user_id, key);

alter table public.fin_feedback_responses add constraint fin_feedback_responses_answers_check CHECK (fin_feedback_answers_valid(instrument, answers));

alter table public.fin_feedback_responses add constraint fin_feedback_responses_instrument_check CHECK ((instrument = ANY (ARRAY['I1'::text, 'I2'::text, 'I3'::text, 'I4'::text])));

alter table public.fin_feedback_responses add constraint fin_feedback_responses_pkey PRIMARY KEY (id);

alter table public.fin_feedback_responses add constraint fin_feedback_responses_tier_check CHECK (((tier IS NULL) OR (tier = ANY (ARRAY['5-6'::text, '7-8'::text, '9-12'::text]))));

alter table public.fin_feedback_responses add constraint fin_feedback_responses_track_session_check CHECK (((track_session IS NULL) OR ((track_session >= 1) AND (track_session <= 12))));

alter table public.fin_feedback_state add constraint fin_feedback_state_key_check CHECK (((key = ANY (ARRAY['I3'::text, 'I4'::text])) OR (key ~ '^I[12]:[0-9a-f-]{36}$'::text)));

alter table public.fin_feedback_state add constraint fin_feedback_state_pkey PRIMARY KEY (user_id, key);

alter table public.fin_lesson_discards add constraint fin_lesson_discards_pkey PRIMARY KEY (id);

alter table public.fin_lessons add constraint fin_lessons_check CHECK (((status = 'por_dar'::text) OR (given_on IS NOT NULL) OR (source = 'importada'::text)));

alter table public.fin_lessons add constraint fin_lessons_discovery_mode_check CHECK (((discovery_mode IS NULL) OR (discovery_mode ~ '^MD[1-8]$'::text)));

alter table public.fin_lessons add constraint fin_lessons_module_week_check CHECK (((module_week >= 1) AND (module_week <= 3)));

alter table public.fin_lessons add constraint fin_lessons_notebook_prompt_check CHECK (((notebook_prompt IS NULL) OR (char_length(notebook_prompt) <= 5000)));

alter table public.fin_lessons add constraint fin_lessons_pkey PRIMARY KEY (id);

alter table public.fin_lessons add constraint fin_lessons_source_check CHECK ((source = ANY (ARRAY['app'::text, 'importada'::text])));

alter table public.fin_lessons add constraint fin_lessons_status_check CHECK ((status = ANY (ARRAY['por_dar'::text, 'dada'::text])));

alter table public.fin_lessons add constraint fin_lessons_tier_check CHECK ((tier = ANY (ARRAY['5-6'::text, '7-8'::text, '9-12'::text])));

alter table public.fin_lessons add constraint fin_lessons_track_session_check CHECK (((track_session >= 1) AND (track_session <= 12)));

alter table public.fin_profiles add constraint fin_profiles_allowance_cents_check CHECK (((allowance_cents IS NULL) OR ((allowance_cents >= 0) AND (allowance_cents <= 20000))));

alter table public.fin_profiles add constraint fin_profiles_character_mode_check CHECK ((character_mode = ANY (ARRAY['generico'::text, 'original'::text])));

alter table public.fin_profiles add constraint fin_profiles_pkey PRIMARY KEY (child_id);

alter table public.fin_profiles add constraint fin_profiles_ritual_weekday_check CHECK (((ritual_weekday >= 1) AND (ritual_weekday <= 7)));

alter table public.fin_profiles add constraint fin_profiles_stage_check CHECK ((stage = ANY (ARRAY['trilho'::text, 'ciclo'::text])));

alter table public.fin_rituals add constraint fin_rituals_amount_cents_check CHECK (((amount_cents IS NULL) OR ((amount_cents >= 0) AND (amount_cents <= 20000))));

alter table public.fin_rituals add constraint fin_rituals_child_id_week_start_key UNIQUE (child_id, week_start);

alter table public.fin_rituals add constraint fin_rituals_pkey PRIMARY KEY (id);

alter table public.fin_signals add constraint fin_signals_origin_check CHECK ((origin = ANY (ARRAY['aula'::text, 'ritual'::text])));

alter table public.fin_signals add constraint fin_signals_pkey PRIMARY KEY (id);

alter table public.fin_signals add constraint fin_signals_skill_code_check CHECK ((skill_code ~ '^(CP|AD[1-3]|DC[1-4]|CS[1-4]|VL[1-5]|RH[1-4]|GP[1-5])$'::text));

alter table public.fin_signals add constraint fin_signals_status_check CHECK ((status = ANY (ARRAY['pendente'::text, 'confirmado'::text, 'descartado'::text])));

alter table public.fin_signals add constraint fin_signals_target_level_check CHECK (((target_level >= 1) AND (target_level <= 4)));

alter table public.fin_skill_events add constraint fin_skill_events_level_check CHECK (((level >= 1) AND (level <= 4)));

alter table public.fin_skill_events add constraint fin_skill_events_origin_check CHECK ((origin = ANY (ARRAY['observacao'::text, 'ajuste'::text, 'fotografia'::text])));

alter table public.fin_skill_events add constraint fin_skill_events_pkey PRIMARY KEY (id);

alter table public.fin_skill_events add constraint fin_skill_events_skill_code_check CHECK ((skill_code ~ '^(CP|AD[1-3]|DC[1-4]|CS[1-4]|VL[1-5]|RH[1-4]|GP[1-5])$'::text));

alter table public.fin_snapshots add constraint fin_snapshots_child_id_kind_key UNIQUE (child_id, kind);

alter table public.fin_snapshots add constraint fin_snapshots_kind_check CHECK ((kind = ANY (ARRAY['entrada'::text, 'saida'::text])));

alter table public.fin_snapshots add constraint fin_snapshots_pkey PRIMARY KEY (id);

alter table public.forum_config add constraint forum_config_id_check CHECK (id);

alter table public.forum_config add constraint forum_config_pkey PRIMARY KEY (id);

alter table public.forum_follows add constraint forum_follows_pkey PRIMARY KEY (topic_id, user_id);

alter table public.forum_posts add constraint forum_posts_body_check CHECK (((char_length(btrim(body)) >= 1) AND (char_length(btrim(body)) <= 3000)));

alter table public.forum_posts add constraint forum_posts_pkey PRIMARY KEY (id);

alter table public.forum_profiles add constraint forum_profiles_about_check CHECK (((about IS NULL) OR (char_length(about) <= 200)));

alter table public.forum_profiles add constraint forum_profiles_display_name_check CHECK (((char_length(btrim(display_name)) >= 2) AND (char_length(btrim(display_name)) <= 40)));

alter table public.forum_profiles add constraint forum_profiles_pkey PRIMARY KEY (user_id);

alter table public.forum_reports add constraint forum_reports_decision_note_check CHECK (((decision_note IS NULL) OR (char_length(decision_note) <= 300)));

alter table public.forum_reports add constraint forum_reports_note_check CHECK (((note IS NULL) OR (char_length(note) <= 300)));

alter table public.forum_reports add constraint forum_reports_pkey PRIMARY KEY (id);

alter table public.forum_reports add constraint forum_reports_reason_check CHECK ((reason = ANY (ARRAY['crianca'::text, 'respeito'::text, 'publicidade'::text, 'outro'::text, 'revisao'::text])));

alter table public.forum_reports add constraint forum_reports_status_check CHECK ((status = ANY (ARRAY['pendente'::text, 'mantido'::text, 'escondido'::text])));

alter table public.forum_thanks add constraint forum_thanks_pkey PRIMARY KEY (id);

alter table public.forum_topics add constraint forum_topics_body_check CHECK ((char_length(body) <= 3000));

alter table public.forum_topics add constraint forum_topics_pkey PRIMARY KEY (id);

alter table public.forum_topics add constraint forum_topics_region_check CHECK (((region IS NULL) OR (region = ANY (ARRAY['norte'::text, 'centro'::text, 'lisboa'::text, 'alentejo'::text, 'algarve'::text, 'acores'::text, 'madeira'::text]))));

alter table public.forum_topics add constraint forum_topics_space_check CHECK ((space = ANY (ARRAY['apresentacoes'::text, 'estudo'::text, 'lei-e-escola'::text, 'dia-a-dia'::text, 'perto'::text])));

alter table public.forum_topics add constraint forum_topics_title_check CHECK (((char_length(btrim(title)) >= 3) AND (char_length(btrim(title)) <= 100)));

alter table public.literacy_progress add constraint literacy_progress_area_check CHECK ((area = ANY (ARRAY['financial'::text, 'digital'::text])));

alter table public.literacy_progress add constraint literacy_progress_child_id_area_module_id_key UNIQUE (child_id, area, module_id);

alter table public.literacy_progress add constraint literacy_progress_pkey PRIMARY KEY (id);

alter table public.literacy_progress add constraint literacy_progress_status_check CHECK ((status = ANY (ARRAY['not_started'::text, 'in_progress'::text, 'completed'::text])));

alter table public.methodologies add constraint methodologies_age_max_check CHECK ((age_max <= 18));

alter table public.methodologies add constraint methodologies_age_min_check CHECK ((age_min >= 0));

alter table public.methodologies add constraint methodologies_category_check CHECK ((category = ANY (ARRAY['pedagogias-classicas'::text, 'natureza-experiencia'::text, 'alta-autonomia'::text, 'aprendizagem-ativa'::text, 'contemporaneo'::text])));

alter table public.methodologies add constraint methodologies_intensity_check CHECK ((intensity = ANY (ARRAY['muito-baixa'::text, 'baixa'::text, 'media'::text, 'alta'::text])));

alter table public.methodologies add constraint methodologies_materials_cost_check CHECK ((materials_cost = ANY (ARRAY['baixo'::text, 'medio'::text, 'alto'::text])));

alter table public.methodologies add constraint methodologies_pkey PRIMARY KEY (id);

alter table public.methodologies add constraint methodologies_slug_key UNIQUE (slug);

alter table public.methodology_activities add constraint methodology_activities_age_max_check CHECK ((age_max <= 18));

alter table public.methodology_activities add constraint methodology_activities_age_min_check CHECK ((age_min >= 0));

alter table public.methodology_activities add constraint methodology_activities_discipline_key_check CHECK ((discipline_key = ANY (ARRAY['language'::text, 'math'::text, 'science'::text, 'arts'::text, 'music'::text, 'movement'::text, 'life_skills'::text, 'project'::text, 'social_emotional'::text])));

alter table public.methodology_activities add constraint methodology_activities_duration_minutes_check CHECK ((duration_minutes > 0));

alter table public.methodology_activities add constraint methodology_activities_pkey PRIMARY KEY (id);

alter table public.methodology_compatibility add constraint methodology_compatibility_check CHECK ((methodology_a_id < methodology_b_id));

alter table public.methodology_compatibility add constraint methodology_compatibility_compatibility_check CHECK ((compatibility = ANY (ARRAY['excelente'::text, 'muito-boa'::text, 'boa'::text, 'limitada'::text])));

alter table public.methodology_compatibility add constraint methodology_compatibility_pkey PRIMARY KEY (methodology_a_id, methodology_b_id);

alter table public.methodology_principles add constraint methodology_principles_pkey PRIMARY KEY (id);

alter table public.mission_completions add constraint mission_completions_pkey PRIMARY KEY (id);

alter table public.mission_rewards add constraint mission_rewards_pkey PRIMARY KEY (id);

alter table public.mission_rewards add constraint mission_rewards_points_cost_check CHECK ((points_cost > 0));

alter table public.municipalities add constraint municipalities_code_check CHECK ((code ~ '^\d{4}$'::text));

alter table public.municipalities add constraint municipalities_lat_check CHECK (((lat >= (30)::double precision) AND (lat <= (43)::double precision)));

alter table public.municipalities add constraint municipalities_lng_check CHECK (((lng >= ('-32'::integer)::double precision) AND (lng <= ('-6'::integer)::double precision)));

alter table public.municipalities add constraint municipalities_pkey PRIMARY KEY (code);

alter table public.nexseed_curriculum add constraint nexseed_curriculum_difficulty_check CHECK ((difficulty = ANY (ARRAY['introdução'::text, 'consolidação'::text, 'extensão'::text])));

alter table public.nexseed_curriculum add constraint nexseed_curriculum_pkey PRIMARY KEY (id);

alter table public.para_ti_leituras_lidas add constraint para_ti_leituras_lidas_leitura_id_check CHECK ((leitura_id ~ '^[a-z0-9-]{1,80}$'::text));

alter table public.para_ti_leituras_lidas add constraint para_ti_leituras_lidas_pkey PRIMARY KEY (user_id, leitura_id);

alter table public.pilot_features add constraint pilot_features_pkey PRIMARY KEY (family_id, feature);

alter table public.program_enrollments add constraint program_enrollments_family_id_key UNIQUE (family_id);

alter table public.program_enrollments add constraint program_enrollments_pkey PRIMARY KEY (id);

alter table public.program_enrollments add constraint program_enrollments_status_check CHECK ((status = ANY (ARRAY['ativo'::text, 'terminado'::text, 'saiu'::text])));

alter table public.program_enrollments add constraint program_enrollments_stripe_subscription_id_check CHECK (((stripe_subscription_id IS NULL) OR (stripe_subscription_id ~ '^sub_[A-Za-z0-9]+$'::text)));

alter table public.program_feedback add constraint program_feedback_answers_check CHECK (program_answers_valid((round)::integer, answers));

alter table public.program_feedback add constraint program_feedback_family_round_key UNIQUE (family_id, round);

alter table public.program_feedback add constraint program_feedback_pkey PRIMARY KEY (id);

alter table public.program_feedback add constraint program_feedback_round_check CHECK (((round >= 1) AND (round <= 3)));

alter table public.projects add constraint projects_pkey PRIMARY KEY (id);

alter table public.reward_redemptions add constraint reward_redemptions_pkey PRIMARY KEY (id);

alter table public.reward_redemptions add constraint reward_redemptions_points_spent_check CHECK ((points_spent > 0));

alter table public.reward_redemptions add constraint reward_redemptions_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])));

alter table public.subscriptions add constraint subscriptions_interval_check CHECK ((("interval" IS NULL) OR ("interval" = ANY (ARRAY['month'::text, 'year'::text]))));

alter table public.subscriptions add constraint subscriptions_pkey PRIMARY KEY (id);

alter table public.subscriptions add constraint subscriptions_price_lookup_key_check CHECK (((price_lookup_key IS NULL) OR (price_lookup_key ~ '^familia_[1-3]_(mensal|anual)$'::text)));

alter table public.subscriptions add constraint subscriptions_status_check CHECK ((status = ANY (ARRAY['incomplete'::text, 'incomplete_expired'::text, 'trialing'::text, 'active'::text, 'past_due'::text, 'canceled'::text, 'unpaid'::text, 'paused'::text])));

alter table public.subscriptions add constraint subscriptions_stripe_subscription_id_check CHECK ((stripe_subscription_id ~ '^sub_[A-Za-z0-9]+$'::text));

alter table public.subscriptions add constraint subscriptions_stripe_subscription_id_key UNIQUE (stripe_subscription_id);

alter table public.subscriptions add constraint subscriptions_tier_check CHECK (((tier IS NULL) OR ((tier >= 1) AND (tier <= 3))));

alter table public.sunday_reminders_sent add constraint sunday_reminders_sent_pkey PRIMARY KEY (family_id, week_start);

alter table public.team_admins add constraint team_admins_pkey PRIMARY KEY (user_id);

alter table public.user_spaces add constraint user_spaces_last_space_check CHECK (((last_space IS NULL) OR (last_space = ANY (ARRAY['nexseed'::text, 'financinhas'::text]))));

alter table public.user_spaces add constraint user_spaces_pkey PRIMARY KEY (user_id);

alter table public.user_spaces add constraint user_spaces_spaces_check CHECK ((((cardinality(spaces) >= 1) AND (cardinality(spaces) <= 2)) AND (spaces <@ ARRAY['nexseed'::text, 'financinhas'::text])));

alter table public.weekly_plan_items add constraint weekly_plan_items_pkey PRIMARY KEY (id);

alter table public.weekly_plans add constraint weekly_plans_family_week_version_unique UNIQUE (family_id, week_start, version);

alter table public.weekly_plans add constraint weekly_plans_pkey PRIMARY KEY (id);

alter table public.world_missions add constraint world_missions_pkey PRIMARY KEY (id);

alter table public.activities add constraint activities_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.activities add constraint activities_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.activities add constraint activities_plan_item_id_fkey FOREIGN KEY (plan_item_id) REFERENCES weekly_plan_items(id) ON DELETE SET NULL;

alter table public.ai_usage add constraint ai_usage_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.analytics_events add constraint analytics_events_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE SET NULL;

alter table public.analytics_events add constraint analytics_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.billing_customers add constraint billing_customers_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.calendar_events add constraint calendar_events_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE SET NULL;

alter table public.calendar_events add constraint calendar_events_community_event_id_fkey FOREIGN KEY (community_event_id) REFERENCES community_events(id) ON DELETE SET NULL;

alter table public.calendar_events add constraint calendar_events_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.calendar_feeds add constraint calendar_feeds_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.calendar_feeds add constraint calendar_feeds_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.child_content_progress add constraint child_content_progress_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.child_content_progress add constraint child_content_progress_content_id_fkey FOREIGN KEY (content_id) REFERENCES curriculum_contents(id);

alter table public.child_manuals add constraint child_manuals_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.child_manuals add constraint child_manuals_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.child_milestones add constraint child_milestones_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.child_milestones add constraint child_milestones_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.children add constraint children_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.community_events add constraint community_events_municipality_code_fkey FOREIGN KEY (municipality_code) REFERENCES municipalities(code);

alter table public.community_events add constraint community_events_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES auth.users(id) ON DELETE SET NULL;

alter table public.community_events add constraint community_events_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES auth.users(id) ON DELETE SET NULL;

alter table public.curriculum_coverage add constraint curriculum_coverage_activity_id_fkey FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE;

alter table public.curriculum_coverage add constraint curriculum_coverage_curriculum_id_fkey FOREIGN KEY (curriculum_id) REFERENCES nexseed_curriculum(id) ON DELETE CASCADE;

alter table public.curriculum_coverage add constraint curriculum_coverage_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.curriculum_coverage add constraint curriculum_coverage_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;

alter table public.extracurricular_activities add constraint extracurricular_activities_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE SET NULL;

alter table public.extracurricular_activities add constraint extracurricular_activities_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.families add constraint families_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.family_calendars add constraint family_calendars_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_event_settings add constraint family_event_settings_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_event_settings add constraint family_event_settings_municipality_code_fkey FOREIGN KEY (municipality_code) REFERENCES municipalities(code);

alter table public.family_invites add constraint family_invites_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_invites add constraint family_invites_invited_by_fkey FOREIGN KEY (invited_by) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.family_members add constraint family_members_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_members add constraint family_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.family_methodologies add constraint family_methodologies_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_methodologies add constraint family_methodologies_methodology_id_fkey FOREIGN KEY (methodology_id) REFERENCES methodologies(id) ON DELETE CASCADE;

alter table public.family_notification_prefs add constraint family_notification_prefs_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_traditions add constraint family_traditions_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_trials add constraint family_trials_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_usage add constraint family_usage_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.family_week_routines add constraint family_week_routines_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.feedback_answers add constraint feedback_answers_submission_id_fkey FOREIGN KEY (submission_id) REFERENCES feedback_submissions(id) ON DELETE CASCADE;

alter table public.feedback_answers add constraint feedback_answers_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.feedback_submissions add constraint feedback_submissions_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE SET NULL;

alter table public.feedback_submissions add constraint feedback_submissions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.feedback_trigger_state add constraint feedback_trigger_state_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.fin_feedback_responses add constraint fin_feedback_responses_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_feedback_responses add constraint fin_feedback_responses_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES fin_lessons(id) ON DELETE SET NULL;

alter table public.fin_feedback_responses add constraint fin_feedback_responses_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.fin_feedback_state add constraint fin_feedback_state_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_feedback_state add constraint fin_feedback_state_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.fin_lessons add constraint fin_lessons_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.fin_lessons add constraint fin_lessons_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_profiles add constraint fin_profiles_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.fin_profiles add constraint fin_profiles_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_rituals add constraint fin_rituals_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.fin_rituals add constraint fin_rituals_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_signals add constraint fin_signals_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.fin_signals add constraint fin_signals_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_signals add constraint fin_signals_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES fin_lessons(id) ON DELETE CASCADE;

alter table public.fin_skill_events add constraint fin_skill_events_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.fin_skill_events add constraint fin_skill_events_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.fin_skill_events add constraint fin_skill_events_signal_id_fkey FOREIGN KEY (signal_id) REFERENCES fin_signals(id) ON DELETE SET NULL;

alter table public.fin_snapshots add constraint fin_snapshots_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.fin_snapshots add constraint fin_snapshots_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.forum_follows add constraint forum_follows_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE;

alter table public.forum_follows add constraint forum_follows_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.forum_posts add constraint forum_posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES forum_profiles(user_id) ON DELETE CASCADE;

alter table public.forum_posts add constraint forum_posts_quoted_post_id_fkey FOREIGN KEY (quoted_post_id) REFERENCES forum_posts(id) ON DELETE SET NULL;

alter table public.forum_posts add constraint forum_posts_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE;

alter table public.forum_profiles add constraint forum_profiles_municipality_code_fkey FOREIGN KEY (municipality_code) REFERENCES municipalities(code);

alter table public.forum_profiles add constraint forum_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.forum_reports add constraint forum_reports_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES auth.users(id) ON DELETE SET NULL;

alter table public.forum_reports add constraint forum_reports_post_id_fkey FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE;

alter table public.forum_reports add constraint forum_reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES auth.users(id) ON DELETE SET NULL;

alter table public.forum_reports add constraint forum_reports_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE;

alter table public.forum_thanks add constraint forum_thanks_post_id_fkey FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE;

alter table public.forum_thanks add constraint forum_thanks_topic_id_fkey FOREIGN KEY (topic_id) REFERENCES forum_topics(id) ON DELETE CASCADE;

alter table public.forum_thanks add constraint forum_thanks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.forum_topics add constraint forum_topics_author_id_fkey FOREIGN KEY (author_id) REFERENCES forum_profiles(user_id) ON DELETE SET NULL;

alter table public.forum_topics add constraint forum_topics_municipality_code_fkey FOREIGN KEY (municipality_code) REFERENCES municipalities(code);

alter table public.forum_topics add constraint forum_topics_solved_post_fkey FOREIGN KEY (solved_post_id) REFERENCES forum_posts(id) ON DELETE SET NULL;

alter table public.literacy_progress add constraint literacy_progress_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.methodology_activities add constraint methodology_activities_methodology_id_fkey FOREIGN KEY (methodology_id) REFERENCES methodologies(id) ON DELETE CASCADE;

alter table public.methodology_compatibility add constraint methodology_compatibility_methodology_b_id_fkey FOREIGN KEY (methodology_b_id) REFERENCES methodologies(id) ON DELETE CASCADE;

alter table public.methodology_compatibility add constraint methodology_compatibility_methodology_a_id_fkey FOREIGN KEY (methodology_a_id) REFERENCES methodologies(id) ON DELETE CASCADE;

alter table public.methodology_principles add constraint methodology_principles_methodology_id_fkey FOREIGN KEY (methodology_id) REFERENCES methodologies(id) ON DELETE CASCADE;

alter table public.mission_completions add constraint mission_completions_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.mission_completions add constraint mission_completions_mission_id_fkey FOREIGN KEY (mission_id) REFERENCES world_missions(id) ON DELETE CASCADE;

alter table public.mission_rewards add constraint mission_rewards_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.para_ti_leituras_lidas add constraint para_ti_leituras_lidas_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.para_ti_leituras_lidas add constraint para_ti_leituras_lidas_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.pilot_features add constraint pilot_features_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.program_enrollments add constraint program_enrollments_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.program_feedback add constraint program_feedback_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.program_feedback add constraint program_feedback_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES auth.users(id) ON DELETE SET NULL;

alter table public.projects add constraint projects_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.projects add constraint projects_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.reward_redemptions add constraint reward_redemptions_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.reward_redemptions add constraint reward_redemptions_reward_id_fkey FOREIGN KEY (reward_id) REFERENCES mission_rewards(id) ON DELETE CASCADE;

alter table public.subscriptions add constraint subscriptions_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.sunday_reminders_sent add constraint sunday_reminders_sent_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.team_admins add constraint team_admins_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.user_spaces add constraint user_spaces_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.user_spaces add constraint user_spaces_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.weekly_plan_items add constraint weekly_plan_items_child_id_fkey FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE;

alter table public.weekly_plan_items add constraint weekly_plan_items_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES weekly_plans(id) ON DELETE CASCADE;

alter table public.weekly_plans add constraint weekly_plans_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

alter table public.world_missions add constraint world_missions_family_id_fkey FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE;

CREATE INDEX activities_child_id_idx ON public.activities USING btree (child_id);

CREATE INDEX activities_family_id_idx ON public.activities USING btree (family_id);

CREATE INDEX activities_plan_item_id_idx ON public.activities USING btree (plan_item_id);

CREATE INDEX analytics_events_user_id_idx ON public.analytics_events USING btree (user_id);

CREATE INDEX billing_events_received_idx ON public.billing_events USING btree (received_at DESC);

CREATE INDEX calendar_events_child_id_idx ON public.calendar_events USING btree (child_id);

CREATE INDEX calendar_events_community_event_id_idx ON public.calendar_events USING btree (community_event_id);

CREATE INDEX calendar_events_family_id_date_idx ON public.calendar_events USING btree (family_id, date);

CREATE INDEX calendar_feeds_family_idx ON public.calendar_feeds USING btree (family_id);

CREATE UNIQUE INDEX calendar_feeds_one_active_idx ON public.calendar_feeds USING btree (user_id) WHERE (revoked_at IS NULL);

CREATE INDEX calendar_feeds_user_idx ON public.calendar_feeds USING btree (user_id, created_at DESC);

CREATE INDEX child_content_progress_content_id_idx ON public.child_content_progress USING btree (content_id);

CREATE INDEX child_manuals_child_discipline_idx ON public.child_manuals USING btree (child_id, discipline);

CREATE INDEX child_manuals_family_idx ON public.child_manuals USING btree (family_id);

CREATE INDEX child_milestones_child_id_date_idx ON public.child_milestones USING btree (child_id, date DESC);

CREATE INDEX child_milestones_family_id_idx ON public.child_milestones USING btree (family_id);

CREATE INDEX children_family_id_idx ON public.children USING btree (family_id);

CREATE INDEX community_events_municipality_code_idx ON public.community_events USING btree (municipality_code);

CREATE INDEX community_events_reviewed_by_idx ON public.community_events USING btree (reviewed_by);

CREATE INDEX community_events_status_idx ON public.community_events USING btree (status, ends_at, recurrence_until);

CREATE INDEX community_events_submitted_by_idx ON public.community_events USING btree (submitted_by);

CREATE INDEX family_event_settings_municipality_code_idx ON public.family_event_settings USING btree (municipality_code);

CREATE INDEX family_invites_invited_by_idx ON public.family_invites USING btree (invited_by);

CREATE INDEX family_members_user_id_idx ON public.family_members USING btree (user_id);

CREATE INDEX feedback_answers_user_id_idx ON public.feedback_answers USING btree (user_id);

CREATE INDEX feedback_submissions_family_id_idx ON public.feedback_submissions USING btree (family_id);

CREATE INDEX fin_feedback_responses_family_idx ON public.fin_feedback_responses USING btree (family_id);

CREATE UNIQUE INDEX fin_feedback_responses_lesson_idx ON public.fin_feedback_responses USING btree (user_id, instrument, lesson_id) WHERE (instrument = ANY (ARRAY['I1'::text, 'I2'::text]));

CREATE UNIQUE INDEX fin_feedback_responses_once_idx ON public.fin_feedback_responses USING btree (user_id, instrument) WHERE (instrument = ANY (ARRAY['I3'::text, 'I4'::text]));

CREATE INDEX fin_feedback_responses_read_idx ON public.fin_feedback_responses USING btree (instrument, tier, created_at DESC);

CREATE INDEX fin_feedback_state_family_idx ON public.fin_feedback_state USING btree (family_id);

CREATE INDEX fin_feedback_state_shown_idx ON public.fin_feedback_state USING btree (user_id, shown_at DESC);

CREATE INDEX fin_lesson_discards_tier_idx ON public.fin_lesson_discards USING btree (tier, discarded_on);

CREATE INDEX fin_lessons_child_idx ON public.fin_lessons USING btree (child_id, given_on DESC);

CREATE INDEX fin_lessons_family_idx ON public.fin_lessons USING btree (family_id);

CREATE INDEX fin_profiles_family_id_idx ON public.fin_profiles USING btree (family_id);

CREATE INDEX fin_rituals_family_id_idx ON public.fin_rituals USING btree (family_id);

CREATE INDEX fin_signals_child_idx ON public.fin_signals USING btree (child_id, status);

CREATE INDEX fin_signals_family_id_idx ON public.fin_signals USING btree (family_id);

CREATE INDEX fin_signals_lesson_id_idx ON public.fin_signals USING btree (lesson_id);

CREATE INDEX fin_skill_events_child_idx ON public.fin_skill_events USING btree (child_id, observed_on);

CREATE INDEX fin_skill_events_family_id_idx ON public.fin_skill_events USING btree (family_id);

CREATE INDEX fin_skill_events_signal_id_idx ON public.fin_skill_events USING btree (signal_id);

CREATE INDEX fin_snapshots_family_id_idx ON public.fin_snapshots USING btree (family_id);

CREATE INDEX forum_follows_user_idx ON public.forum_follows USING btree (user_id);

CREATE INDEX forum_posts_author_idx ON public.forum_posts USING btree (author_id, created_at);

CREATE INDEX forum_posts_search_idx ON public.forum_posts USING gin (search_tsv);

CREATE INDEX forum_posts_topic_idx ON public.forum_posts USING btree (topic_id, created_at);

CREATE INDEX forum_reports_pending_idx ON public.forum_reports USING btree (status, created_at);

CREATE UNIQUE INDEX forum_thanks_once_idx ON public.forum_thanks USING btree (topic_id, COALESCE(post_id, '00000000-0000-0000-0000-000000000000'::uuid), user_id);

CREATE INDEX forum_topics_activity_idx ON public.forum_topics USING btree (last_activity_at DESC);

CREATE INDEX forum_topics_author_idx ON public.forum_topics USING btree (author_id, created_at);

CREATE INDEX forum_topics_search_idx ON public.forum_topics USING gin (search_tsv);

CREATE INDEX forum_topics_space_idx ON public.forum_topics USING btree (space, last_activity_at DESC);

CREATE INDEX forum_topics_title_trgm_idx ON public.forum_topics USING gin (forum_unaccent(lower(title)) extensions.gin_trgm_ops);

CREATE INDEX idx_analytics_events_event_created ON public.analytics_events USING btree (event, created_at DESC);

CREATE INDEX idx_analytics_events_family_created ON public.analytics_events USING btree (family_id, created_at DESC);

CREATE INDEX idx_child_progress_child_content ON public.child_content_progress USING btree (child_id, content_id);

CREATE INDEX idx_child_progress_child_status ON public.child_content_progress USING btree (child_id, status);

CREATE INDEX idx_coverage_activity ON public.curriculum_coverage USING btree (activity_id);

CREATE INDEX idx_coverage_curriculum ON public.curriculum_coverage USING btree (curriculum_id);

CREATE INDEX idx_coverage_family ON public.curriculum_coverage USING btree (family_id);

CREATE INDEX idx_coverage_project ON public.curriculum_coverage USING btree (project_id);

CREATE INDEX idx_curriculum_contents_year_disc_period ON public.curriculum_contents USING btree (school_year, discipline, period);

CREATE INDEX idx_curriculum_discipline_key ON public.curriculum_disciplines USING btree (discipline_key);

CREATE INDEX idx_curriculum_school_year ON public.curriculum_disciplines USING btree (school_year);

CREATE INDEX idx_extracurricular_child ON public.extracurricular_activities USING btree (child_id);

CREATE INDEX idx_extracurricular_day ON public.extracurricular_activities USING btree (day_of_week);

CREATE INDEX idx_extracurricular_family ON public.extracurricular_activities USING btree (family_id);

CREATE INDEX idx_family_methodologies_family ON public.family_methodologies USING btree (family_id, priority);

CREATE INDEX idx_family_methodologies_methodology ON public.family_methodologies USING btree (methodology_id);

CREATE INDEX idx_feedback_answers_submission ON public.feedback_answers USING btree (submission_id);

CREATE INDEX idx_feedback_submissions_instrument ON public.feedback_submissions USING btree (instrument, created_at DESC);

CREATE INDEX idx_feedback_submissions_user ON public.feedback_submissions USING btree (user_id, created_at DESC);

CREATE INDEX idx_methodologies_active ON public.methodologies USING btree (is_active) WHERE (is_active = true);

CREATE INDEX idx_methodologies_age ON public.methodologies USING btree (age_min, age_max);

CREATE INDEX idx_methodologies_category ON public.methodologies USING btree (category);

CREATE INDEX idx_methodologies_intensity ON public.methodologies USING btree (intensity);

CREATE INDEX idx_methodology_activities_age ON public.methodology_activities USING btree (age_min, age_max);

CREATE INDEX idx_methodology_activities_discipline ON public.methodology_activities USING btree (discipline_key);

CREATE INDEX idx_methodology_activities_triangulation ON public.methodology_activities USING btree (methodology_id, discipline_key, age_min, age_max);

CREATE INDEX idx_methodology_compatibility_a ON public.methodology_compatibility USING btree (methodology_a_id);

CREATE INDEX idx_methodology_compatibility_b ON public.methodology_compatibility USING btree (methodology_b_id);

CREATE INDEX idx_methodology_principles_methodology ON public.methodology_principles USING btree (methodology_id, sort_order);

CREATE INDEX idx_nexseed_curriculum_area ON public.nexseed_curriculum USING btree (area);

CREATE INDEX idx_nexseed_curriculum_disc ON public.nexseed_curriculum USING btree (discipline_key);

CREATE INDEX idx_nexseed_curriculum_year ON public.nexseed_curriculum USING btree (school_year);

CREATE INDEX idx_reward_redemptions_reward_id ON public.reward_redemptions USING btree (reward_id);

CREATE INDEX literacy_progress_child_id_area_idx ON public.literacy_progress USING btree (child_id, area);

CREATE INDEX mission_completions_child_id_idx ON public.mission_completions USING btree (child_id);

CREATE INDEX mission_completions_mission_id_idx ON public.mission_completions USING btree (mission_id);

CREATE INDEX mission_rewards_family_id_idx ON public.mission_rewards USING btree (family_id);

CREATE INDEX para_ti_leituras_lidas_family_id_idx ON public.para_ti_leituras_lidas USING btree (family_id);

CREATE INDEX program_enrollments_status_idx ON public.program_enrollments USING btree (status, entered_at DESC);

CREATE INDEX program_feedback_round_idx ON public.program_feedback USING btree (round, submitted_at DESC);

CREATE INDEX projects_child_id_idx ON public.projects USING btree (child_id);

CREATE INDEX projects_family_id_idx ON public.projects USING btree (family_id);

CREATE INDEX reward_redemptions_child_id_status_idx ON public.reward_redemptions USING btree (child_id, status);

CREATE INDEX subscriptions_coupon_idx ON public.subscriptions USING btree (coupon) WHERE (coupon IS NOT NULL);

CREATE INDEX subscriptions_family_status_idx ON public.subscriptions USING btree (family_id, status);

CREATE INDEX user_spaces_family_id_idx ON public.user_spaces USING btree (family_id);

CREATE INDEX weekly_plan_items_child_id_idx ON public.weekly_plan_items USING btree (child_id);

CREATE INDEX weekly_plan_items_plan_id_idx ON public.weekly_plan_items USING btree (plan_id);

CREATE INDEX world_missions_family_id_idx ON public.world_missions USING btree (family_id);

CREATE TRIGGER calendar_feeds_before_update BEFORE UPDATE ON public.calendar_feeds FOR EACH ROW EXECUTE FUNCTION calendar_feeds_before_update();

CREATE TRIGGER community_events_guard BEFORE UPDATE ON public.community_events FOR EACH ROW EXECUTE FUNCTION community_events_guard();

CREATE TRIGGER forum_posts_after_insert AFTER INSERT ON public.forum_posts FOR EACH ROW EXECUTE FUNCTION forum_after_write();

CREATE TRIGGER forum_posts_before_update BEFORE UPDATE ON public.forum_posts FOR EACH ROW EXECUTE FUNCTION forum_posts_before_update();

CREATE TRIGGER forum_posts_daily_limit BEFORE INSERT ON public.forum_posts FOR EACH ROW EXECUTE FUNCTION forum_daily_limit();

CREATE TRIGGER forum_posts_recount AFTER DELETE OR UPDATE OF hidden ON public.forum_posts FOR EACH ROW EXECUTE FUNCTION forum_posts_recount();

CREATE TRIGGER forum_reports_after_insert AFTER INSERT ON public.forum_reports FOR EACH ROW EXECUTE FUNCTION forum_reports_after_insert();

CREATE TRIGGER forum_topics_after_insert AFTER INSERT ON public.forum_topics FOR EACH ROW EXECUTE FUNCTION forum_after_write();

CREATE TRIGGER forum_topics_after_update AFTER UPDATE ON public.forum_topics FOR EACH ROW EXECUTE FUNCTION forum_topics_after_update();

CREATE TRIGGER forum_topics_before_update BEFORE UPDATE ON public.forum_topics FOR EACH ROW EXECUTE FUNCTION forum_topics_before_update();

CREATE TRIGGER forum_topics_daily_limit BEFORE INSERT ON public.forum_topics FOR EACH ROW EXECUTE FUNCTION forum_daily_limit();

CREATE TRIGGER on_auth_user_created_family AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user_family();

CREATE TRIGGER set_updated_at_activities BEFORE UPDATE ON public.activities FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at_children BEFORE UPDATE ON public.children FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at_extracurricular BEFORE UPDATE ON public.extracurricular_activities FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at_projects BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_updated_at_weekly_plans BEFORE UPDATE ON public.weekly_plans FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

alter table public.activities enable row level security;

alter table public.ai_usage enable row level security;

alter table public.analytics_events enable row level security;

alter table public.app_config enable row level security;

alter table public.billing_customers enable row level security;

alter table public.billing_events enable row level security;

alter table public.calendar_events enable row level security;

alter table public.calendar_feeds enable row level security;

alter table public.child_content_progress enable row level security;

alter table public.child_manuals enable row level security;

alter table public.child_milestones enable row level security;

alter table public.children enable row level security;

alter table public.community_events enable row level security;

alter table public.curriculum_contents enable row level security;

alter table public.curriculum_coverage enable row level security;

alter table public.curriculum_disciplines enable row level security;

alter table public.extracurricular_activities enable row level security;

alter table public.families enable row level security;

alter table public.family_calendars enable row level security;

alter table public.family_event_settings enable row level security;

alter table public.family_invites enable row level security;

alter table public.family_members enable row level security;

alter table public.family_methodologies enable row level security;

alter table public.family_notification_prefs enable row level security;

alter table public.family_traditions enable row level security;

alter table public.family_trials enable row level security;

alter table public.family_usage enable row level security;

alter table public.family_week_routines enable row level security;

alter table public.feedback_answers enable row level security;

alter table public.feedback_config enable row level security;

alter table public.feedback_submissions enable row level security;

alter table public.feedback_trigger_state enable row level security;

alter table public.fin_feedback_responses enable row level security;

alter table public.fin_feedback_state enable row level security;

alter table public.fin_lesson_discards enable row level security;

alter table public.fin_lessons enable row level security;

alter table public.fin_profiles enable row level security;

alter table public.fin_rituals enable row level security;

alter table public.fin_signals enable row level security;

alter table public.fin_skill_events enable row level security;

alter table public.fin_snapshots enable row level security;

alter table public.forum_config enable row level security;

alter table public.forum_follows enable row level security;

alter table public.forum_posts enable row level security;

alter table public.forum_profiles enable row level security;

alter table public.forum_reports enable row level security;

alter table public.forum_thanks enable row level security;

alter table public.forum_topics enable row level security;

alter table public.literacy_progress enable row level security;

alter table public.methodologies enable row level security;

alter table public.methodology_activities enable row level security;

alter table public.methodology_compatibility enable row level security;

alter table public.methodology_principles enable row level security;

alter table public.mission_completions enable row level security;

alter table public.mission_rewards enable row level security;

alter table public.municipalities enable row level security;

alter table public.nexseed_curriculum enable row level security;

alter table public.para_ti_leituras_lidas enable row level security;

alter table public.pilot_features enable row level security;

alter table public.program_enrollments enable row level security;

alter table public.program_feedback enable row level security;

alter table public.projects enable row level security;

alter table public.reward_redemptions enable row level security;

alter table public.subscriptions enable row level security;

alter table public.sunday_reminders_sent enable row level security;

alter table public.team_admins enable row level security;

alter table public.user_spaces enable row level security;

alter table public.weekly_plan_items enable row level security;

alter table public.weekly_plans enable row level security;

alter table public.world_missions enable row level security;

create policy activities_family on public.activities as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy ai_usage_read_own on public.ai_usage as permissive for SELECT to authenticated using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy analytics_events_insert_own on public.analytics_events as permissive for INSERT to authenticated with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy analytics_events_select_admin on public.analytics_events as permissive for SELECT to authenticated using (( SELECT is_team_admin() AS is_team_admin));

create policy app_config_read on public.app_config as permissive for SELECT to authenticated using (true);

create policy billing_customers_read on public.billing_customers as permissive for SELECT to authenticated using (((family_id = ( SELECT my_family_id() AS my_family_id)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy billing_events_read on public.billing_events as permissive for SELECT to authenticated using (( SELECT is_team_admin() AS is_team_admin));

create policy family_calendar_events on public.calendar_events as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy calendar_feeds_insert_own on public.calendar_feeds as permissive for INSERT to authenticated with check (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id)) AND (revoked_at IS NULL) AND (last_access_at IS NULL) AND (access_count = 0) AND (access_window_start IS NULL)));

create policy calendar_feeds_read_own on public.calendar_feeds as permissive for SELECT to authenticated using (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy calendar_feeds_update_own on public.calendar_feeds as permissive for UPDATE to authenticated using (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id)))) with check (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy child_content_progress_family on public.child_content_progress as permissive for ALL to public using ((child_id IN ( SELECT c.id
   FROM children c
  WHERE (c.family_id IN ( SELECT families.id
           FROM families
          WHERE (families.user_id = ( SELECT auth.uid() AS uid))
        UNION ALL
         SELECT family_members.family_id
           FROM family_members
          WHERE (family_members.user_id = ( SELECT auth.uid() AS uid))))))) with check ((child_id IN ( SELECT c.id
   FROM children c
  WHERE (c.family_id IN ( SELECT families.id
           FROM families
          WHERE (families.user_id = ( SELECT auth.uid() AS uid))
        UNION ALL
         SELECT family_members.family_id
           FROM family_members
          WHERE (family_members.user_id = ( SELECT auth.uid() AS uid)))))));

create policy family_child_manuals on public.child_manuals as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy "Family members can manage their milestones" on public.child_milestones as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy children_family on public.children as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy ce_delete on public.community_events as permissive for DELETE to authenticated using (((submitted_by = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy ce_insert on public.community_events as permissive for INSERT to authenticated with check (((submitted_by = ( SELECT auth.uid() AS uid)) AND (status = 'pendente'::text) AND (reviewed_by IS NULL) AND (reviewed_at IS NULL) AND (rejection_reason IS NULL)));

create policy ce_select on public.community_events as permissive for SELECT to authenticated using (((status = ANY (ARRAY['publicado'::text, 'cancelado'::text])) OR (submitted_by = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy ce_update on public.community_events as permissive for UPDATE to authenticated using (((submitted_by = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin))) with check (((submitted_by = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy curriculum_contents_read_all on public.curriculum_contents as permissive for SELECT to authenticated using (true);

create policy "Família gere a sua cobertura curricular" on public.curriculum_coverage as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy "Família vê a sua cobertura curricular" on public.curriculum_coverage as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy curriculum_public_read on public.curriculum_disciplines as permissive for SELECT to public using (true);

create policy "Família gere as suas atividades extracurriculares" on public.extracurricular_activities as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy "Família vê as suas atividades extracurriculares" on public.extracurricular_activities as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy families_members_read on public.families as permissive for SELECT to public using ((id = ( SELECT my_family_id() AS my_family_id)));

create policy families_select_admin on public.families as permissive for SELECT to authenticated using (( SELECT is_team_admin() AS is_team_admin));

create policy families_self on public.families as permissive for ALL to public using ((user_id = ( SELECT auth.uid() AS uid)));

create policy family_calendars_own on public.family_calendars as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_event_settings_own on public.family_event_settings as permissive for ALL to authenticated using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_invites_delete on public.family_invites as permissive for DELETE to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_invites_insert on public.family_invites as permissive for INSERT to public with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_invites_select on public.family_invites as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_members_select on public.family_members as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_methodologies_delete on public.family_methodologies as permissive for DELETE to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_methodologies_insert on public.family_methodologies as permissive for INSERT to public with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_methodologies_select on public.family_methodologies as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_methodologies_update on public.family_methodologies as permissive for UPDATE to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_notification_prefs_own on public.family_notification_prefs as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_traditions_own on public.family_traditions as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_trials_read on public.family_trials as permissive for SELECT to authenticated using (((family_id = ( SELECT my_family_id() AS my_family_id)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy family_usage_read_own on public.family_usage as permissive for SELECT to authenticated using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_week_routines_own on public.family_week_routines as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy feedback_answers_insert_own on public.feedback_answers as permissive for INSERT to authenticated with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy feedback_answers_select_own_or_admin on public.feedback_answers as permissive for SELECT to authenticated using (((user_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy feedback_answers_update_own on public.feedback_answers as permissive for UPDATE to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy feedback_config_select_all on public.feedback_config as permissive for SELECT to authenticated using (true);

create policy feedback_config_update_admin on public.feedback_config as permissive for UPDATE to authenticated using (( SELECT is_team_admin() AS is_team_admin)) with check (( SELECT is_team_admin() AS is_team_admin));

create policy feedback_submissions_insert_own on public.feedback_submissions as permissive for INSERT to authenticated with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy feedback_submissions_select_own_or_admin on public.feedback_submissions as permissive for SELECT to authenticated using (((user_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy feedback_submissions_update_own on public.feedback_submissions as permissive for UPDATE to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy feedback_trigger_state_insert_own on public.feedback_trigger_state as permissive for INSERT to authenticated with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy feedback_trigger_state_select_own on public.feedback_trigger_state as permissive for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));

create policy feedback_trigger_state_update_own on public.feedback_trigger_state as permissive for UPDATE to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy fin_feedback_responses_insert_own on public.fin_feedback_responses as permissive for INSERT to authenticated with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (user_id = ( SELECT auth.uid() AS uid)) AND ((lesson_id IS NULL) OR (EXISTS ( SELECT 1
   FROM fin_lessons l
  WHERE ((l.id = fin_feedback_responses.lesson_id) AND (l.family_id = ( SELECT my_family_id() AS my_family_id))))))));

create policy fin_feedback_responses_read on public.fin_feedback_responses as permissive for SELECT to authenticated using (((family_id = ( SELECT my_family_id() AS my_family_id)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy fin_feedback_state_insert_own on public.fin_feedback_state as permissive for INSERT to authenticated with check (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy fin_feedback_state_read on public.fin_feedback_state as permissive for SELECT to authenticated using (((user_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy fin_lesson_discards_team_read on public.fin_lesson_discards as permissive for SELECT to authenticated using (( SELECT is_team_admin() AS is_team_admin));

create policy fin_lessons_own on public.fin_lessons as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))));

create policy fin_profiles_own on public.fin_profiles as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))));

create policy fin_rituals_own on public.fin_rituals as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))));

create policy fin_signals_own on public.fin_signals as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))));

create policy fin_skill_events_own on public.fin_skill_events as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))));

create policy fin_snapshots_own on public.fin_snapshots as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))));

create policy forum_config_read on public.forum_config as permissive for SELECT to authenticated using (true);

create policy forum_follows_own on public.forum_follows as permissive for ALL to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check (((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT forum_can_use() AS forum_can_use)));

create policy forum_posts_delete_own on public.forum_posts as permissive for DELETE to authenticated using ((author_id = ( SELECT auth.uid() AS uid)));

create policy forum_posts_insert_own on public.forum_posts as permissive for INSERT to authenticated with check ((( SELECT forum_can_use() AS forum_can_use) AND ( SELECT forum_has_profile() AS forum_has_profile) AND (author_id = ( SELECT auth.uid() AS uid)) AND (NOT hidden)));

create policy forum_posts_read on public.forum_posts as permissive for SELECT to authenticated using ((( SELECT forum_can_use() AS forum_can_use) AND ((NOT hidden) OR (author_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin))));

create policy forum_posts_update_own on public.forum_posts as permissive for UPDATE to authenticated using (((author_id = ( SELECT auth.uid() AS uid)) AND ( SELECT forum_can_use() AS forum_can_use))) with check ((author_id = ( SELECT auth.uid() AS uid)));

create policy forum_profiles_insert_own on public.forum_profiles as permissive for INSERT to authenticated with check (((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT forum_can_use() AS forum_can_use)));

create policy forum_profiles_read on public.forum_profiles as permissive for SELECT to authenticated using (( SELECT forum_can_use() AS forum_can_use));

create policy forum_profiles_update_own on public.forum_profiles as permissive for UPDATE to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check ((user_id = ( SELECT auth.uid() AS uid)));

create policy forum_reports_insert on public.forum_reports as permissive for INSERT to authenticated with check (((reporter_id = ( SELECT auth.uid() AS uid)) AND ( SELECT forum_can_use() AS forum_can_use) AND (status = 'pendente'::text) AND (reason <> 'revisao'::text)));

create policy forum_reports_read_team on public.forum_reports as permissive for SELECT to authenticated using (( SELECT is_team_admin() AS is_team_admin));

create policy forum_thanks_delete_own on public.forum_thanks as permissive for DELETE to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));

create policy forum_thanks_insert_own on public.forum_thanks as permissive for INSERT to authenticated with check (((user_id = ( SELECT auth.uid() AS uid)) AND ( SELECT forum_can_use() AS forum_can_use)));

create policy forum_thanks_read on public.forum_thanks as permissive for SELECT to authenticated using (( SELECT forum_can_use() AS forum_can_use));

create policy forum_topics_delete_own on public.forum_topics as permissive for DELETE to authenticated using ((author_id = ( SELECT auth.uid() AS uid)));

create policy forum_topics_insert_own on public.forum_topics as permissive for INSERT to authenticated with check ((( SELECT forum_can_use() AS forum_can_use) AND ( SELECT forum_has_profile() AS forum_has_profile) AND (author_id = ( SELECT auth.uid() AS uid)) AND (NOT hidden) AND (NOT pinned) AND (solved_post_id IS NULL) AND (NOT author_left)));

create policy forum_topics_read on public.forum_topics as permissive for SELECT to authenticated using ((( SELECT forum_can_use() AS forum_can_use) AND ((NOT hidden) OR (author_id = ( SELECT auth.uid() AS uid)) OR ( SELECT is_team_admin() AS is_team_admin))));

create policy forum_topics_update_own on public.forum_topics as permissive for UPDATE to authenticated using (((author_id = ( SELECT auth.uid() AS uid)) AND ( SELECT forum_can_use() AS forum_can_use))) with check ((author_id = ( SELECT auth.uid() AS uid)));

create policy family_literacy_progress on public.literacy_progress as permissive for ALL to public using ((child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))) with check ((child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id)))));

create policy methodologies_read_all on public.methodologies as permissive for SELECT to authenticated using ((is_active = true));

create policy methodology_activities_read_all on public.methodology_activities as permissive for SELECT to authenticated using (true);

create policy methodology_compatibility_read_all on public.methodology_compatibility as permissive for SELECT to authenticated using (true);

create policy methodology_principles_read_all on public.methodology_principles as permissive for SELECT to authenticated using (true);

create policy completions_family on public.mission_completions as permissive for ALL to public using ((child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id)))));

create policy family_mission_rewards on public.mission_rewards as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id))) with check ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy municipalities_read on public.municipalities as permissive for SELECT to public using (true);

create policy "Leitura pública do currículo NexSeed" on public.nexseed_curriculum as permissive for SELECT to public using (true);

create policy para_ti_lidas_delete_own on public.para_ti_leituras_lidas as permissive for DELETE to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));

create policy para_ti_lidas_insert_own on public.para_ti_leituras_lidas as permissive for INSERT to authenticated with check (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy para_ti_lidas_select_own on public.para_ti_leituras_lidas as permissive for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));

create policy pilot_features_read_own on public.pilot_features as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy program_enrollments_read on public.program_enrollments as permissive for SELECT to authenticated using (((family_id = ( SELECT my_family_id() AS my_family_id)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy program_enrollments_team_delete on public.program_enrollments as permissive for DELETE to authenticated using (( SELECT is_team_admin() AS is_team_admin));

create policy program_enrollments_team_insert on public.program_enrollments as permissive for INSERT to authenticated with check (( SELECT is_team_admin() AS is_team_admin));

create policy program_enrollments_team_update on public.program_enrollments as permissive for UPDATE to authenticated using (( SELECT is_team_admin() AS is_team_admin)) with check (( SELECT is_team_admin() AS is_team_admin));

create policy program_feedback_insert_own on public.program_feedback as permissive for INSERT to authenticated with check (((family_id = ( SELECT my_family_id() AS my_family_id)) AND (submitted_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM program_enrollments e
  WHERE ((e.family_id = program_feedback.family_id) AND (e.status = ANY (ARRAY['ativo'::text, 'terminado'::text])) AND (now() >= program_round_opens_at(e.entered_at, (program_feedback.round)::integer)))))));

create policy program_feedback_read on public.program_feedback as permissive for SELECT to authenticated using (((family_id = ( SELECT my_family_id() AS my_family_id)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy projects_family on public.projects as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy family_reward_redemptions on public.reward_redemptions as permissive for ALL to public using ((child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id))))) with check ((child_id IN ( SELECT children.id
   FROM children
  WHERE (children.family_id = ( SELECT my_family_id() AS my_family_id)))));

create policy subscriptions_read on public.subscriptions as permissive for SELECT to authenticated using (((family_id = ( SELECT my_family_id() AS my_family_id)) OR ( SELECT is_team_admin() AS is_team_admin)));

create policy sunday_reminders_sent_read_own on public.sunday_reminders_sent as permissive for SELECT to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy team_admins_select_own on public.team_admins as permissive for SELECT to public using ((user_id = ( SELECT auth.uid() AS uid)));

create policy user_spaces_insert_own on public.user_spaces as permissive for INSERT to authenticated with check (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy user_spaces_read_family on public.user_spaces as permissive for SELECT to authenticated using (((user_id = ( SELECT auth.uid() AS uid)) OR (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy user_spaces_update_own on public.user_spaces as permissive for UPDATE to authenticated using ((user_id = ( SELECT auth.uid() AS uid))) with check (((user_id = ( SELECT auth.uid() AS uid)) AND (family_id = ( SELECT my_family_id() AS my_family_id))));

create policy plan_items_family on public.weekly_plan_items as permissive for ALL to public using ((plan_id IN ( SELECT weekly_plans.id
   FROM weekly_plans
  WHERE (weekly_plans.family_id = ( SELECT my_family_id() AS my_family_id)))));

create policy plans_family on public.weekly_plans as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

create policy missions_family on public.world_missions as permissive for ALL to public using ((family_id = ( SELECT my_family_id() AS my_family_id)));

revoke all on public.activities from public, anon, authenticated;

revoke all on public.ai_usage from public, anon, authenticated;

revoke all on public.analytics_events from public, anon, authenticated;

revoke all on public.app_config from public, anon, authenticated;

revoke all on public.billing_customers from public, anon, authenticated;

revoke all on public.billing_events from public, anon, authenticated;

revoke all on public.calendar_events from public, anon, authenticated;

revoke all on public.calendar_feeds from public, anon, authenticated;

revoke all on public.child_content_progress from public, anon, authenticated;

revoke all on public.child_manuals from public, anon, authenticated;

revoke all on public.child_milestones from public, anon, authenticated;

revoke all on public.children from public, anon, authenticated;

revoke all on public.community_events from public, anon, authenticated;

revoke all on public.curriculum_contents from public, anon, authenticated;

revoke all on public.curriculum_coverage from public, anon, authenticated;

revoke all on public.curriculum_disciplines from public, anon, authenticated;

revoke all on public.extracurricular_activities from public, anon, authenticated;

revoke all on public.families from public, anon, authenticated;

revoke all on public.family_calendars from public, anon, authenticated;

revoke all on public.family_event_settings from public, anon, authenticated;

revoke all on public.family_invites from public, anon, authenticated;

revoke all on public.family_members from public, anon, authenticated;

revoke all on public.family_methodologies from public, anon, authenticated;

revoke all on public.family_notification_prefs from public, anon, authenticated;

revoke all on public.family_traditions from public, anon, authenticated;

revoke all on public.family_trials from public, anon, authenticated;

revoke all on public.family_usage from public, anon, authenticated;

revoke all on public.family_week_routines from public, anon, authenticated;

revoke all on public.feedback_answers from public, anon, authenticated;

revoke all on public.feedback_config from public, anon, authenticated;

revoke all on public.feedback_submissions from public, anon, authenticated;

revoke all on public.feedback_trigger_state from public, anon, authenticated;

revoke all on public.fin_feedback_responses from public, anon, authenticated;

revoke all on public.fin_feedback_state from public, anon, authenticated;

revoke all on public.fin_lesson_discards from public, anon, authenticated;

revoke all on public.fin_lessons from public, anon, authenticated;

revoke all on public.fin_profiles from public, anon, authenticated;

revoke all on public.fin_rituals from public, anon, authenticated;

revoke all on public.fin_signals from public, anon, authenticated;

revoke all on public.fin_skill_events from public, anon, authenticated;

revoke all on public.fin_snapshots from public, anon, authenticated;

revoke all on public.forum_config from public, anon, authenticated;

revoke all on public.forum_follows from public, anon, authenticated;

revoke all on public.forum_posts from public, anon, authenticated;

revoke all on public.forum_profiles from public, anon, authenticated;

revoke all on public.forum_reports from public, anon, authenticated;

revoke all on public.forum_thanks from public, anon, authenticated;

revoke all on public.forum_topics from public, anon, authenticated;

revoke all on public.literacy_progress from public, anon, authenticated;

revoke all on public.methodologies from public, anon, authenticated;

revoke all on public.methodology_activities from public, anon, authenticated;

revoke all on public.methodology_compatibility from public, anon, authenticated;

revoke all on public.methodology_principles from public, anon, authenticated;

revoke all on public.mission_completions from public, anon, authenticated;

revoke all on public.mission_rewards from public, anon, authenticated;

revoke all on public.municipalities from public, anon, authenticated;

revoke all on public.nexseed_curriculum from public, anon, authenticated;

revoke all on public.para_ti_leituras_lidas from public, anon, authenticated;

revoke all on public.pilot_features from public, anon, authenticated;

revoke all on public.program_enrollments from public, anon, authenticated;

revoke all on public.program_feedback from public, anon, authenticated;

revoke all on public.projects from public, anon, authenticated;

revoke all on public.reward_redemptions from public, anon, authenticated;

revoke all on public.subscriptions from public, anon, authenticated;

revoke all on public.sunday_reminders_sent from public, anon, authenticated;

revoke all on public.team_admins from public, anon, authenticated;

revoke all on public.user_spaces from public, anon, authenticated;

revoke all on public.weekly_plan_items from public, anon, authenticated;

revoke all on public.weekly_plans from public, anon, authenticated;

revoke all on public.world_missions from public, anon, authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.activities to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.activities to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.activities to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.ai_usage to anon;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.ai_usage to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.ai_usage to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.analytics_events to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.analytics_events to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.analytics_events to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.app_config to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.app_config to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.billing_customers to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.billing_customers to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.billing_events to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.billing_events to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.calendar_events to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.calendar_events to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.calendar_events to service_role;

grant INSERT, SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.calendar_feeds to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.calendar_feeds to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_content_progress to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_content_progress to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_content_progress to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_manuals to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_manuals to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_manuals to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_milestones to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_milestones to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.child_milestones to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.children to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.children to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.children to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.community_events to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.community_events to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.community_events to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_contents to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_contents to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_contents to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_coverage to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_coverage to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_coverage to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_disciplines to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_disciplines to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.curriculum_disciplines to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.extracurricular_activities to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.extracurricular_activities to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.extracurricular_activities to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.families to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.families to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.families to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_calendars to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_calendars to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_calendars to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_event_settings to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_event_settings to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_event_settings to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_invites to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_invites to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_invites to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_members to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_members to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_members to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_methodologies to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_methodologies to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_methodologies to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_notification_prefs to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_notification_prefs to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_notification_prefs to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_traditions to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_traditions to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_traditions to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_trials to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_trials to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_usage to anon;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_usage to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_usage to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_week_routines to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_week_routines to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.family_week_routines to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_answers to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_answers to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_answers to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_config to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_config to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_config to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_submissions to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_submissions to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_submissions to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_trigger_state to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_trigger_state to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.feedback_trigger_state to service_role;

grant INSERT, SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_feedback_responses to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_feedback_responses to service_role;

grant INSERT, SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_feedback_state to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_feedback_state to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_lesson_discards to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_lesson_discards to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_lessons to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_lessons to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_lessons to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_profiles to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_profiles to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_profiles to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_rituals to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_rituals to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_rituals to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_signals to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_signals to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_signals to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_skill_events to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_skill_events to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_skill_events to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_snapshots to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_snapshots to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.fin_snapshots to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_config to anon;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_config to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_config to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_follows to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_follows to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_follows to service_role;

grant INSERT, SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_posts to anon;

grant INSERT, SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_posts to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_posts to service_role;

grant INSERT, SELECT, UPDATE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_profiles to anon;

grant INSERT, SELECT, UPDATE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_profiles to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_profiles to service_role;

grant INSERT, SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_reports to anon;

grant INSERT, SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_reports to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_reports to service_role;

grant INSERT, SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_thanks to anon;

grant INSERT, SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_thanks to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_thanks to service_role;

grant INSERT, SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_topics to anon;

grant INSERT, SELECT, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_topics to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.forum_topics to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.literacy_progress to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.literacy_progress to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.literacy_progress to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodologies to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodologies to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodologies to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_activities to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_activities to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_activities to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_compatibility to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_compatibility to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_compatibility to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_principles to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_principles to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.methodology_principles to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.mission_completions to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.mission_completions to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.mission_completions to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.mission_rewards to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.mission_rewards to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.mission_rewards to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.municipalities to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.municipalities to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.municipalities to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.nexseed_curriculum to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.nexseed_curriculum to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.nexseed_curriculum to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.para_ti_leituras_lidas to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.para_ti_leituras_lidas to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.pilot_features to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.pilot_features to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.pilot_features to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.program_enrollments to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.program_enrollments to service_role;

grant INSERT, SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.program_feedback to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.program_feedback to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.projects to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.projects to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.projects to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.reward_redemptions to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.reward_redemptions to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.reward_redemptions to service_role;

grant SELECT, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.subscriptions to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.subscriptions to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.sunday_reminders_sent to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.sunday_reminders_sent to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.sunday_reminders_sent to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.team_admins to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.team_admins to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.team_admins to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.user_spaces to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.user_spaces to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.weekly_plan_items to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.weekly_plan_items to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.weekly_plan_items to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.weekly_plans to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.weekly_plans to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.weekly_plans to service_role;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.world_missions to anon;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.world_missions to authenticated;

grant INSERT, SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN on public.world_missions to service_role;

revoke all on function accept_family_invite(uuid) from public, anon, authenticated; grant execute on function accept_family_invite(uuid) to service_role; grant execute on function accept_family_invite(uuid) to authenticated;

revoke all on function admin_funnel() from public, anon, authenticated; grant execute on function admin_funnel() to authenticated; grant execute on function admin_funnel() to service_role;

revoke all on function admin_weekly_metrics(integer) from public, anon, authenticated; grant execute on function admin_weekly_metrics(integer) to authenticated; grant execute on function admin_weekly_metrics(integer) to service_role;

revoke all on function ai_quota_take(integer) from public, anon, authenticated; grant execute on function ai_quota_take(integer) to authenticated; grant execute on function ai_quota_take(integer) to service_role;

revoke all on function bump_trigger_counter(text) from public, anon, authenticated; grant execute on function bump_trigger_counter(text) to authenticated; grant execute on function bump_trigger_counter(text) to service_role;

revoke all on function calendar_feed_hit(text) from public, anon, authenticated; grant execute on function calendar_feed_hit(text) to service_role;

revoke all on function calendar_feeds_before_update() from public, anon, authenticated; grant execute on function calendar_feeds_before_update() to service_role;

revoke all on function community_events_guard() from public, anon, authenticated; grant execute on function community_events_guard() to public; grant execute on function community_events_guard() to anon; grant execute on function community_events_guard() to authenticated; grant execute on function community_events_guard() to service_role;

revoke all on function family_plan() from public, anon, authenticated; grant execute on function family_plan() to authenticated; grant execute on function family_plan() to service_role;

revoke all on function fin_feedback_answers_valid(text,jsonb) from public, anon, authenticated; grant execute on function fin_feedback_answers_valid(text,jsonb) to authenticated; grant execute on function fin_feedback_answers_valid(text,jsonb) to service_role;

revoke all on function fin_note_discard(uuid) from public, anon, authenticated; grant execute on function fin_note_discard(uuid) to authenticated; grant execute on function fin_note_discard(uuid) to service_role;

revoke all on function fin_usage_metrics() from public, anon, authenticated; grant execute on function fin_usage_metrics() to authenticated; grant execute on function fin_usage_metrics() to service_role;

revoke all on function forum_after_write() from public, anon, authenticated; grant execute on function forum_after_write() to service_role;

revoke all on function forum_can_use() from public, anon, authenticated; grant execute on function forum_can_use() to authenticated; grant execute on function forum_can_use() to service_role;

revoke all on function forum_daily_limit() from public, anon, authenticated; grant execute on function forum_daily_limit() to service_role;

revoke all on function forum_has_profile() from public, anon, authenticated; grant execute on function forum_has_profile() to authenticated; grant execute on function forum_has_profile() to service_role;

revoke all on function forum_moderate(uuid,text,text) from public, anon, authenticated; grant execute on function forum_moderate(uuid,text,text) to authenticated; grant execute on function forum_moderate(uuid,text,text) to service_role;

revoke all on function forum_posts_before_update() from public, anon, authenticated; grant execute on function forum_posts_before_update() to service_role;

revoke all on function forum_posts_recount() from public, anon, authenticated; grant execute on function forum_posts_recount() to service_role;

revoke all on function forum_reports_after_insert() from public, anon, authenticated; grant execute on function forum_reports_after_insert() to service_role;

revoke all on function forum_search(text,integer,integer) from public, anon, authenticated; grant execute on function forum_search(text,integer,integer) to authenticated; grant execute on function forum_search(text,integer,integer) to service_role;

revoke all on function forum_set_open(boolean) from public, anon, authenticated; grant execute on function forum_set_open(boolean) to authenticated; grant execute on function forum_set_open(boolean) to service_role;

revoke all on function forum_set_pinned(uuid,boolean) from public, anon, authenticated; grant execute on function forum_set_pinned(uuid,boolean) to authenticated; grant execute on function forum_set_pinned(uuid,boolean) to service_role;

revoke all on function forum_similar(text) from public, anon, authenticated; grant execute on function forum_similar(text) to authenticated; grant execute on function forum_similar(text) to service_role;

revoke all on function forum_team_ids() from public, anon, authenticated; grant execute on function forum_team_ids() to authenticated; grant execute on function forum_team_ids() to service_role;

revoke all on function forum_topics_after_update() from public, anon, authenticated; grant execute on function forum_topics_after_update() to service_role;

revoke all on function forum_topics_before_update() from public, anon, authenticated; grant execute on function forum_topics_before_update() to service_role;

revoke all on function forum_unaccent(text) from public, anon, authenticated; grant execute on function forum_unaccent(text) to authenticated; grant execute on function forum_unaccent(text) to service_role;

revoke all on function forum_unread_count() from public, anon, authenticated; grant execute on function forum_unread_count() to authenticated; grant execute on function forum_unread_count() to service_role;

revoke all on function forum_unread_count_for(uuid) from public, anon, authenticated; grant execute on function forum_unread_count_for(uuid) to service_role;

revoke all on function funnel_metrics(integer) from public, anon, authenticated; grant execute on function funnel_metrics(integer) to authenticated; grant execute on function funnel_metrics(integer) to service_role;

revoke all on function handle_new_user_family() from public, anon, authenticated; grant execute on function handle_new_user_family() to service_role;

revoke all on function handle_updated_at() from public, anon, authenticated; grant execute on function handle_updated_at() to public; grant execute on function handle_updated_at() to anon; grant execute on function handle_updated_at() to authenticated; grant execute on function handle_updated_at() to service_role;

revoke all on function has_feature(text) from public, anon, authenticated; grant execute on function has_feature(text) to authenticated; grant execute on function has_feature(text) to service_role;

revoke all on function is_team_admin() from public, anon, authenticated; grant execute on function is_team_admin() to authenticated; grant execute on function is_team_admin() to service_role;

revoke all on function my_family_id() from public, anon, authenticated; grant execute on function my_family_id() to service_role; grant execute on function my_family_id() to authenticated;

revoke all on function my_last_survey_at() from public, anon, authenticated; grant execute on function my_last_survey_at() to authenticated; grant execute on function my_last_survey_at() to service_role;

revoke all on function program_answers_valid(integer,jsonb) from public, anon, authenticated; grant execute on function program_answers_valid(integer,jsonb) to authenticated; grant execute on function program_answers_valid(integer,jsonb) to service_role;

revoke all on function program_family_code(uuid) from public, anon, authenticated; grant execute on function program_family_code(uuid) to authenticated; grant execute on function program_family_code(uuid) to service_role;

revoke all on function program_round_opens_at(timestamp with time zone,integer) from public, anon, authenticated; grant execute on function program_round_opens_at(timestamp with time zone,integer) to authenticated; grant execute on function program_round_opens_at(timestamp with time zone,integer) to service_role;

revoke all on function remove_family_member(uuid) from public, anon, authenticated; grant execute on function remove_family_member(uuid) to service_role; grant execute on function remove_family_member(uuid) to authenticated;

revoke all on function retention_candidates(integer) from public, anon, authenticated; grant execute on function retention_candidates(integer) to authenticated; grant execute on function retention_candidates(integer) to service_role;

revoke all on function set_financinhas_enabled(boolean) from public, anon, authenticated; grant execute on function set_financinhas_enabled(boolean) to authenticated; grant execute on function set_financinhas_enabled(boolean) to service_role;

revoke all on function set_plan_item_titles(jsonb) from public, anon, authenticated; grant execute on function set_plan_item_titles(jsonb) to authenticated; grant execute on function set_plan_item_titles(jsonb) to service_role;

revoke all on function trial_days() from public, anon, authenticated; grant execute on function trial_days() to authenticated; grant execute on function trial_days() to service_role;

revoke all on function trial_max_generations() from public, anon, authenticated; grant execute on function trial_max_generations() to authenticated; grant execute on function trial_max_generations() to service_role;

revoke all on function trial_take(date) from public, anon, authenticated; grant execute on function trial_take(date) to authenticated; grant execute on function trial_take(date) to service_role;

revoke all on function usage_take(text,integer) from public, anon, authenticated; grant execute on function usage_take(text,integer) to authenticated; grant execute on function usage_take(text,integer) to service_role;

grant UPDATE (include_study_days, show_child_names, revoked_at) on public.calendar_feeds to authenticated;

grant UPDATE (body) on public.forum_posts to authenticated;

grant UPDATE (title, body, is_question, solved_post_id, region, municipality_code) on public.forum_topics to authenticated;

reset check_function_bodies;
