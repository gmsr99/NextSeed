-- 064 (relatório de segurança de 17 dez, A2): ligar a Financinhas só para a
-- equipa e para as famílias do piloto. Família sem convite não liga; a equipa
-- liga; o piloto liga; qualquer adulto desliga; quem já está ligado não muda.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if pg_get_functiondef('public.set_financinhas_enabled(boolean)'::regprocedure) not like '%pilot_features%' then
    raise exception 'sem a 064: este teste precisa da migração (npm run db:test -- supabase/migrations/064_financinhas_so_equipa.sql)';
  end if;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000a0240', 'a240@exemplo.invalid'),  -- família sem convite
  ('00000000-0000-4000-8000-0000000b0240', 'b240@exemplo.invalid'),  -- família da equipa
  ('00000000-0000-4000-8000-0000000c0240', 'c240@exemplo.invalid'),  -- família do piloto
  ('00000000-0000-4000-8000-0000000d0240', 'd240@exemplo.invalid');  -- família já ligada
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000b0240');
create temp table f240 as select user_id, id from public.families
  where user_id::text like '00000000-0000-4000-8000-0000000_0240';
grant select on f240 to authenticated;
insert into public.pilot_features (family_id, feature)
  select id, 'financinhas' from f240 where user_id = '00000000-0000-4000-8000-0000000c0240';
update public.families set financinhas_enabled = true
  where user_id = '00000000-0000-4000-8000-0000000d0240';

-- 1. Família sem convite: não liga, e a família fica como estava
select pg_temp.como('00000000-0000-4000-8000-0000000a0240');
do $$ begin
  perform public.set_financinhas_enabled(true);
  raise exception 'FALHOU: família sem convite ligou a Financinhas';
exception when insufficient_privilege then null; end $$;
-- desligar continua livre
select pg_temp.check(public.set_financinhas_enabled(false) = false, 'família sem convite desliga');
reset role;
select pg_temp.check((select not financinhas_enabled from public.families where user_id = '00000000-0000-4000-8000-0000000a0240'), 'família sem convite ficou desligada');

-- 2. Equipa: liga e desliga
select pg_temp.como('00000000-0000-4000-8000-0000000b0240');
select pg_temp.check(public.set_financinhas_enabled(true), 'equipa liga');
reset role;
select pg_temp.check((select financinhas_enabled from public.families where user_id = '00000000-0000-4000-8000-0000000b0240'), 'família da equipa ficou ligada');
select pg_temp.como('00000000-0000-4000-8000-0000000b0240');
select pg_temp.check(public.set_financinhas_enabled(false) = false, 'equipa desliga');
reset role;

-- 3. Piloto: liga
select pg_temp.como('00000000-0000-4000-8000-0000000c0240');
select pg_temp.check(public.set_financinhas_enabled(true), 'família do piloto liga');
reset role;

-- 4. Família já ligada (antes da 064): continua ligada, desliga, e depois de
--    desligar só volta a ligar com convite ou equipa
select pg_temp.check((select financinhas_enabled from public.families where user_id = '00000000-0000-4000-8000-0000000d0240'), 'família já ligada não foi desligada');
select pg_temp.como('00000000-0000-4000-8000-0000000d0240');
select pg_temp.check(public.set_financinhas_enabled(true), 'família já ligada: ligar outra vez não falha');
select pg_temp.check(public.set_financinhas_enabled(false) = false, 'família já ligada desliga');
do $$ begin
  perform public.set_financinhas_enabled(true);
  raise exception 'FALHOU: família sem convite voltou a ligar';
exception when insufficient_privilege then null; end $$;
reset role;

-- 5. Mensagem calma, sem detalhes internos
select pg_temp.como('00000000-0000-4000-8000-0000000a0240');
do $$ begin
  perform public.set_financinhas_enabled(true);
exception when insufficient_privilege then
  if sqlerrm <> 'A Financinhas ainda não está disponível para esta conta.' then
    raise exception 'FALHOU: mensagem inesperada: %', sqlerrm;
  end if;
end $$;
reset role;
select pg_temp.check(not has_function_privilege('anon', 'public.set_financinhas_enabled(boolean)', 'execute'), 'anon não executa');
