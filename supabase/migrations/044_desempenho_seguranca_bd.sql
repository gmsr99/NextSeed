-- 044 — Desempenho e segurança da base de dados (T-18, 3 dez 2026)
--
-- 1. Índices nas 31 chaves estrangeiras que não tinham (filtros por família,
--    criança e plano; apagar em cascata). Sem eles, cada página lia tabelas
--    inteiras à medida que as famílias crescem.
-- 2. Políticas RLS: auth.uid(), my_family_id() e is_team_admin() passam a ser
--    calculados uma vez por consulta, em vez de uma vez por linha
--    ("(select …)"). Muda só o desempenho; as regras ficam iguais.
-- 3. Funções SECURITY DEFINER do esquema public deixam de poder ser chamadas
--    por quem não tem sessão (anon).
-- 4. Quota diária de pedidos à IA por família (ai_usage + ai_quota_take),
--    usada pela edge function generate-weekly-plan. Evita que uma conta gaste
--    a quota do Gemini de todas as outras.
--
-- Não apaga nem altera dados. Idempotente (pode correr duas vezes).
-- Reverter: supabase/rollback/044_desempenho_seguranca_bd.sql

-- 1. Índices
create index if not exists children_family_id_idx on public.children (family_id);
create index if not exists weekly_plan_items_plan_id_idx on public.weekly_plan_items (plan_id);
create index if not exists weekly_plan_items_child_id_idx on public.weekly_plan_items (child_id);
create index if not exists activities_family_id_idx on public.activities (family_id);
create index if not exists activities_child_id_idx on public.activities (child_id);
create index if not exists projects_family_id_idx on public.projects (family_id);
create index if not exists projects_child_id_idx on public.projects (child_id);
create index if not exists world_missions_family_id_idx on public.world_missions (family_id);
create index if not exists mission_completions_mission_id_idx on public.mission_completions (mission_id);
create index if not exists mission_completions_child_id_idx on public.mission_completions (child_id);
create index if not exists family_members_user_id_idx on public.family_members (user_id);
create index if not exists child_content_progress_content_id_idx on public.child_content_progress (content_id);
create index if not exists calendar_events_child_id_idx on public.calendar_events (child_id);
create index if not exists mission_rewards_family_id_idx on public.mission_rewards (family_id);
create index if not exists child_milestones_family_id_idx on public.child_milestones (family_id);
create index if not exists analytics_events_user_id_idx on public.analytics_events (user_id);
create index if not exists feedback_submissions_family_id_idx on public.feedback_submissions (family_id);
create index if not exists feedback_answers_user_id_idx on public.feedback_answers (user_id);
create index if not exists activities_plan_item_id_idx on public.activities (plan_item_id);
create index if not exists fin_profiles_family_id_idx on public.fin_profiles (family_id);
create index if not exists fin_signals_family_id_idx on public.fin_signals (family_id);
create index if not exists fin_signals_lesson_id_idx on public.fin_signals (lesson_id);
create index if not exists fin_skill_events_family_id_idx on public.fin_skill_events (family_id);
create index if not exists fin_skill_events_signal_id_idx on public.fin_skill_events (signal_id);
create index if not exists fin_rituals_family_id_idx on public.fin_rituals (family_id);
create index if not exists fin_snapshots_family_id_idx on public.fin_snapshots (family_id);
create index if not exists family_invites_invited_by_idx on public.family_invites (invited_by);
create index if not exists community_events_municipality_code_idx on public.community_events (municipality_code);
create index if not exists community_events_reviewed_by_idx on public.community_events (reviewed_by);
create index if not exists family_event_settings_municipality_code_idx on public.family_event_settings (municipality_code);
create index if not exists calendar_events_community_event_id_idx on public.calendar_events (community_event_id);

-- 2. Políticas: funções calculadas uma vez por consulta
do $$
declare
  p record;
  v_using text;
  v_check text;
  wrap constant text := '(?<!SELECT )\m(auth\.uid\(\)|my_family_id\(\)|public\.my_family_id\(\)|is_team_admin\(\)|public\.is_team_admin\(\))';
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (coalesce(qual, '') ~ wrap or coalesce(with_check, '') ~ wrap)
  loop
    v_using := case when p.qual is null then null else regexp_replace(p.qual, wrap, '(select \1)', 'g') end;
    v_check := case when p.with_check is null then null else regexp_replace(p.with_check, wrap, '(select \1)', 'g') end;
    execute format('alter policy %I on %I.%I%s%s', p.policyname, p.schemaname, p.tablename,
      case when v_using is null then '' else format(' using (%s)', v_using) end,
      case when v_check is null then '' else format(' with check (%s)', v_check) end);
  end loop;
end $$;

-- 3. Sem execução anónima de funções SECURITY DEFINER
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.prosecdef
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('revoke execute on function %s from public, anon', f.sig);
  end loop;
end $$;

-- As que a app usa com sessão continuam abertas a authenticated
do $$
declare n text;
begin
  foreach n in array array['my_family_id()', 'is_team_admin()', 'accept_family_invite(uuid)',
                           'remove_family_member(uuid)', 'admin_funnel()', 'admin_weekly_metrics(integer)']
  loop
    if to_regprocedure('public.' || n) is not null then
      execute format('grant execute on function public.%s to authenticated', n);
    end if;
  end loop;
end $$;

-- 4. Quota diária de pedidos à IA
create table if not exists public.ai_usage (
  family_id uuid not null references public.families(id) on delete cascade,
  day date not null default (now() at time zone 'Europe/Lisbon')::date,
  calls integer not null default 0,
  primary key (family_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists ai_usage_read_own on public.ai_usage;
create policy ai_usage_read_own on public.ai_usage for select to authenticated
  using (family_id = (select public.my_family_id()));
-- Escrever só pela função abaixo (sem políticas de insert/update/delete)
revoke insert, update, delete on public.ai_usage from anon, authenticated;

create or replace function public.ai_quota_take(p_limit integer default 300)
  returns jsonb
  language plpgsql
  security definer
  set search_path = ''
as $function$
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
$function$;
revoke execute on function public.ai_quota_take(integer) from public, anon;
grant execute on function public.ai_quota_take(integer) to authenticated;
