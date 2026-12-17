-- 064: Financinhas só para a equipa e para as famílias do piloto
-- (relatório de segurança de 17 dez 2026, achado A2).
--
-- Até o Gemini estar confirmado em faturação paga e o doc 04 fechado, ligar a
-- Financinhas de uma família (p_on = true) só é possível a quem é da equipa
-- (is_team_admin()) ou a uma família com o convite de piloto
-- (pilot_features 'financinhas', migração 032). Desligar continua livre para
-- qualquer adulto da família, como na 047.
--
-- Não mexe em dados: as famílias que já têm a Financinhas ligada continuam
-- ligadas. Desligá-las, se for preciso, é uma operação à parte, com OK do Elton.
-- Idempotente (só create or replace).
-- Reverter: supabase/rollback/064_financinhas_so_equipa.sql

create or replace function public.set_financinhas_enabled(p_on boolean)
  returns boolean
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare v_family uuid := public.my_family_id();
begin
  if v_family is null or p_on is null then
    raise exception 'Sem família associada a esta conta.';
  end if;
  if p_on
     and not coalesce((select f.financinhas_enabled from public.families f where f.id = v_family), false)
     and not public.is_team_admin()
     and not exists (select 1 from public.pilot_features p
                     where p.family_id = v_family and p.feature = 'financinhas') then
    raise exception 'A Financinhas ainda não está disponível para esta conta.'
      using errcode = 'insufficient_privilege';
  end if;
  update public.families set financinhas_enabled = p_on where id = v_family;
  return p_on;
end;
$function$;
revoke execute on function public.set_financinhas_enabled(boolean) from public, anon;
grant execute on function public.set_financinhas_enabled(boolean) to authenticated;
