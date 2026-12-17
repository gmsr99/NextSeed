-- I-45: espaços por adulto e Financinhas por família. Navegação, não permissões.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a5', 'a5@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b5', 'b5@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000c5', 'c5@exemplo.invalid');
-- C5 entra como membro da família de A5
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-0000000000c5', 'c5@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-0000000000a5';
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000c5';
create temp table fam as select user_id, id from public.families where user_id in ('00000000-0000-4000-8000-0000000000a5', '00000000-0000-4000-8000-0000000000b5');
grant select on fam to authenticated;

select pg_temp.check((select not financinhas_enabled from public.families where user_id = '00000000-0000-4000-8000-0000000000a5'), 'família nova começa sem Financinhas');

-- O membro C5 (não responsável) liga a Financinhas da família
-- (desde a 064, ligar pede o convite de piloto ou a equipa: ver 240_financinhas_so_equipa)
insert into public.pilot_features (family_id, feature) select id, 'financinhas' from fam where user_id = '00000000-0000-4000-8000-0000000000a5';
select pg_temp.como('00000000-0000-4000-8000-0000000000c5');
select pg_temp.check(public.set_financinhas_enabled(true), 'membro liga');
-- e escolhe só a Financinhas
insert into public.user_spaces (user_id, family_id, spaces, last_space)
  values ('00000000-0000-4000-8000-0000000000c5', public.my_family_id(), array['financinhas'], 'financinhas');
reset role;
select pg_temp.check((select financinhas_enabled from public.families where user_id = '00000000-0000-4000-8000-0000000000a5'), 'família ficou ligada');
select pg_temp.check((select not financinhas_enabled from public.families where user_id = '00000000-0000-4000-8000-0000000000b5'), 'a outra família não mudou');

-- A5 vê os espaços da família, mas só escreve os seus
select pg_temp.como('00000000-0000-4000-8000-0000000000a5');
select pg_temp.check((select count(*) from public.user_spaces) = 1, 'vê a linha do membro da família');
insert into public.user_spaces (user_id, family_id, spaces) values ('00000000-0000-4000-8000-0000000000a5', public.my_family_id(), array['nexseed', 'financinhas']);
update public.user_spaces set spaces = array['nexseed'] where user_id = '00000000-0000-4000-8000-0000000000c5';
reset role;
select pg_temp.check((select spaces from public.user_spaces where user_id = '00000000-0000-4000-8000-0000000000c5') = array['financinhas'], 'não mudou os espaços de outro adulto');

-- B5 (outra família) não vê nem escreve na família A
select pg_temp.como('00000000-0000-4000-8000-0000000000b5');
select pg_temp.check((select count(*) from public.user_spaces) = 0, 'outra família não vê espaços');
do $$ begin
  insert into public.user_spaces (user_id, family_id, spaces)
    values ('00000000-0000-4000-8000-0000000000b5', (select id from fam where user_id = '00000000-0000-4000-8000-0000000000a5'), array['nexseed']);
  raise exception 'FALHOU: escreveu com a família de outros';
exception when insufficient_privilege or check_violation then null;
  when others then if sqlerrm like 'FALHOU%' then raise; end if;
end $$;
reset role;

-- CHECK: pelo menos um espaço, só valores conhecidos
do $$ begin
  update public.user_spaces set spaces = array[]::text[] where user_id = '00000000-0000-4000-8000-0000000000a5';
  raise exception 'FALHOU: aceitou zero espaços';
exception when check_violation then null; end $$;
do $$ begin
  update public.user_spaces set spaces = array['outra'] where user_id = '00000000-0000-4000-8000-0000000000a5';
  raise exception 'FALHOU: aceitou um espaço desconhecido';
exception when check_violation then null; end $$;

-- Desligar e voltar a ligar não toca nos dados fin_*
insert into public.children (family_id, name, birth_date, school_year)
  select id, 'C1', '2019-01-01', '1º ano' from fam where user_id = '00000000-0000-4000-8000-0000000000a5';
insert into public.fin_profiles (family_id, child_id, stage)
  select c.family_id, c.id, 'trilho' from public.children c join fam on fam.id = c.family_id where fam.user_id = '00000000-0000-4000-8000-0000000000a5';
select pg_temp.como('00000000-0000-4000-8000-0000000000a5');
select public.set_financinhas_enabled(false);
select public.set_financinhas_enabled(true);
reset role;
select pg_temp.check((select count(*) from public.fin_profiles p join fam on fam.id = p.family_id where fam.user_id = '00000000-0000-4000-8000-0000000000a5') = 1, 'histórico intacto');
select pg_temp.check(not has_function_privilege('anon', 'public.set_financinhas_enabled(boolean)', 'execute'), 'anon não executa');
