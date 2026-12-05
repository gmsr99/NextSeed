-- I-47: Fórum. Fechado (só a equipa), regras antes de publicar, autor só mexe
-- no que é seu, esconder por aviso, moderação, novidades, apagar a conta.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

-- E6 = equipa; A6 e B6 = famílias diferentes; C6 = membro da família de A6
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000e6', 'e6@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000a6', 'a6@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b6', 'b6@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000c6', 'c6@exemplo.invalid');
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-0000000000c6', 'c6@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-0000000000a6';
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000c6';
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000000e6');
-- A linha de configuração vem da 049 (dados, não estrutura): a fotografia do
-- esquema não a tem, por isso cria-se aqui, fechada, como na produção.
insert into public.forum_config (id, aberto) values (true, false) on conflict (id) do nothing;
create temp table ids (k text primary key, v uuid);
grant select, insert, update on ids to authenticated;

-- 1. Fechado: a família não usa, a equipa usa
select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
select pg_temp.check(not public.forum_can_use(), 'fechado: família não usa');
do $$ begin
  insert into public.forum_profiles (user_id, display_name, rules_accepted_at) values (auth.uid(), 'Família A', now());
  raise exception 'FALHOU: criou perfil com o Fórum fechado';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.forum_set_open(true);
  raise exception 'FALHOU: família abriu o Fórum';
exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end $$;
reset role;

select pg_temp.como('00000000-0000-4000-8000-0000000000e6');
select pg_temp.check(public.forum_can_use(), 'fechado: equipa usa');
insert into public.forum_profiles (user_id, display_name, rules_accepted_at) values (auth.uid(), 'Equipa', now());
insert into public.forum_topics (space, title, body) values ('estudo', 'Conversa da equipa', 'Olá a todos');
select pg_temp.check(array_length(public.forum_team_ids(), 1) = 1, 'equipa conhece a equipa');
reset role;

select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
select pg_temp.check((select count(*) from public.forum_topics) = 0, 'fechado: família não lê');
reset role;

-- 2. Abrir (a equipa)
select pg_temp.como('00000000-0000-4000-8000-0000000000e6');
select public.forum_set_open(true);
reset role;

-- 3. Sem regras aceites não publica
select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
select pg_temp.check(public.forum_can_use(), 'aberto: família usa');
insert into public.forum_profiles (user_id, display_name) values (auth.uid(), 'Mãe A');
do $$ begin
  insert into public.forum_topics (space, title, body) values ('estudo', 'Sem regras', 'x');
  raise exception 'FALHOU: publicou sem aceitar as regras';
exception when insufficient_privilege then null; end $$;
update public.forum_profiles set rules_accepted_at = now() where user_id = auth.uid();
insert into public.forum_topics (space, title, body, is_question) values ('estudo', 'Como dividem o manual?', 'Pergunta', true);
insert into ids values ('t_a', (select id from public.forum_topics where title = 'Como dividem o manual?'));
-- não pode fixar nem esconder
do $$ begin
  insert into public.forum_topics (space, title, body, pinned) values ('estudo', 'Fixada à força', 'x', true);
  raise exception 'FALHOU: família fixou';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update public.forum_topics set pinned = true where id = (select v from ids where k = 't_a');
  raise exception 'FALHOU: família mudou pinned';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.forum_topics (space, title, body) values ('outro', 'Espaço errado', 'x');
  raise exception 'FALHOU: espaço desconhecido';
exception when check_violation then null; end $$;
select pg_temp.check((select count(*) from public.forum_follows where user_id = auth.uid()) = 1, 'quem abre segue');
reset role;

-- 4. B responde; A vê novidade; B não edita o de A
-- (num teste tudo tem o mesmo now(): recua-se a leitura de A)
update public.forum_follows set last_read_at = now() - interval '1 hour';
select pg_temp.como('00000000-0000-4000-8000-0000000000b6');
insert into public.forum_profiles (user_id, display_name, rules_accepted_at) values (auth.uid(), 'Pai B', now());
insert into public.forum_posts (topic_id, body) values ((select v from ids where k = 't_a'), 'Por semanas, com o índice.');
insert into ids values ('p_b', (select id from public.forum_posts where body = 'Por semanas, com o índice.'));
update public.forum_topics set body = 'mudado por B' where id = (select v from ids where k = 't_a');
select pg_temp.check((select body from public.forum_topics where id = (select v from ids where k = 't_a')) = 'Pergunta', 'B não muda o de A');
insert into public.forum_thanks (topic_id) values ((select v from ids where k = 't_a'));
do $$ begin
  insert into public.forum_thanks (topic_id) values ((select v from ids where k = 't_a'));
  raise exception 'FALHOU: agradeceu duas vezes';
exception when unique_violation then null; end $$;
reset role;
select pg_temp.check((select reply_count from public.forum_topics where id = (select v from ids where k = 't_a')) = 1, 'contador de respostas');

select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
select pg_temp.check(public.forum_unread_count() = 1, 'A tem uma novidade');
update public.forum_follows set last_read_at = now() + interval '1 second' where topic_id = (select v from ids where k = 't_a');
select pg_temp.check(public.forum_unread_count() = 0, 'lida');
-- A marca a resposta que ajudou; uma resposta de outra conversa é recusada
update public.forum_topics set solved_post_id = (select v from ids where k = 'p_b') where id = (select v from ids where k = 't_a');
select pg_temp.check((select solved_post_id from public.forum_topics where id = (select v from ids where k = 't_a')) = (select v from ids where k = 'p_b'), 'resposta que ajudou');
reset role;

