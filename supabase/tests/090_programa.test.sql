-- I-51: programa de arranque. Família lê a sua inscrição e lê/escreve só as
-- suas respostas; não responde antes de a ronda abrir; equipa gere; anon nada.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

-- E9 = equipa; A9 e B9 = famílias (responsáveis); C9 = membro convidado de A9; D9 = família fora do programa
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000e9', 'e9@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000a9', 'a9@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b9', 'b9@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000c9', 'c9@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000d9', 'd9@exemplo.invalid');
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-0000000000c9', 'c9@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-0000000000a9';
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000c9';
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000000e9');

-- respostas válidas de exemplo (com acentos, apóstrofo e emoji)
create temp table ok_answers (r int, a jsonb);
insert into ok_answers values
  (1, '{"q1":"bastante","q2":["plano_semanal","diario"],"q3":9,"q4":"Mais exemplos de atividades ao ar livre 🌳 e d''água","q5":"Obrigada!"}'),
  (3, '{"q1":"muito","q2":["portefolio_relatorios"],"q3":10,"q4":"Relatórios mais curtos para a escola","q5_continuar":"ainda_nao_sei","q5_porque":"Depende do preço"}');
grant select on ok_answers to authenticated;
create temp table fam_b as select id from public.families where user_id = '00000000-0000-4000-8000-0000000000b9';
grant select on fam_b to authenticated;

-- 1. Validação (sem RLS)
select pg_temp.check(public.program_answers_valid(1, (select a from ok_answers where r = 1)), 'ronda 1 válida');
select pg_temp.check(public.program_answers_valid(3, (select a from ok_answers where r = 3)), 'ronda 3 válida');
select pg_temp.check(not public.program_answers_valid(3, (select a from ok_answers where r = 1)), 'q5 da ronda 1 não serve na 3');
select pg_temp.check(not public.program_answers_valid(1, (select a from ok_answers where r = 3)), 'q5_continuar não serve na 1');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario"],"q3":9,"q4":"curta"}'), 'q4 com menos de 10');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario"],"q3":9}'), 'q4 em falta');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario","rumo_do_ano","financinhas"],"q3":9,"q4":"dez letras ok"}'), 'q2 com 3');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario","diario"],"q3":9,"q4":"dez letras ok"}'), 'q2 repetida');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":[],"q3":9,"q4":"dez letras ok"}'), 'q2 vazia');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["inventada"],"q3":9,"q4":"dez letras ok"}'), 'q2 desconhecida');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario"],"q3":11,"q4":"dez letras ok"}'), 'q3 acima de 10');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario"],"q3":7.5,"q4":"dez letras ok"}'), 'q3 não inteira');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario"],"q3":"9","q4":"dez letras ok"}'), 'q3 texto');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"talvez","q2":["diario"],"q3":9,"q4":"dez letras ok"}'), 'q1 desconhecida');
select pg_temp.check(not public.program_answers_valid(1, '{"q1":"bastante","q2":["diario"],"q3":9,"q4":"dez letras ok","nome":"x"}'), 'chave a mais');
select pg_temp.check(not public.program_answers_valid(1, '[]'), 'não é objeto');
select pg_temp.check(not public.program_answers_valid(4, (select a from ok_answers where r = 1)), 'ronda 4');
select pg_temp.check(public.program_family_code('00000000-0000-4000-8000-000000000001') = 'P-11E594', 'código da família (igual ao do browser)');

-- 2. Equipa cria inscrições: A9 entrou há 1 mês menos 3 dias (ronda 1 aberta), B9 há 40 dias (ronda 1 passou)
select pg_temp.como('00000000-0000-4000-8000-0000000000e9');
insert into public.program_enrollments (family_id, entered_at)
  select id, now() - interval '1 month' + interval '3 days' from public.families where user_id = '00000000-0000-4000-8000-0000000000a9';
insert into public.program_enrollments (family_id, entered_at)
  select id, now() - interval '40 days' from public.families where user_id = '00000000-0000-4000-8000-0000000000b9';
select pg_temp.check((select count(*) from public.program_enrollments) = 2, 'equipa lê todas');
update public.program_enrollments set coupon_removed_at = now()
  where family_id = (select id from public.families where user_id = '00000000-0000-4000-8000-0000000000b9');
reset role;

-- 3. anon: nada
select pg_temp.anon();
do $$ begin
  perform 1 from public.program_enrollments;
  raise exception 'FALHOU: anon leu inscrições';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform 1 from public.program_feedback;
  raise exception 'FALHOU: anon leu respostas';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.program_feedback (family_id, round, answers) values (gen_random_uuid(), 1, '{}');
  raise exception 'FALHOU: anon escreveu';
exception when insufficient_privilege then null; end $$;
reset role;

