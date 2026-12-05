-- 047 — Espaços NexSeed e Financinhas (I-45, 5 dez 2026)
--
-- Separação de NAVEGAÇÃO, não de permissões: os dados continuam a ser da
-- família e a RLS por my_family_id() não muda.
--   1. families.financinhas_enabled: a Financinhas ligada ou desligada para a
--      família. Muda-se pela função set_financinhas_enabled (qualquer adulto da
--      família; a RLS de families só deixa o responsável escrever).
--   2. user_spaces: o que cada adulto usa (nexseed, financinhas ou os dois) e o
--      último espaço aberto. Uma linha por utilizador: a ligação à família está
--      em families.user_id (responsável) e em family_members (convidados).
--   3. Valores iniciais, só na primeira aplicação: famílias que já usaram a
--      Financinhas (dados fin_* ou visitas) ficam ligadas e os seus adultos com
--      os dois espaços; as outras desligadas e os adultos só com a NexSeed.
--      Ninguém perde o que usa hoje.
--
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/047_espacos_nexseed_financinhas.sql

-- 1. Família
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'families' and column_name = 'financinhas_enabled'
  ) then
    alter table public.families add column financinhas_enabled boolean not null default false;
    -- Valor inicial (só agora, para nunca reescrever uma escolha da família)
    update public.families f set financinhas_enabled = true
    where f.id in (
      select family_id from public.fin_profiles
      union select family_id from public.fin_lessons
      union select family_id from public.fin_signals
      union select family_id from public.fin_skill_events
      union select family_id from public.fin_rituals
      union select family_id from public.fin_snapshots
      union select fa.id from public.families fa
        join public.analytics_events e on e.user_id = fa.user_id
        where e.screen like '/financinhas%' or e.event like 'financinhas%'
      union select m.family_id from public.family_members m
        join public.analytics_events e on e.user_id = m.user_id
        where e.screen like '/financinhas%' or e.event like 'financinhas%'
    );
  end if;
end $$;

-- 2. Adulto
create table if not exists public.user_spaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  family_id uuid references public.families(id) on delete cascade,
  spaces text[] not null default array['nexseed']::text[]
    check (cardinality(spaces) between 1 and 2 and spaces <@ array['nexseed', 'financinhas']::text[]),
  last_space text check (last_space is null or last_space in ('nexseed', 'financinhas')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists user_spaces_family_id_idx on public.user_spaces (family_id);
alter table public.user_spaces enable row level security;

drop policy if exists user_spaces_read_family on public.user_spaces;
create policy user_spaces_read_family on public.user_spaces for select to authenticated
  using (user_id = (select auth.uid()) or family_id = (select public.my_family_id()));
drop policy if exists user_spaces_insert_own on public.user_spaces;
create policy user_spaces_insert_own on public.user_spaces for insert to authenticated
  with check (user_id = (select auth.uid()) and family_id = (select public.my_family_id()));
drop policy if exists user_spaces_update_own on public.user_spaces;
create policy user_spaces_update_own on public.user_spaces for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and family_id = (select public.my_family_id()));
revoke all on public.user_spaces from anon;

-- Valores iniciais dos adultos existentes (não reescreve linhas que já existam)
insert into public.user_spaces (user_id, family_id, spaces)
select a.user_id, a.family_id,
  case when f.financinhas_enabled then array['nexseed', 'financinhas'] else array['nexseed'] end
from (
  select user_id, id as family_id from public.families where user_id is not null
  union
  select user_id, family_id from public.family_members where user_id is not null
) a
join public.families f on f.id = a.family_id
on conflict (user_id) do nothing;

-- 3. Ligar ou desligar a Financinhas para a família (qualquer adulto da família)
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