-- 5. Aviso "dados de uma criança" esconde logo; só a equipa lê os avisos
select pg_temp.como('00000000-0000-4000-8000-0000000000c6');
insert into public.forum_profiles (user_id, display_name, rules_accepted_at) values (auth.uid(), 'Pai C', now());
insert into public.forum_reports (topic_id, post_id, reason) values ((select v from ids where k = 't_a'), (select v from ids where k = 'p_b'), 'crianca');
select pg_temp.check((select count(*) from public.forum_reports) = 0, 'família não lê avisos');
select pg_temp.check((select count(*) from public.forum_posts where id = (select v from ids where k = 'p_b')) = 0, 'escondida para os outros');
reset role;
select pg_temp.check((select reply_count from public.forum_topics where id = (select v from ids where k = 't_a')) = 0, 'contador sem a escondida');

select pg_temp.como('00000000-0000-4000-8000-0000000000b6');
select pg_temp.check((select hidden from public.forum_posts where id = (select v from ids where k = 'p_b')), 'o autor vê a sua escondida');
update public.forum_posts set body = 'Por semanas (sem nomes).' where id = (select v from ids where k = 'p_b');
reset role;
select pg_temp.check((select count(*) from public.forum_reports where reason = 'revisao' and status = 'pendente') = 0, 'já havia aviso pendente: não duplica');

-- 6. A equipa decide: manter → volta a aparecer
select pg_temp.como('00000000-0000-4000-8000-0000000000e6');
select public.forum_moderate((select id from public.forum_reports where post_id = (select v from ids where k = 'p_b') limit 1), 'manter', null);
select public.forum_set_pinned((select v from ids where k = 't_a'), true);
reset role;
select pg_temp.check(not (select hidden from public.forum_posts where id = (select v from ids where k = 'p_b')), 'mantida volta a aparecer');
select pg_temp.check((select pinned from public.forum_topics where id = (select v from ids where k = 't_a')), 'equipa fixou');

-- Dois avisos da mesma família não escondem; de duas famílias escondem
select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
insert into public.forum_reports (topic_id, post_id, reason) values ((select v from ids where k = 't_a'), (select v from ids where k = 'p_b'), 'respeito');
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000000c6');
insert into public.forum_reports (topic_id, post_id, reason) values ((select v from ids where k = 't_a'), (select v from ids where k = 'p_b'), 'respeito');
reset role;
select pg_temp.check(not (select hidden from public.forum_posts where id = (select v from ids where k = 'p_b')), 'mesma família não esconde');
select pg_temp.como('00000000-0000-4000-8000-0000000000e6');
insert into public.forum_reports (topic_id, post_id, reason) values ((select v from ids where k = 't_a'), (select v from ids where k = 'p_b'), 'respeito');
reset role;
select pg_temp.check((select hidden from public.forum_posts where id = (select v from ids where k = 'p_b')), 'duas famílias escondem');
select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
do $$ begin
  perform public.forum_moderate((select v from ids where k = 'p_b'), 'manter', null);
  raise exception 'FALHOU: família moderou';
exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end $$;
reset role;

-- 7. Limite diário
select pg_temp.como('00000000-0000-4000-8000-0000000000c6');
do $$ begin
  for i in 1..20 loop
    insert into public.forum_posts (topic_id, body) values ((select v from ids where k = 't_a'), 'resposta ' || i);
  end loop;
  insert into public.forum_posts (topic_id, body) values ((select v from ids where k = 't_a'), 'a mais');
  raise exception 'FALHOU: passou o limite diário';
exception when others then if sqlerrm <> 'limite_diario' then raise; end if; end $$;
reset role;

-- 8. Apagar a conta: B sai. A conversa de A fica; a resposta de B sai.
--    A conversa que B abriu com resposta de A fica sem texto; sem respostas de outros, sai.
select pg_temp.como('00000000-0000-4000-8000-0000000000b6');
insert into public.forum_topics (space, title, body) values ('dia-a-dia', 'Conversa de B com resposta', 'texto de B');
insert into public.forum_topics (space, title, body) values ('dia-a-dia', 'Conversa de B sozinha', 'texto de B');
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000000a6');
insert into public.forum_posts (topic_id, body) values ((select id from public.forum_topics where title = 'Conversa de B com resposta'), 'resposta de A');
reset role;
delete from auth.users where id = '00000000-0000-4000-8000-0000000000b6';
select pg_temp.check((select count(*) from public.forum_posts where body like 'Por semanas%') = 0, 'resposta de B saiu');
select pg_temp.check((select solved_post_id is null from public.forum_topics where id = (select v from ids where k = 't_a')), 'resposta que ajudou limpa');
select pg_temp.check((select author_left and body = '' and author_id is null from public.forum_topics where title = 'Conversa de B com resposta'), 'conversa com respostas fica sem texto');
select pg_temp.check((select count(*) from public.forum_topics where title = 'Conversa de B sozinha') = 0, 'conversa sem respostas de outros saiu');
select pg_temp.check((select count(*) from public.forum_profiles where user_id = '00000000-0000-4000-8000-0000000000b6') = 0, 'perfil saiu');

-- 9. Privilégios
select pg_temp.check(not has_function_privilege('anon', 'public.forum_can_use()', 'execute'), 'anon não usa');
select pg_temp.check(not has_table_privilege('authenticated', 'public.forum_config', 'update'), 'família não muda o interruptor');
