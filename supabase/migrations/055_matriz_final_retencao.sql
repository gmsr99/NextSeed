-- 055 — Matriz grátis/pago final e retenção das contas grátis em ENSAIO
-- (I-04, noite 3, 10 dez 2026)
--
--   app_config.free_features   passa à matriz final (src/lib/billing/plans.ts;
--                              o teste billingPlans.test.ts compara as duas).
--                              É configuração, não dados de famílias.
--   app_config.retention_enabled  false: a retenção só existe em ensaio
--                              (uma lista para a equipa). Não se enviam emails
--                              nem se apaga nada. A validar pelo jurista (Q-23).
--   retention_candidates(meses)   contas sem atividade há N meses (por omissão 9),
--                              só para a equipa, sem nomes nem emails: código
--                              da família, última atividade, fotos guardadas.
--
-- "Atividade" (spec I-04 › Retenção): entrar na app (último início de sessão
-- de qualquer adulto da família, ou um evento de sessão na app), registar no
-- Diário, gerar um plano. Com a faturação desligada, contam todas as famílias;
-- com ela ligada, só as do Comunidade (sem subscrição paga).
-- Não apaga nem altera dados de famílias. Idempotente.
-- Reverter: supabase/rollback/055_matriz_final_retencao.sql

alter table public.app_config add column if not exists retention_enabled boolean not null default false;

update public.app_config
   set free_features = array['forum', 'agenda_comunidade', 'agenda_familia', 'para_ti', 'diario', 'exportar_dados', 'plano_experiencia', 'rumo_previsualizacao', 'financinhas_trilho_1'],
       updated_at = now()
 where id
   and free_features is distinct from array['forum', 'agenda_comunidade', 'agenda_familia', 'para_ti', 'diario', 'exportar_dados', 'plano_experiencia', 'rumo_previsualizacao', 'financinhas_trilho_1'];

create or replace function public.retention_candidates(p_months integer default 9)
  returns table (codigo text, ultima_atividade timestamptz, meses_sem_atividade numeric, fotos integer, aviso_em date, fotos_apagadas_em date)
  language plpgsql
  stable
  security definer
  set search_path = ''
as $function$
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
$function$;
revoke execute on function public.retention_candidates(integer) from public, anon;
grant execute on function public.retention_candidates(integer) to authenticated;
