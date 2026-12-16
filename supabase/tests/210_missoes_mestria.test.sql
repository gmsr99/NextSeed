-- I-29 (migração 061): passos de mestria das Missões do Mundo.
-- "Vi isto" sobe um passo e só um; nunca desce; concluir não sobe; as missões
-- já concluídas começam no passo 1 sem observações inventadas; só a família lê
-- e escreve; a equipa não lê; outra família não escreve; tudo cai com a criança.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if to_regclass('public.mission_mastery') is null then
    raise exception 'sem a 061: este teste precisa da migração (npm run db:test -- supabase/migrations/061_missoes_mestria.sql)';
  end if;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000a0210', 'a210@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000b0210', 'b210@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000e0210', 'e210@exemplo.invalid');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0210');
delete from public.families where user_id = '00000000-0000-4000-8000-0000000e0210';
create temp table f as select
  (select id from public.families where user_id = '00000000-0000-4000-8000-0000000a0210') fa,
  (select id from public.families where user_id = '00000000-0000-4000-8000-0000000b0210') fb;
grant select on f to authenticated;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1a0210', fa, 'C1', '2020-01-01', '1º ano' from f;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c2a0210', fa, 'C2', '2021-01-01', 'Pré-escolar 5/6 anos' from f;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1b0210', fb, 'C1', '2020-01-01', '1º ano' from f;
-- Dado antigo: a C1 já concluiu "Preparar a Mesa" (m03) antes da 061
insert into public.mission_completions (child_id, template_mission_id, reflection, points_earned)
  values ('00000000-0000-4000-8000-00000c1a0210', 'm03', 'Feliz', 15);

-- Dados antigos: nenhuma observação inventada
select pg_temp.check((select count(*) from public.mission_mastery) = 0, 'a migração não cria passos');
select pg_temp.check((select count(*) from public.mission_mastery_events) = 0, 'a migração não cria observações');

select pg_temp.como('00000000-0000-4000-8000-0000000a0210');
-- Missão concluída começa no 1: o primeiro "Vi isto" leva ao 2 (com uma dica)
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
    select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 1 from f;
  raise exception 'FALHOU: aceitou o passo 1 numa missão que já está no 1';
exception when invalid_parameter_value then null; end $$;
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
    select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 3 from f;
  raise exception 'FALHOU: saltou do 1 para o 3';
exception when invalid_parameter_value then null; end $$;
insert into public.mission_mastery_events (family_id, child_id, mission_id, level, note)
  select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 2, 'Só precisou de uma dica para os copos' from f;
select pg_temp.check((select level from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c1a0210' and mission_id = 'm03') = 2, 'Vi isto sobe para o 2');
insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
  select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 3 from f;
select pg_temp.check((select level from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c1a0210' and mission_id = 'm03') = 3, 'Vi isto sobe para o 3 (sozinho)');
-- Nunca desce
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
    select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 2 from f;
  raise exception 'FALHOU: desceu do 3 para o 2';
exception when invalid_parameter_value then null; end $$;
-- A app não escreve no passo diretamente
do $$ begin
  update public.mission_mastery set level = 1 where mission_id = 'm03';
  raise exception 'FALHOU: a app alterou o passo diretamente';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.mission_mastery_events;
  raise exception 'FALHOU: a app apagou observações';
exception when insufficient_privilege then null; end $$;
-- Concluir outra vez não sobe o passo
insert into public.mission_completions (child_id, template_mission_id, reflection, points_earned)
  values ('00000000-0000-4000-8000-00000c1a0210', 'm03', 'Orgulhoso', 0);
select pg_temp.check((select level from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c1a0210' and mission_id = 'm03') = 3, 'concluir não sobe o passo');
-- Missão nunca feita: o primeiro "Vi isto" é o 1 (com ajuda)
insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
  select fa, '00000000-0000-4000-8000-00000c1a0210', 'm01', 1 from f;
select pg_temp.check((select level from public.mission_mastery where mission_id = 'm01') = 1, 'missão nova começa no 1');
-- Máximo 4
insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
  select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 4 from f;
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
    select fa, '00000000-0000-4000-8000-00000c1a0210', 'm03', 5 from f;
  raise exception 'FALHOU: passou do 4';
exception when check_violation then null; end $$;
-- A nota tem limite
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level, note)
    select fa, '00000000-0000-4000-8000-00000c2a0210', 'm02', 1, repeat('x', 281) from f;
  raise exception 'FALHOU: aceitou uma nota com mais de 280 caracteres';
exception when check_violation then null; end $$;
-- O irmão fica igual
select pg_temp.check((select count(*) from public.mission_mastery where child_id = '00000000-0000-4000-8000-00000c2a0210') = 0, 'a C2 fica igual');
-- Não se escreve para uma criança de outra família
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
    select fa, '00000000-0000-4000-8000-00000c1b0210', 'm01', 1 from f;
  raise exception 'FALHOU: escreveu para uma criança de outra família';
exception when insufficient_privilege then null; end $$;
select pg_temp.check((select count(*) from public.mission_mastery_events) = 4, 'a família vê as suas observações');
reset role;

-- Outra família: não lê nem escreve
select pg_temp.como('00000000-0000-4000-8000-0000000b0210');
select pg_temp.check((select count(*) from public.mission_mastery) = 0, 'outra família não lê os passos');
select pg_temp.check((select count(*) from public.mission_mastery_events) = 0, 'outra família não lê as observações');
do $$ begin
  insert into public.mission_mastery_events (family_id, child_id, mission_id, level)
    select fa, '00000000-0000-4000-8000-00000c1a0210', 'm05', 1 from f;
  raise exception 'FALHOU: outra família escreveu';
exception when insufficient_privilege then null; end $$;
reset role;

-- A equipa não lê
select pg_temp.como('00000000-0000-4000-8000-0000000e0210');
select pg_temp.check((select count(*) from public.mission_mastery) = 0, 'a equipa não lê os passos');
select pg_temp.check((select count(*) from public.mission_mastery_events) = 0, 'a equipa não lê as observações');
reset role;

-- Apagar a criança apaga os passos e as observações
delete from public.children where id = '00000000-0000-4000-8000-00000c1a0210';
select pg_temp.check((select count(*) from public.mission_mastery) = 0, 'os passos caem com a criança');
select pg_temp.check((select count(*) from public.mission_mastery_events) = 0, 'as observações caem com a criança');
