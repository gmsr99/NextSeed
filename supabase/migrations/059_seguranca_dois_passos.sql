-- T-32 · Segurança: verificação em dois passos para a equipa e limites do
-- bucket das fotos. Só aditiva. Número 059 porque o 057 (I-57) e o 058 (I-56)
-- já estavam reservados; não depende de nenhuma das duas.
--
-- 1. app_config.team_mfa_required (desligada). Quando a equipa a ligar, as
--    funções e políticas da equipa (tudo o que usa is_team_admin()) só deixam
--    passar uma sessão com o segundo passo feito (aal2). As famílias não mudam.
-- 2. Bucket activity-photos: só imagens e no máximo 15 MB por ficheiro (antes
--    não tinha limites). As fotos são comprimidas no browser para ~350 KB.

alter table public.app_config add column if not exists team_mfa_required boolean not null default false;

-- A sessão atual cumpre a regra dos dois passos da equipa?
create or replace function public.team_mfa_ok()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not coalesce((select c.team_mfa_required from public.app_config c limit 1), false)
      or coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;
revoke all on function public.team_mfa_ok() from public, anon;
grant execute on function public.team_mfa_ok() to authenticated;

-- Mesma assinatura e mesmo uso de antes, com a regra dos dois passos
create or replace function public.is_team_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.team_admins where user_id = (select auth.uid()))
     and public.team_mfa_ok();
$$;
revoke all on function public.is_team_admin() from public, anon;
grant execute on function public.is_team_admin() to authenticated;

do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'storage' and table_name = 'buckets' and column_name = 'allowed_mime_types') then
    update storage.buckets
       set file_size_limit = 15728640,
           allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif']
     where id = 'activity-photos'
       and (file_size_limit is null or allowed_mime_types is null);
  end if;
end $$;
