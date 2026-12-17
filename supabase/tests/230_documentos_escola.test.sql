-- R-19 fase b (migração 063): documentos para a escola guardados na conta.
-- Só a família lê, cria, altera e apaga, e só para as suas crianças; o membro
-- convidado edita a meias; a equipa, outra família e anon não entram; quem e
-- quando gravou vem da base de dados; um documento por criança, tipo e período.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if to_regclass('public.school_documents') is null then
    raise exception 'sem a 063: este teste precisa da migração (npm run db:test -- supabase/migrations/063_documentos_escola.sql)';
  end if;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000a0230', 'a230@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000b0230', 'b230@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000c0230', 'm230@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000e0230', 'e230@exemplo.invalid');
delete from public.families where user_id in ('00000000-0000-4000-8000-0000000c0230', '00000000-0000-4000-8000-0000000e0230');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0230');
create temp table f as select
  (select id from public.families where user_id = '00000000-0000-4000-8000-0000000a0230') fa,
  (select id from public.families where user_id = '00000000-0000-4000-8000-0000000b0230') fb;
grant select on f to authenticated, anon;
insert into public.family_members (family_id, user_id) select fa, '00000000-0000-4000-8000-0000000c0230' from f;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1a0230', fa, 'C1', '2019-01-01', '2º ano' from f;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1b0230', fb, 'C1', '2019-01-01', '2º ano' from f;

-- A grava a ficha; updated_by é sempre quem grava, mesmo que a app diga outra coisa
select pg_temp.como('00000000-0000-4000-8000-0000000a0230');
insert into public.school_documents (family_id, child_id, kind, period, data, updated_by)
  select fa, '00000000-0000-4000-8000-00000c1a0230', 'ficha', '', '{"agrupamento":"AE Teste"}', '00000000-0000-4000-8000-0000000b0230' from f;
select pg_temp.check((select updated_by from public.school_documents where kind = 'ficha') = '00000000-0000-4000-8000-0000000a0230', 'updated_by vem do login');
-- period é opcional (por omissão '')
insert into public.school_documents (family_id, child_id, kind, data)
  select fa, '00000000-0000-4000-8000-00000c1a0230', 'projeto', '{}' from f;
select pg_temp.check((select period from public.school_documents where kind = 'projeto') = '', 'period por omissão é vazio');
-- Um documento por criança, tipo e período; a gravação da app é um upsert
do $$ begin
  insert into public.school_documents (family_id, child_id, kind, period, data)
    select fa, '00000000-0000-4000-8000-00000c1a0230', 'ficha', '', '{}' from f;
  raise exception 'FALHOU: duas fichas para a mesma criança';
exception when unique_violation then null; end $$;
insert into public.school_documents (family_id, child_id, kind, period, data)
  select fa, '00000000-0000-4000-8000-00000c1a0230', 'ficha', '', '{"agrupamento":"AE Novo"}' from f
  on conflict (child_id, kind, period) do update set data = excluded.data;
select pg_temp.check((select data->>'agrupamento' from public.school_documents where kind = 'ficha') = 'AE Novo', 'upsert altera a ficha');
-- Tipo desconhecido não entra
do $$ begin
  insert into public.school_documents (family_id, child_id, kind, data)
    select fa, '00000000-0000-4000-8000-00000c1a0230', 'outro', '{}' from f;
  raise exception 'FALHOU: aceitou um tipo desconhecido';
exception when check_violation then null; end $$;
-- Não grava para a criança de outra família, nem em nome de outra família
do $$ begin
  insert into public.school_documents (family_id, child_id, kind, data)
    select fa, '00000000-0000-4000-8000-00000c1b0230', 'ficha', '{}' from f;
  raise exception 'FALHOU: gravou para a criança de outra família';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.school_documents (family_id, child_id, kind, data)
    select fb, '00000000-0000-4000-8000-00000c1a0230', 'relatorio', '{}' from f;
  raise exception 'FALHOU: gravou com o family_id de outra família';
exception when insufficient_privilege then null; end $$;
-- Não muda o documento para outra família
do $$ begin
  update public.school_documents set family_id = (select fb from f) where kind = 'ficha';
  raise exception 'FALHOU: passou o documento para outra família';
exception when insufficient_privilege then null; end $$;
reset role;

-- O membro convidado lê e edita a meias; updated_by passa a ser ele
select pg_temp.como('00000000-0000-4000-8000-0000000c0230');
select pg_temp.check((select count(*) from public.school_documents) = 2, 'o membro vê os documentos da família');
update public.school_documents set data = '{"agrupamento":"AE Revisto"}' where kind = 'ficha';
reset role;
select pg_temp.check((select updated_by from public.school_documents where kind = 'ficha') = '00000000-0000-4000-8000-0000000c0230', 'updated_by passa ao membro que gravou');

-- Outra família: não vê, não altera, não apaga
select pg_temp.como('00000000-0000-4000-8000-0000000b0230');
select pg_temp.check((select count(*) from public.school_documents) = 0, 'outra família vê documentos');
update public.school_documents set data = '{}';
delete from public.school_documents;
reset role;
select pg_temp.check((select count(*) from public.school_documents where data->>'agrupamento' = 'AE Revisto') = 1, 'outra família alterou ou apagou');

-- A equipa não lê nem mexe
select pg_temp.como('00000000-0000-4000-8000-0000000e0230');
select pg_temp.check((select count(*) from public.school_documents) = 0, 'a equipa lê documentos das famílias');
delete from public.school_documents;
reset role;
select pg_temp.check((select count(*) from public.school_documents) = 2, 'a equipa apagou documentos');

-- anon: sem acesso
do $$ begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  set local role anon;
  perform count(*) from public.school_documents;
  raise exception 'FALHOU: anon leu a tabela';
exception when insufficient_privilege then null; end $$;
reset role;

-- "Apagar estes documentos": a família apaga os seus
select pg_temp.como('00000000-0000-4000-8000-0000000a0230');
delete from public.school_documents where family_id = (select fa from f);
select pg_temp.check((select count(*) from public.school_documents) = 0, 'a família apaga os seus documentos');
reset role;
