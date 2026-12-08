-- I-53: feedback da Financinhas. Respostas por família (só inserir), estado
-- por adulto, contadores sem família, métricas só para a equipa, limite semanal.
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

-- E11 = equipa; A11 e B11 = famílias; C11 = membro convidado de A11
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000e11', 'e11@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000a11', 'a11@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000b11', 'b11@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000c11', 'c11@exemplo.invalid');
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-000000000c11', 'c11@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-000000000a11';
delete from public.families where user_id = '00000000-0000-4000-8000-000000000c11';
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-000000000e11');

create temp table fx (k text primary key, v uuid);
grant select on fx to authenticated;
insert into fx select 'fam_a', id from public.families where user_id = '00000000-0000-4000-8000-000000000a11';
insert into fx select 'fam_b', id from public.families where user_id = '00000000-0000-4000-8000-000000000b11';
insert into public.children (family_id, name, birth_date, school_year) values ((select v from fx where k = 'fam_a'), 'C1', '2018-03-01', '2º ano');
insert into public.children (family_id, name, birth_date, school_year) values ((select v from fx where k = 'fam_b'), 'C2', '2016-03-01', '4º ano');
insert into public.fin_lessons (family_id, child_id, status, given_on, tier, track_session, discovery_mode, created_at)
  select (select v from fx where k = 'fam_a'), id, 'dada', current_date, '7-8', 4, 'MD2', now() - interval '3 days' from public.children where name = 'C1';
insert into public.fin_lessons (family_id, child_id, status, tier, track_session, discovery_mode, created_at)
  select (select v from fx where k = 'fam_a'), id, 'por_dar', '7-8', 5, 'MD3', now() - interval '8 days' from public.children where name = 'C1';
insert into public.fin_lessons (family_id, child_id, status, tier, track_session)
  select (select v from fx where k = 'fam_b'), id, 'por_dar', '9-12', 1 from public.children where name = 'C2';
insert into fx select 'l_dada', id from public.fin_lessons where status = 'dada';
insert into fx select 'l_pordar', id from public.fin_lessons where track_session = 5;
insert into fx select 'l_b', id from public.fin_lessons where tier = '9-12';
insert into public.fin_signals (family_id, child_id, lesson_id, skill_code, target_level, description, status)
  select (select v from fx where k = 'fam_a'), child_id, id, 'CP', 1, 'Observar', 'confirmado' from public.fin_lessons where id = (select v from fx where k = 'l_dada');

-- 1. Validação (sem RLS), com acentos, apóstrofos e emoji
select pg_temp.check(public.fin_feedback_answers_valid('I1', '{"envolvimento":"muito","duracao":"certa","momento":"Riu-se ao contar as moedas 🪙 d''ouro"}'), 'I1 válido');
select pg_temp.check(public.fin_feedback_answers_valid('I1', '{"envolvimento":"pouco","duracao":"longa"}'), 'I1 sem o opcional');
select pg_temp.check(not public.fin_feedback_answers_valid('I1', '{"envolvimento":"muito"}'), 'I1 sem a duração');
select pg_temp.check(not public.fin_feedback_answers_valid('I1', '{"envolvimento":"muito","duracao":"certa","idade":"7"}'), 'chave a mais');
select pg_temp.check(public.fin_feedback_answers_valid('I2', '{"motivo":"outra","outra_texto":"Fomos de férias"}'), 'I2 outra');
select pg_temp.check(not public.fin_feedback_answers_valid('I2', '{"motivo":"talvez"}'), 'I2 motivo desconhecido');
select pg_temp.check(public.fin_feedback_answers_valid('I3', '{"papel":"4","notebooklm":"algum_trabalho","dificuldade":"certas","fora":"sim","fora_texto":"Escolheu guardar","mealheiros":"as_vezes"}'), 'I3 válido');
select pg_temp.check(not public.fin_feedback_answers_valid('I3', '{"papel":"6","notebooklm":"facil","dificuldade":"certas","fora":"ainda_nao","mealheiros":"todas"}'), 'I3 papel 6');
select pg_temp.check(not public.fin_feedback_answers_valid('I3', '{"papel":4,"notebooklm":"facil","dificuldade":"certas","fora":"ainda_nao","mealheiros":"todas"}'), 'I3 papel número em vez de texto');
select pg_temp.check(public.fin_feedback_answers_valid('I4', '{"desapontado":"muito","sozinha":"talvez","falta":"Mais jogos"}'), 'I4 válido');
select pg_temp.check(not public.fin_feedback_answers_valid('I4', '{"desapontado":"muito","sozinha":"talvez","falta":"  "}'), 'I4 sem o que falta');
select pg_temp.check(not public.fin_feedback_answers_valid('I9', '{}'), 'instrumento desconhecido');

