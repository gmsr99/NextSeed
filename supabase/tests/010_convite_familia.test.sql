-- T-16: quem aceita um convite fica na família que o convidou e vê os dados
-- dela; não vê os de outras famílias. Corre numa transação desfeita.

create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

-- Dono A (família com uma criança) e outra família X
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'dono@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000f1', 'outra@exemplo.invalid');
insert into public.children (family_id, name, birth_date, school_year)
  select id, 'C1', '2019-01-01', '1º ano' from public.families where user_id = '00000000-0000-4000-8000-0000000000a1';
insert into public.children (family_id, name, birth_date, school_year)
  select id, 'C1', '2018-01-01', '2º ano' from public.families where user_id = '00000000-0000-4000-8000-0000000000f1';
create temp table fa as select id from public.families where user_id = '00000000-0000-4000-8000-0000000000a1';
grant select on fa to authenticated;

-- 1. Convite para um email sem conta: a conta nova não ganha família própria
insert into public.family_invites (family_id, email, invited_by, status)
  select id, 'convidado@exemplo.invalid', '00000000-0000-4000-8000-0000000000a1', 'pending' from fa;
insert into auth.users (id, email, raw_user_meta_data)
  select '00000000-0000-4000-8000-0000000000b1', 'convidado@exemplo.invalid', jsonb_build_object('family_id', id) from fa;
select pg_temp.check(not exists (select 1 from public.families where user_id = '00000000-0000-4000-8000-0000000000b1'),
  'convidado não devia ter família própria');

-- 2. Aceitar: fica na família do convite e vê a criança dela, não a da outra família
select pg_temp.como('00000000-0000-4000-8000-0000000000b1');
select public.accept_family_invite((select id from fa));
select pg_temp.check(public.my_family_id() = (select id from fa), 'my_family_id devia ser a família do convite');
select pg_temp.check((select count(*) from public.children) = 1, 'devia ver exatamente 1 criança (a da família)');
select pg_temp.check((select count(*) from public.families) = 1, 'devia ver só a sua família');
reset role;

-- 3. Metadados com family_id mas sem convite pendente: conta normal, com família própria
insert into auth.users (id, email, raw_user_meta_data)
  select '00000000-0000-4000-8000-0000000000c1', 'intruso@exemplo.invalid', jsonb_build_object('family_id', id) from fa;
select pg_temp.check(exists (select 1 from public.families where user_id = '00000000-0000-4000-8000-0000000000c1'),
  'sem convite devia ter família própria');
select pg_temp.como('00000000-0000-4000-8000-0000000000c1');
select pg_temp.check((select count(*) from public.children) = 0, 'intruso não pode ver crianças de outra família');
reset role;

-- 4. Conta com família com dados: o convite é recusado e nada se apaga
insert into public.family_invites (family_id, email, invited_by, status)
  select id, 'outra@exemplo.invalid', '00000000-0000-4000-8000-0000000000a1', 'pending' from fa;
select pg_temp.como('00000000-0000-4000-8000-0000000000f1');
do $$ begin
  perform public.accept_family_invite((select id from fa));
  raise exception 'FALHOU: devia recusar o convite';
exception when others then
  if sqlerrm not like 'Esta conta já tem%' then raise; end if;
end $$;
reset role;
select pg_temp.check((select count(*) from public.children c join public.families f on f.id = c.family_id
  where f.user_id = '00000000-0000-4000-8000-0000000000f1') = 1, 'a criança da outra família tem de continuar lá');

-- 5. Anónimos não aceitam convites
select pg_temp.check(not has_function_privilege('anon', 'public.accept_family_invite(uuid)', 'execute'), 'anon não pode executar');