-- 4. Família A (responsável): lê a sua inscrição; não cria nem muda inscrições
select pg_temp.como('00000000-0000-4000-8000-0000000000a9');
select pg_temp.check((select count(*) from public.program_enrollments) = 1, 'A lê só a sua inscrição');
do $$ begin
  insert into public.program_enrollments (family_id) values (public.my_family_id());
  raise exception 'FALHOU: família criou inscrição';
exception when insufficient_privilege or unique_violation then null; end $$;
update public.program_enrollments set status = 'saiu';
select pg_temp.check((select status from public.program_enrollments) = 'ativo', 'família não muda a inscrição');
-- responde à ronda 1 (aberta)
insert into public.program_feedback (family_id, round, answers)
  values (public.my_family_id(), 1, (select a from ok_answers where r = 1));
-- não responde à ronda 2 (ainda não abriu)
do $$ begin
  insert into public.program_feedback (family_id, round, answers)
    values (public.my_family_id(), 2, (select a from ok_answers where r = 1));
  raise exception 'FALHOU: respondeu antes de a ronda abrir';
exception when insufficient_privilege then null; end $$;
-- não responde duas vezes
do $$ begin
  insert into public.program_feedback (family_id, round, answers)
    values (public.my_family_id(), 1, (select a from ok_answers where r = 1));
  raise exception 'FALHOU: respondeu duas vezes';
exception when unique_violation then null; end $$;
-- respostas mal formadas recusadas pela BD
do $$ begin
  insert into public.program_feedback (family_id, round, answers)
    values (public.my_family_id(), 1, '{"q1":"muito"}');
  raise exception 'FALHOU: estrutura inválida entrou';
exception when check_violation or unique_violation then null; end $$;
-- não apaga nem edita
do $$ begin
  update public.program_feedback set answers = '{}';
  raise exception 'FALHOU: família editou resposta';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.program_feedback;
  raise exception 'FALHOU: família apagou resposta';
exception when insufficient_privilege then null; end $$;
-- não escreve em nome de outra família
do $$ begin
  insert into public.program_feedback (family_id, round, answers)
    values ((select id from fam_b), 1, (select a from ok_answers where r = 1));
  raise exception 'FALHOU: escreveu pela família B';
exception when insufficient_privilege then null; end $$;
select pg_temp.check((select count(*) from public.program_feedback) = 1, 'A vê a sua resposta');
reset role;

-- 5. Membro convidado de A: lê a inscrição e as respostas da família, não muda nada
select pg_temp.como('00000000-0000-4000-8000-0000000000c9');
select pg_temp.check((select count(*) from public.program_enrollments) = 1, 'membro lê a inscrição');
select pg_temp.check((select count(*) from public.program_feedback) = 1, 'membro lê as respostas da família');
delete from public.program_enrollments;
update public.program_enrollments set status = 'saiu';
select pg_temp.check((select count(*) from public.program_enrollments where status = 'ativo') = 1, 'membro não apaga nem muda a inscrição');
reset role;

-- 6. Outra família (B): não vê nada de A; responde tarde à ronda 1 (ainda pode)
select pg_temp.como('00000000-0000-4000-8000-0000000000b9');
select pg_temp.check((select count(*) from public.program_feedback) = 0, 'B não vê as respostas de A');
select pg_temp.check((select count(*) from public.program_enrollments) = 1, 'B só vê a sua inscrição');
insert into public.program_feedback (family_id, round, answers)
  values (public.my_family_id(), 1, (select a from ok_answers where r = 1));
reset role;

-- 7. Família fora do programa: não vê nada, não responde
select pg_temp.como('00000000-0000-4000-8000-0000000000d9');
select pg_temp.check((select count(*) from public.program_enrollments) = 0, 'fora do programa: sem inscrição');
do $$ begin
  insert into public.program_feedback (family_id, round, answers)
    values (public.my_family_id(), 1, (select a from ok_answers where r = 1));
  raise exception 'FALHOU: família fora do programa respondeu';
exception when insufficient_privilege then null; end $$;
reset role;

-- 8. Equipa lê todas as respostas, não as muda; pode apagar uma inscrição de teste
select pg_temp.como('00000000-0000-4000-8000-0000000000e9');
select pg_temp.check((select count(*) from public.program_feedback) = 2, 'equipa lê todas as respostas');
do $$ begin
  update public.program_feedback set answers = '{}';
  raise exception 'FALHOU: equipa editou respostas';
exception when insufficient_privilege then null; end $$;
select pg_temp.check((select count(*) from public.program_enrollments where coupon_removed_at is not null) = 1, 'cupão marcado como retirado');
reset role;

-- 9. Apagar a família leva tudo em cascata
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000a9';
select pg_temp.check((select count(*) from public.program_feedback f join public.program_enrollments e using (family_id)) = 1, 'cascata: só ficam as de B');