-- 2. anon: nada
select pg_temp.anon();
do $$ begin perform 1 from public.fin_feedback_responses; raise exception 'FALHOU: anon leu respostas';
exception when insufficient_privilege then null; end $$;
do $$ begin perform 1 from public.fin_feedback_state; raise exception 'FALHOU: anon leu estado';
exception when insufficient_privilege then null; end $$;
do $$ begin perform 1 from public.fin_lesson_discards; raise exception 'FALHOU: anon leu contadores';
exception when insufficient_privilege then null; end $$;
do $$ begin perform public.my_last_survey_at(); raise exception 'FALHOU: anon chamou my_last_survey_at';
exception when insufficient_privilege then null; end $$;
do $$ begin perform public.fin_usage_metrics(); raise exception 'FALHOU: anon chamou as métricas';
exception when insufficient_privilege then null; end $$;
reset role;

-- 3. Responsável de A: mostra, responde, não edita nem apaga, não escreve por B
select pg_temp.como('00000000-0000-4000-8000-000000000a11');
select pg_temp.check(public.my_last_survey_at() is null, 'ainda sem inquéritos');
insert into public.fin_feedback_state (family_id, key) values (public.my_family_id(), 'I1:' || (select v from fx where k = 'l_dada'));
select pg_temp.check(public.my_last_survey_at() > now() - interval '1 minute', 'o inquérito mostrado conta para o limite semanal');
insert into public.fin_feedback_responses (family_id, instrument, tier, track_session, lesson_id, answers)
  values (public.my_family_id(), 'I1', '7-8', 4, (select v from fx where k = 'l_dada'), '{"envolvimento":"muito","duracao":"certa"}');
do $$ begin
  insert into public.fin_feedback_responses (family_id, instrument, tier, track_session, lesson_id, answers)
    values (public.my_family_id(), 'I1', '7-8', 4, (select v from fx where k = 'l_dada'), '{"envolvimento":"pouco","duracao":"certa"}');
  raise exception 'FALHOU: respondeu duas vezes à mesma aula';
exception when unique_violation then null; end $$;
insert into public.fin_feedback_responses (family_id, instrument, tier, track_session, answers)
  values (public.my_family_id(), 'I3', '7-8', 4, '{"papel":"5","notebooklm":"facil","dificuldade":"certas","fora":"ainda_nao","mealheiros":"todas"}');
do $$ begin
  insert into public.fin_feedback_responses (family_id, instrument, tier, track_session, answers)
    values (public.my_family_id(), 'I3', '7-8', 5, '{"papel":"5","notebooklm":"facil","dificuldade":"certas","fora":"ainda_nao","mealheiros":"todas"}');
  raise exception 'FALHOU: I3 duas vezes';
exception when unique_violation then null; end $$;
do $$ begin
  insert into public.fin_feedback_responses (family_id, instrument, answers) values (public.my_family_id(), 'I1', '{"envolvimento":"muito"}');
  raise exception 'FALHOU: resposta inválida';
exception when check_violation then null; end $$;
do $$ begin
  insert into public.fin_feedback_responses (family_id, instrument, answers)
    values ((select v from fx where k = 'fam_b'), 'I4', '{"desapontado":"muito","sozinha":"sim","falta":"Mais"}');
  raise exception 'FALHOU: respondeu por B';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.fin_feedback_responses (family_id, instrument, lesson_id, answers)
    values (public.my_family_id(), 'I2', (select v from fx where k = 'l_b'), '{"motivo":"tempo"}');
  raise exception 'FALHOU: ligou a resposta a uma aula de B';
