-- I-67 (migração 062): "Foi engano" no último "Vi isto".
-- Só o último registo de cada missão, com 7 dias ou menos, da própria família
-- (responsável ou membro convidado); o passo volta ao anterior; nada fica do
-- registo apagado; outra família, a equipa e anon são recusados.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if to_regprocedure('public.mission_mastery_undo_last(uuid)') is null then
    raise exception 'sem a 062: este teste precisa da migração (npm run db:test -- supabase/migrations/062_missoes_foi_engano.sql)';
  end if;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000a0220', 'a220@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000c0220', 'm220@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000b0220', 'b220@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000e0220', 'e220@exemplo.invalid');
delete from public.families where user_id in ('00000000-0000-4000-8000-0000000c0220', '00000000-0000-4000-8000-0000000e0220');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0220');
create temp table f as select
  (select id from public.families where user_id = '00000000-0000-4000-8000-0000000a0220') fa,
  (select id from public.families where user_id = '00000000-0000-4000-8000-0000000b0220') fb;
grant select on f to authenticated, anon;
insert into public.family_members (family_id, user_id) select fa, '00000000-0000-4000-8000-0000000c0220' from f;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1a0220', fa, 'C1', '2020-01-01', '1º ano' from f;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1b0220', fb, 'C1', '2020-01-01', '1º ano' from f;
-- A C1 já tinha concluído "Preparar a Mesa" (m03): começa no passo 1
insert into public.mission_completions (child_id, template_mission_id, reflection, points_earned)
  values ('00000000-0000-4000-8000-00000c1a0220', 'm03', 'Feliz', 0);

-- Ids fixos para os registos (para os chamar como outras pessoas)
create temp table ev (nome text primary key, id uuid);
insert into ev values
  ('m03_2', '00000000-0000-4000-8000-0000e0030002'),
  ('m03_3', '00000000-0000-4000-8000-0000e0030003'),
  ('m01_1', '00000000-0000-4000-8000-0000e0010001'),
  ('m05_1', '00000000-0000-4000-8000-0000e0050001'),
  ('b_1',   '00000000-0000-4000-8000-0000e00b0001');
grant select on ev to authenticated, anon;
create or replace function pg_temp.e(n text) returns uuid language sql as $$ select id from pg_temp.ev where nome = n $$;
create or replace function pg_temp.nivel(m text) returns smallint language sql as $$
  select level from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c1a0220' and mission_id = m $$;

select pg_temp.como('00000000-0000-4000-8000-0000000a0220');
insert into public.mission_mastery_events (id, family_id, child_id, mission_id, level, note)
  select pg_temp.e('m03_2'), fa, '00000000-0000-4000-8000-00000c1a0220', 'm03', 2, 'Só precisou de uma dica' from f;
insert into public.mission_mastery_events (id, family_id, child_id, mission_id, level, note)
  select pg_temp.e('m03_3'), fa, '00000000-0000-4000-8000-00000c1a0220', 'm03', 3, 'Nota do engano' from f;
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000b0220');
insert into public.mission_mastery_events (id, family_id, child_id, mission_id, level)
  select pg_temp.e('b_1'), fb, '00000000-0000-4000-8000-00000c1b0220', 'm01', 1 from f;
reset role;
-- O registo do passo 3 foi feito "ontem"; o do passo 2 antes
update public.mission_mastery_events set observed_at = now() - interval '1 day' where id = pg_temp.e('m03_3');
update public.mission_mastery_events set observed_at = now() - interval '2 days' where id = pg_temp.e('m03_2');

-- Outra família, a equipa e anon: recusados, e nada muda
select pg_temp.como('00000000-0000-4000-8000-0000000b0220');
do $$ begin
  perform public.mission_mastery_undo_last(pg_temp.e('m03_3'));
  raise exception 'FALHOU: outra família apagou um registo';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000e0220');
do $$ begin
  perform public.mission_mastery_undo_last(pg_temp.e('m03_3'));
  raise exception 'FALHOU: a equipa apagou um registo';
exception when insufficient_privilege then null; end $$;
reset role;
do $$ begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  set local role anon;
  perform public.mission_mastery_undo_last(pg_temp.e('m03_3'));
  raise exception 'FALHOU: anon apagou um registo';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.check(exists (select 1 from public.mission_mastery_events where id = pg_temp.e('m03_3')), 'o registo continua depois das recusas');
select pg_temp.check(pg_temp.nivel('m03') = 3, 'o passo continua no 3 depois das recusas');

-- A família: não pode apagar um registo que não é o último
select pg_temp.como('00000000-0000-4000-8000-0000000a0220');
do $$ begin
  perform public.mission_mastery_undo_last(pg_temp.e('m03_2'));
  raise exception 'FALHOU: apagou um registo que não é o último';
exception when invalid_parameter_value then null; end $$;
-- Nem um que não existe, nem sem id
do $$ begin
  perform public.mission_mastery_undo_last(gen_random_uuid());
  raise exception 'FALHOU: aceitou um registo que não existe';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.mission_mastery_undo_last(null);
  raise exception 'FALHOU: aceitou um id vazio';
exception when insufficient_privilege then null; end $$;
-- Nem o da outra família, mesmo sabendo o id
do $$ begin
  perform public.mission_mastery_undo_last(pg_temp.e('b_1'));
  raise exception 'FALHOU: apagou um registo de outra família';
exception when insufficient_privilege then null; end $$;
reset role;

