-- 056 — Semana de experiência e funil até ao 1.º plano (I-58, 10 dez 2026)
--
--   family_trials        estado da semana de experiência de cada família:
--                        início (= conta criada), a semana do plano de
--                        experiência (a 1.ª semana gerada) e o contador de
--                        gerações. Escrito só pelo servidor (trial_take).
--   trial_take(semana)   chamado pela edge function generate-weekly-plan antes
--                        de cada geração do plano (purpose "plano"). Conta
--                        sempre (para o funil); só trava com a faturação
--                        ligada: outra semana sem o Família, ou mais de 20
--                        gerações na experiência.
--   family_plan()        com a faturação ligada, devolve "familia" nos 7 dias
--                        da experiência (has_feature segue).
--   funnel_metrics()     funil só com agregados, só para a equipa.
--
-- RLS: a família lê a sua linha; ninguém escreve a partir do browser; a
-- equipa lê tudo; anon nada. Apagar a conta: cascata.
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/056_semana_experiencia.sql

create table if not exists public.family_trials (
  family_id uuid primary key references public.families(id) on delete cascade,
  started_at timestamptz not null,
  trial_week date,
  generations integer not null default 0 check (generations >= 0),
  updated_at timestamptz not null default now()
);
alter table public.family_trials enable row level security;
drop policy if exists family_trials_read on public.family_trials;
create policy family_trials_read on public.family_trials for select to authenticated
  using (family_id = (select public.my_family_id()) or (select public.is_team_admin()));
revoke all on public.family_trials from anon;
revoke insert, update, delete on public.family_trials from authenticated;

-- Dias e teto (iguais a TRIAL em src/lib/billing/plans.ts)
create or replace function public.trial_days() returns integer language sql immutable set search_path = '' as $$ select 7 $$;
create or replace function public.trial_max_generations() returns integer language sql immutable set search_path = '' as $$ select 20 $$;

create or replace function public.trial_take(p_week date)
  returns jsonb
  language plpgsql
  security definer
  set search_path = ''
as $function$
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
$function$;
revoke execute on function public.trial_take(date) from public, anon;
grant execute on function public.trial_take(date) to authenticated;

-- family_plan: igual à 050, mais os 7 dias da experiência
create or replace function public.family_plan()
  returns text
  language sql
  stable
  security definer
  set search_path = ''
as $function$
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
$function$;
revoke execute on function public.family_plan() from public, anon;
grant execute on function public.family_plan() to authenticated, service_role;

-- Funil (só agregados): conta criada → crianças → 1.º plano → regenerações →
-- manual juntado → outra semana pedida → Família
create or replace function public.funnel_metrics(p_days integer default 90)
  returns jsonb
  language plpgsql
  stable
  security definer
  set search_path = ''
as $function$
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
$function$;
revoke execute on function public.funnel_metrics(integer) from public, anon;
grant execute on function public.funnel_metrics(integer) to authenticated;
revoke execute on function public.trial_days() from public, anon;
grant execute on function public.trial_days() to authenticated, service_role;
revoke execute on function public.trial_max_generations() from public, anon;
grant execute on function public.trial_max_generations() to authenticated, service_role;