exception when insufficient_privilege then null; end $$;
do $$ begin update public.fin_feedback_responses set answers = '{}'; raise exception 'FALHOU: editou';
exception when insufficient_privilege then null; end $$;
do $$ begin delete from public.fin_feedback_responses; raise exception 'FALHOU: apagou';
exception when insufficient_privilege then null; end $$;
do $$ begin delete from public.fin_feedback_state; raise exception 'FALHOU: apagou o estado';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.fin_feedback_state (family_id, key) values (public.my_family_id(), 'outra coisa');
  raise exception 'FALHOU: chave de estado inválida';
exception when check_violation then null; end $$;
do $$ begin perform public.fin_usage_metrics(); raise exception 'FALHOU: família viu as métricas';
exception when insufficient_privilege then null; end $$;
-- apagar uma aula por dar conta-se, sem família
select public.fin_note_discard((select v from fx where k = 'l_pordar'));
select public.fin_note_discard((select v from fx where k = 'l_dada'));  -- dada: não conta
select public.fin_note_discard((select v from fx where k = 'l_b'));     -- de B: não conta
select pg_temp.check((select count(*) from public.fin_lesson_discards) = 0, 'família não lê os contadores');
reset role;
select pg_temp.check((select count(*) from public.fin_lesson_discards) = 1, 'só a aula por dar da própria família conta');

-- 4. Membro convidado de A: vê as respostas da família, não o estado do responsável
select pg_temp.como('00000000-0000-4000-8000-000000000c11');
select pg_temp.check((select count(*) from public.fin_feedback_responses) = 2, 'membro vê as respostas da família');
select pg_temp.check((select count(*) from public.fin_feedback_state) = 0, 'membro não vê o estado do responsável');
select pg_temp.check(public.my_last_survey_at() is null, 'o limite é por adulto');
-- o membro responde ao I3 por si (uma vez por adulto)
insert into public.fin_feedback_responses (family_id, instrument, answers)
  values (public.my_family_id(), 'I3', '{"papel":"3","notebooklm":"nao_consegui","dificuldade":"dificeis","fora":"ainda_nao","mealheiros":"nao_usamos"}');
reset role;

-- 5. Outra família: não vê nada de A
select pg_temp.como('00000000-0000-4000-8000-000000000b11');
select pg_temp.check((select count(*) from public.fin_feedback_responses) = 0, 'B não vê as de A');
select pg_temp.check((select count(*) from public.fin_feedback_state) = 0, 'B não vê o estado de A');
reset role;

-- 6. Equipa: lê tudo, métricas agregadas, não escreve
select pg_temp.como('00000000-0000-4000-8000-000000000e11');
select pg_temp.check((select count(*) from public.fin_feedback_responses) = 3, 'equipa lê todas');
select pg_temp.check((select count(*) from public.fin_lesson_discards) = 1, 'equipa lê os contadores');
select pg_temp.check((public.fin_usage_metrics()->'inqueritos'->'I1'->>'respondidos')::int = 1, 'métricas: I1 respondido');
select pg_temp.check((select (e->>'geradas')::int from jsonb_array_elements(public.fin_usage_metrics()->'por_escalao') e where e->>'tier' = '7-8') = 2, 'métricas: geradas no 7-8');
select pg_temp.check((select (e->>'vi_isto_por_aula')::numeric from jsonb_array_elements(public.fin_usage_metrics()->'por_escalao') e where e->>'tier' = '7-8') = 1, 'métricas: Vi isto por aula');
select pg_temp.check((select (e->>'apagadas_por_dar')::int from jsonb_array_elements(public.fin_usage_metrics()->'por_escalao') e where e->>'tier' = '7-8') = 1, 'métricas: apagadas');
do $$ begin update public.fin_feedback_responses set answers = '{}'; raise exception 'FALHOU: equipa editou';
exception when insufficient_privilege then null; end $$;
reset role;

-- 7. Apagar a família leva as respostas e o estado; os contadores ficam (sem família)
delete from public.families where id = (select v from fx where k = 'fam_a');
select pg_temp.check((select count(*) from public.fin_feedback_responses) = 0, 'cascata: respostas');
select pg_temp.check((select count(*) from public.fin_feedback_state) = 0, 'cascata: estado');
select pg_temp.check((select count(*) from public.fin_lesson_discards) = 1, 'contador sem família fica');
