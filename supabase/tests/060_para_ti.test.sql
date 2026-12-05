-- CUI-01: cada adulto vê e escreve só as suas leituras lidas.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a6', 'a6@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b6', 'b6@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000c6', 'c6@exemplo.invalid');
-- C6 entra como membro da família de A6
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-0000000000c6', 'c6@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-0000000000a6';
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000c6';
create temp table fam6 as select user_id, id from public.families where user_id in ('00000000-0000-4000-8000-0000000000a6', '00000000-0000-4000-8000-0000000000b6');
grant select on fam6 to authenticated;

-- A6 marca uma leitura
select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
insert into public.para_ti_leituras_lidas (user_id, family_id, leitura_id)
  values ('00000000-0000-4000-8000-0000000000a6', public.my_family_id(), 'uma-so-coisa');
select pg_temp.check((select count(*) from public.para_ti_leituras_lidas) = 1, 'A6 vê a sua leitura');
reset role;

-- C6 (mesma família) não vê as leituras de A6 e marca as suas
select pg_temp.como('00000000-0000-4000-8000-0000000000c6');
select pg_temp.check((select count(*) from public.para_ti_leituras_lidas) = 0, 'as leituras são pessoais');
insert into public.para_ti_leituras_lidas (user_id, family_id, leitura_id)
  values ('00000000-0000-4000-8000-0000000000c6', public.my_family_id(), 'dizer-o-que-ves');
delete from public.para_ti_leituras_lidas where leitura_id = 'uma-so-coisa';
reset role;
select pg_temp.check((select count(*) from public.para_ti_leituras_lidas where user_id = '00000000-0000-4000-8000-0000000000a6') = 1, 'C6 não apagou a leitura de A6');

-- B6 (outra família) não escreve em nome de outro nem com a família de outros
select pg_temp.como('00000000-0000-4000-8000-0000000000b6');
select pg_temp.check((select count(*) from public.para_ti_leituras_lidas) = 0, 'outra família não vê nada');
do $$ begin
  insert into public.para_ti_leituras_lidas (user_id, family_id, leitura_id)
    values ('00000000-0000-4000-8000-0000000000b6', (select id from fam6 where user_id = '00000000-0000-4000-8000-0000000000a6'), 'o-teu-tempo');
  raise exception 'FALHOU: escreveu com a família de outros';
exception when insufficient_privilege or check_violation then null;
  when others then if sqlerrm like 'FALHOU%' then raise; end if;
end $$;
do $$ begin
  insert into public.para_ti_leituras_lidas (user_id, family_id, leitura_id)
    values ('00000000-0000-4000-8000-0000000000a6', (select id from fam6 where user_id = '00000000-0000-4000-8000-0000000000b6'), 'o-teu-tempo');
  raise exception 'FALHOU: escreveu em nome de outro adulto';
exception when insufficient_privilege or check_violation then null;
  when others then if sqlerrm like 'FALHOU%' then raise; end if;
end $$;
reset role;

-- O id da leitura só aceita o formato dos ids do conteúdo
do $$ begin
  insert into public.para_ti_leituras_lidas (user_id, family_id, leitura_id)
    values ('00000000-0000-4000-8000-0000000000a6', (select id from fam6 where user_id = '00000000-0000-4000-8000-0000000000a6'), 'Texto livre <script>');
  raise exception 'FALHOU: aceitou um id fora do formato';
exception when check_violation then null; end $$;
