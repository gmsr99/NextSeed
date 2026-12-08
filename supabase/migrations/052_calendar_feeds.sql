-- 052 — Agenda da família na Google Calendar, fase 1 (I-52, 8 dez 2026)
--
--   calendar_feeds   endereços privados (feeds iCalendar) de cada adulto.
--                    Guarda-se só o hash SHA-256 (hex) de um token aleatório
--                    de 32 bytes; o token só existe no endereço do adulto.
--                    Um endereço ativo por adulto. Desligar = revoked_at.
--   app_config.calendar_sync_open
--                    false → só a equipa vê o cartão (até o Elton testar).
--   calendar_feed_hit(hash)
--                    usada só pela edge function calendar-feed (service role):
--                    devolve o endereço se estiver ativo e o adulto ainda for
--                    da família; conta os pedidos (60 por hora e por token).
--
-- RLS: cada adulto vê e gere só os seus endereços (e só da sua família);
-- ninguém apaga a partir do browser; anon nada. Apagar a conta: cascata.
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/052_calendar_feeds.sql

alter table public.app_config add column if not exists calendar_sync_open boolean not null default false;

create table if not exists public.calendar_feeds (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  include_study_days boolean not null default false,
  show_child_names boolean not null default false,
  created_at timestamptz not null default now(),
  last_access_at timestamptz,
  revoked_at timestamptz,
  access_window_start timestamptz,
  access_count integer not null default 0
);
create index if not exists calendar_feeds_user_idx on public.calendar_feeds (user_id, created_at desc);
create index if not exists calendar_feeds_family_idx on public.calendar_feeds (family_id);
-- Um endereço ativo por adulto
create unique index if not exists calendar_feeds_one_active_idx on public.calendar_feeds (user_id) where revoked_at is null;

alter table public.calendar_feeds enable row level security;
drop policy if exists calendar_feeds_read_own on public.calendar_feeds;
create policy calendar_feeds_read_own on public.calendar_feeds for select to authenticated
  using (user_id = (select auth.uid()) and family_id = (select public.my_family_id()));
drop policy if exists calendar_feeds_insert_own on public.calendar_feeds;
create policy calendar_feeds_insert_own on public.calendar_feeds for insert to authenticated
  with check (user_id = (select auth.uid()) and family_id = (select public.my_family_id())
              and revoked_at is null and last_access_at is null and access_count = 0 and access_window_start is null);
drop policy if exists calendar_feeds_update_own on public.calendar_feeds;
create policy calendar_feeds_update_own on public.calendar_feeds for update to authenticated
  using (user_id = (select auth.uid()) and family_id = (select public.my_family_id()))
  with check (user_id = (select auth.uid()) and family_id = (select public.my_family_id()));
revoke all on public.calendar_feeds from anon;
revoke update, delete on public.calendar_feeds from authenticated;
-- O adulto só muda as opções e desliga; o hash e os contadores não mudam
grant update (include_study_days, show_child_names, revoked_at) on public.calendar_feeds to authenticated;

-- Desligado é para sempre: um endereço revogado não volta a funcionar
create or replace function public.calendar_feeds_before_update()
  returns trigger
  language plpgsql
  set search_path = ''
as $function$
begin
  if old.revoked_at is not null and new.revoked_at is distinct from old.revoked_at then
    raise exception 'endereço desligado' using errcode = '42501';
  end if;
  return new;
end;
$function$;
drop trigger if exists calendar_feeds_before_update on public.calendar_feeds;
create trigger calendar_feeds_before_update before update on public.calendar_feeds
  for each row execute function public.calendar_feeds_before_update();
revoke execute on function public.calendar_feeds_before_update() from public, anon, authenticated;

-- Só a edge function (service role) chama isto
create or replace function public.calendar_feed_hit(p_hash text)
  returns table (feed_id uuid, family_id uuid, include_study_days boolean, show_child_names boolean, limited boolean)
  language plpgsql
  security definer
  set search_path = ''
as $function$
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
$function$;
revoke execute on function public.calendar_feed_hit(text) from public, anon, authenticated;
grant execute on function public.calendar_feed_hit(text) to service_role;
