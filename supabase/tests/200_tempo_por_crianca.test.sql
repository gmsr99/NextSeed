-- P-04 (migração 060): o tempo de estudo por criança e o verão.
-- As políticas que já existem cobrem as colunas novas: a família lê e grava as
-- suas; outra família não lê nem altera; a equipa não lê. O CHECK só aceita
-- 30, 60, 120, 180 ou nada.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'children' and column_name = 'daily_minutes') then
    raise notice 'sem a 060: teste ignorado';
  end if;
end $$;

-- Duas famílias fictícias e uma pessoa da equipa (sem família)
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000a0200', 'a200@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000b0200', 'b200@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000e0200', 'e200@exemplo.invalid');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0200');
delete from public.families where user_id = '00000000-0000-4000-8000-0000000e0200';
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1a0200', id, 'C1', '2019-01-01', '2º ano' from public.families where user_id = '00000000-0000-4000-8000-0000000a0200';
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c2a0200', id, 'C2', '2021-01-01', 'Pré-escolar 5/6 anos' from public.families where user_id = '00000000-0000-4000-8000-0000000a0200';
insert into public.family_week_routines (family_id, days, outing)
  select id, '["full","full","full","full","short"]'::jsonb, false from public.families where user_id = '00000000-0000-4000-8000-0000000a0200';

-- Sem escolha: as colunas ficam vazias (o plano fica como antes)
select pg_temp.check((select daily_minutes from public.children where id = '00000000-0000-4000-8000-00000c1a0200') is null, 'sem escolha, daily_minutes vazio');
select pg_temp.check((select summer from public.family_week_routines fwr join public.families f on f.id = fwr.family_id where f.user_id = '00000000-0000-4000-8000-0000000a0200') is null, 'sem escolha, summer vazio');

-- A família grava as suas escolhas
select pg_temp.como('00000000-0000-4000-8000-0000000a0200');
update public.children set daily_minutes = 30 where id = '00000000-0000-4000-8000-00000c1a0200';
update public.family_week_routines set summer = '{"from":"06-15","to":"09-15","factor":0.66}'::jsonb;
select pg_temp.check((select daily_minutes from public.children where id = '00000000-0000-4000-8000-00000c1a0200') = 30, 'a família grava os minutos');
select pg_temp.check((select daily_minutes from public.children where id = '00000000-0000-4000-8000-00000c2a0200') is null, 'o irmão sem escolha fica vazio');
select pg_temp.check((select (summer->>'factor')::numeric from public.family_week_routines) = 0.66, 'a família grava o verão');
-- O CHECK recusa outros valores
do $$ begin
  update public.children set daily_minutes = 45 where id = '00000000-0000-4000-8000-00000c1a0200';
  raise exception 'FALHOU: aceitou 45 minutos';
exception when check_violation then null; end $$;
update public.children set daily_minutes = null where id = '00000000-0000-4000-8000-00000c2a0200';
reset role;

-- Outra família não lê nem altera
select pg_temp.como('00000000-0000-4000-8000-0000000b0200');
select pg_temp.check((select count(*) from public.children where id = '00000000-0000-4000-8000-00000c1a0200') = 0, 'outra família não lê a criança');
update public.children set daily_minutes = 180 where id = '00000000-0000-4000-8000-00000c1a0200';
select pg_temp.check((select count(*) from public.family_week_routines) = 0, 'outra família não lê a semana');
update public.family_week_routines set summer = null;
reset role;
select pg_temp.check((select daily_minutes from public.children where id = '00000000-0000-4000-8000-00000c1a0200') = 30, 'outra família não altera os minutos');
select pg_temp.check((select summer from public.family_week_routines fwr join public.families f on f.id = fwr.family_id where f.user_id = '00000000-0000-4000-8000-0000000a0200') is not null, 'outra família não altera o verão');

-- A equipa não lê
select pg_temp.como('00000000-0000-4000-8000-0000000e0200');
select pg_temp.check((select count(*) from public.children where id = '00000000-0000-4000-8000-00000c1a0200') = 0, 'a equipa não lê a criança');
select pg_temp.check((select count(*) from public.family_week_routines) = 0, 'a equipa não lê a semana');
update public.children set daily_minutes = 120 where id = '00000000-0000-4000-8000-00000c1a0200';
reset role;
select pg_temp.check((select daily_minutes from public.children where id = '00000000-0000-4000-8000-00000c1a0200') = 30, 'a equipa não altera os minutos');

-- Anónimo não lê
set local role anon;
do $$ begin
  perform daily_minutes from public.children;
  if found then raise exception 'FALHOU: anónimo leu crianças'; end if;
exception when insufficient_privilege then null; end $$;
reset role;

-- Apagar a família leva as escolhas (cascata de sempre)
delete from public.families where user_id = '00000000-0000-4000-8000-0000000a0200';
select pg_temp.check((select count(*) from public.children where id in ('00000000-0000-4000-8000-00000c1a0200','00000000-0000-4000-8000-00000c2a0200')) = 0, 'as crianças saem com a família');
