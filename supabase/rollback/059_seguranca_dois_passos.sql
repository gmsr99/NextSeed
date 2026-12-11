-- Reversão da 059 (T-32): volta ao is_team_admin() sem a regra dos dois passos.
-- Os limites do bucket podem ficar (não fazem mal); a coluna também.
begin;
create or replace function public.is_team_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.team_admins where user_id = auth.uid()); $$;
revoke all on function public.is_team_admin() from public, anon;
grant execute on function public.is_team_admin() to authenticated;
commit;