-- O membro convidado apaga o último: o passo volta ao 2 e a nota desaparece
select pg_temp.como('00000000-0000-4000-8000-0000000c0220');
select pg_temp.check(public.mission_mastery_undo_last(pg_temp.e('m03_3')) = 2, 'devolve o passo anterior (2)');
select pg_temp.check(pg_temp.nivel('m03') = 2, 'o passo voltou ao 2');
select pg_temp.check(not exists (select 1 from public.mission_mastery_events where id = pg_temp.e('m03_3')), 'o registo foi apagado');
select pg_temp.check(not exists (select 1 from public.mission_mastery_events where note = 'Nota do engano'), 'a nota foi apagada');
select pg_temp.check((select count(*) from public.mission_mastery_events) = 1, 'fica só o registo do passo 2');
reset role;
select pg_temp.check((select updated_at from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c1a0220' and mission_id = 'm03')
  = (select observed_at from public.mission_mastery_events where id = pg_temp.e('m03_2')), 'a data do passo é a do registo que ficou');
-- Nada fica do registo apagado (nenhuma linha com o id, em nenhuma tabela da família que o referisse)
select pg_temp.check((select count(*) from public.mission_mastery_events where id = pg_temp.e('m03_3')) = 0, 'nada fica do registo apagado');
-- O registo da outra família continua
select pg_temp.check(exists (select 1 from public.mission_mastery_events where id = pg_temp.e('b_1')), 'o registo da outra família continua');

-- 7 dias: com 8 dias, recusado; com 6 dias e 23 horas, aceite
update public.mission_mastery_events set observed_at = now() - interval '8 days' where id = pg_temp.e('m03_2');
select pg_temp.como('00000000-0000-4000-8000-0000000a0220');
do $$ begin
  perform public.mission_mastery_undo_last(pg_temp.e('m03_2'));
  raise exception 'FALHOU: apagou um registo com mais de 7 dias';
exception when invalid_parameter_value then null; end $$;
reset role;
select pg_temp.check(pg_temp.nivel('m03') = 2, 'com mais de 7 dias o passo não muda');
update public.mission_mastery_events set observed_at = now() - interval '6 days 23 hours' where id = pg_temp.e('m03_2');
select pg_temp.como('00000000-0000-4000-8000-0000000a0220');
-- Missão concluída: do 2 volta ao 1 (o passo deduzido da conclusão)
select pg_temp.check(public.mission_mastery_undo_last(pg_temp.e('m03_2')) = 1, 'do 2 volta ao 1');
select pg_temp.check(pg_temp.nivel('m03') = 1, 'o passo ficou no 1');
-- Depois do engano, "Vi isto" volta a funcionar a partir do passo certo
insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
  select fa, '00000000-0000-4000-8000-00000c1a0220', 'm03', 2 from f;
select pg_temp.check(pg_temp.nivel('m03') = 2, 'Vi isto volta a subir depois do engano');

-- Missão nova (nunca concluída): do 1 volta a "ainda por começar"
insert into public.mission_mastery_events (id, family_id, child_id, mission_id, level)
  select pg_temp.e('m01_1'), fa, '00000000-0000-4000-8000-00000c1a0220', 'm01', 1 from f;
select pg_temp.check(public.mission_mastery_undo_last(pg_temp.e('m01_1')) = 0, 'do 1 volta a 0');
select pg_temp.check(pg_temp.nivel('m01') is null, 'sem linha de passo: ainda por começar');
insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
  select fa, '00000000-0000-4000-8000-00000c1a0220', 'm01', 1 from f;
select pg_temp.check(pg_temp.nivel('m01') = 1, 'o primeiro Vi isto volta a ser o 1');

-- A app continua sem apagar diretamente
do $$ begin
  delete from public.mission_mastery_events;
  raise exception 'FALHOU: a app apagou registos diretamente';
exception when insufficient_privilege then null; end $$;
reset role;

-- Registo do passo 1 numa missão concluída depois: volta ao 1 deduzido, não a 0
select pg_temp.como('00000000-0000-4000-8000-0000000a0220');
insert into public.mission_mastery_events (id, family_id, child_id, mission_id, level)
  select pg_temp.e('m05_1'), fa, '00000000-0000-4000-8000-00000c1a0220', 'm05', 1 from f;
reset role;
insert into public.mission_completions (child_id, template_mission_id, reflection, points_earned)
  values ('00000000-0000-4000-8000-00000c1a0220', 'm05', 'Feliz', 0);
select pg_temp.como('00000000-0000-4000-8000-0000000a0220');
select pg_temp.check(public.mission_mastery_undo_last(pg_temp.e('m05_1')) = 1, 'missão concluída: volta ao 1 deduzido');
reset role;

-- Privilégios: anon não executa; authenticated executa; a função tem search_path fixo
select pg_temp.check(not has_function_privilege('anon', 'public.mission_mastery_undo_last(uuid)', 'execute'), 'anon não executa');
select pg_temp.check(has_function_privilege('authenticated', 'public.mission_mastery_undo_last(uuid)', 'execute'), 'authenticated executa');

-- Apagar a criança continua a apagar tudo
delete from public.children where id = '00000000-0000-4000-8000-00000c1a0220';
select pg_temp.check((select count(*) from public.mission_mastery_events where child_id = '00000000-0000-4000-8000-00000c1a0220') = 0, 'cascata: registos');
select pg_temp.check((select count(*) from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c1a0220') = 0, 'cascata: passos');
