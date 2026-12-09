-- Reverte a 056 (semana de experiência). ⚠️ Apaga o estado das experiências
-- (contadores de gerações): só com OK explícito. family_plan volta à da 050.
begin;
drop function if exists public.funnel_metrics(integer);
drop function if exists public.trial_take(date);
drop table if exists public.family_trials;
create or replace function public.family_plan()
  returns text language sql stable security definer set search_path = ''
as $function$
  select case
    when (select auth.uid()) is null then 'comunidade'
    when not coalesce((select billing_enabled from public.app_config where id), false) then 'familia'
    when exists (select 1 from public.subscriptions s where s.family_id = public.my_family_id() and s.status in ('active', 'trialing', 'past_due')) then 'familia'
    else 'comunidade'
  end;
$function$;
drop function if exists public.trial_max_generations();
drop function if exists public.trial_days();
commit;
