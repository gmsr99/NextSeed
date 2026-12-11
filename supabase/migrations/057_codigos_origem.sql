-- I-57 · Códigos de origem por canal. Só aditiva.
-- Spec: docs/specs/I-57_codigos_origem.md

create table if not exists public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{2,32}$'),
  channel text not null check (channel in ('instagram','facebook','whatsapp','youtube','site','email','presencial','parceiro','imprensa','outro')),
  crm_org_id uuid,  -- organização do CRM (I-56, migração 058)
  active boolean not null default true,
  stripe_promotion_code text check (stripe_promotion_code is null or stripe_promotion_code ~ '^[A-Za-z0-9_-]{1,64}$'),  -- sem uso por agora
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.referral_codes enable row level security;

drop policy if exists referral_codes_team_select on public.referral_codes;
create policy referral_codes_team_select on public.referral_codes for select to authenticated using ((select public.is_team_admin()));
drop policy if exists referral_codes_team_insert on public.referral_codes;
create policy referral_codes_team_insert on public.referral_codes for insert to authenticated with check ((select public.is_team_admin()));
drop policy if exists referral_codes_team_update on public.referral_codes;
create policy referral_codes_team_update on public.referral_codes for update to authenticated using ((select public.is_team_admin())) with check ((select public.is_team_admin()));
drop policy if exists referral_codes_team_delete on public.referral_codes;
create policy referral_codes_team_delete on public.referral_codes for delete to authenticated using ((select public.is_team_admin()));
revoke all on public.referral_codes from anon;

alter table public.families add column if not exists signup_source text;
create index if not exists families_signup_source_idx on public.families (signup_source) where signup_source is not null;

-- Grava a origem a partir dos metadados da conta, só se o código existir e estiver ativo
create or replace function public.families_set_signup_source()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_raw text;
begin
  select upper(btrim(u.raw_user_meta_data->>'origem')) into v_raw from auth.users u where u.id = new.user_id;
  new.signup_source := (select r.code from public.referral_codes r where r.code = v_raw and r.active limit 1);
  return new;
exception when others then
  new.signup_source := null;  -- nunca impede a criação da família
  return new;
end;
$$;
revoke all on function public.families_set_signup_source() from public, anon, authenticated;

drop trigger if exists families_signup_source_ins on public.families;
create trigger families_signup_source_ins before insert on public.families
  for each row execute function public.families_set_signup_source();

-- A origem grava-se uma vez: não muda depois
create or replace function public.families_keep_signup_source()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.signup_source := old.signup_source;
  return new;
end;
$$;
revoke all on function public.families_keep_signup_source() from public, anon, authenticated;

drop trigger if exists families_signup_source_upd on public.families;
create trigger families_signup_source_upd before update of signup_source on public.families
  for each row execute function public.families_keep_signup_source();

-- Só agregados, só equipa (ponto de ligação do I-56, secção 10)
create or replace function public.origin_code_stats(ids uuid[] default null, desde timestamptz default null)
returns table (code_id uuid, registos bigint, ativacoes bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_team_admin() then
    raise exception 'sem permissão' using errcode = '42501';
  end if;
  return query
    select r.id,
           count(f.id),
           count(f.id) filter (where exists (
             select 1 from public.weekly_plans wp
             where wp.family_id = f.id
               and exists (select 1 from public.weekly_plan_items i where i.plan_id = wp.id)))
    from public.referral_codes r
    left join public.families f on f.signup_source = r.code and (desde is null or f.created_at >= desde)
    where ids is null or r.id = any(ids)
    group by r.id;
end;
$$;
revoke all on function public.origin_code_stats(uuid[], timestamptz) from public, anon;
grant execute on function public.origin_code_stats(uuid[], timestamptz) to authenticated;
