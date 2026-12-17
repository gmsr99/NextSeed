-- Reversão da 064: volta à função da 047 (qualquer adulto da família liga ou
-- desliga a Financinhas). Não mexe em dados.
begin;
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
  update public.families set financinhas_enabled = p_on where id = v_family;
  return p_on;
end;
$function$;
revoke execute on function public.set_financinhas_enabled(boolean) from public, anon;
grant execute on function public.set_financinhas_enabled(boolean) to authenticated;
commit;
