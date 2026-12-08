-- I-47 fase B: pesquisa sem acentos, semelhantes, RLS (fechado e escondidas)
-- e novidades para o email de domingo.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000e12', 'e12@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000a12', 'a12@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000b12', 'b12@exemplo.invalid');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-000000000e12');
insert into public.forum_config (id, aberto) values (true, false) on conflict (id) do update set aberto = false;

-- A equipa escreve com o Fórum fechado
select pg_temp.como('00000000-0000-4000-8000-000000000e12');
insert into public.forum_profiles (user_id, display_name, rules_accepted_at) values (auth.uid(), 'Equipa', now());
insert into public.forum_topics (space, title, body, is_question) values
  ('estudo', 'Como organizam as férias de verão?', 'Fazemos pausa total em agosto.', true),
  ('estudo', 'Manual de Matemática do 2.º ano', 'Dividimos por períodos.', true),
  ('dia-a-dia', 'Irmãos de idades diferentes à mesma mesa', 'O de 4 e a de 9.', false);
insert into public.forum_posts (topic_id, body) select id, 'Nós usamos um caderno de exercícios sobre frações.' from public.forum_topics where title like 'Manual%';
select pg_temp.check((select count(*) from public.forum_search('ferias')) = 1, 'sem acento encontra "férias"');
select pg_temp.check((select count(*) from public.forum_search('FÉRIAS')) = 1, 'maiúsculas e acento');
select pg_temp.check((select matched_in from public.forum_search('frações')) = 'resposta', 'encontra nas respostas');
select pg_temp.check((select count(*) from public.forum_search('fracoes')) = 1, 'frações sem acentos');
select pg_temp.check((select snippet from public.forum_search('agosto')) like '%«agosto»%', 'excerto com a palavra marcada');
select pg_temp.check((select count(*) from public.forum_search('x')) = 0, 'pesquisa curta: nada');
select pg_temp.check((select count(*) from public.forum_search(repeat('a', 201))) = 0, 'pesquisa longa: nada');
select pg_temp.check((select count(*) from public.forum_search('manual', 1, 0)) = 1, 'paginação: limite');
select pg_temp.check((select max(total) from public.forum_search('manual OR ferias', 1, 0)) = 2, 'paginação: total');
select pg_temp.check((select count(*) from public.forum_search('manual OR ferias', 1, 1)) = 1, 'paginação: segunda página');
select pg_temp.check((select count(*) from public.forum_similar('Como fazem nas ferias de verao?')) >= 1, 'semelhante sem acentos');
select pg_temp.check((select title from public.forum_similar('organizar as férias de verão com dois filhos') limit 1) = 'Como organizam as férias de verão?', 'o mais parecido primeiro');
select pg_temp.check((select count(*) from public.forum_similar('curto')) = 0, 'título curto: nada');
select pg_temp.check((select count(*) from public.forum_similar('Receitas de bolo de laranja para o lanche')) = 0, 'sem nada parecido');
reset role;

-- Fórum fechado: uma família não encontra nada
select pg_temp.como('00000000-0000-4000-8000-000000000a12');
select pg_temp.check((select count(*) from public.forum_search('ferias')) = 0, 'fechado: família não encontra');
select pg_temp.check((select count(*) from public.forum_similar('Como organizam as férias de verão')) = 0, 'fechado: sem semelhantes');
do $$ begin perform public.forum_unread_count_for(auth.uid()); raise exception 'FALHOU: família chamou forum_unread_count_for';
exception when insufficient_privilege then null; end $$;
reset role;

-- Aberto: a família encontra, mas não o que está escondido
update public.forum_config set aberto = true where id;
update public.forum_topics set hidden = true where title like 'Irmãos%';
select pg_temp.como('00000000-0000-4000-8000-000000000a12');
select pg_temp.check((select count(*) from public.forum_search('ferias')) = 1, 'aberto: família encontra');
select pg_temp.check((select count(*) from public.forum_search('irmaos')) = 0, 'escondida não aparece na pesquisa');
select pg_temp.check((select count(*) from public.forum_similar('Irmãos de idades diferentes')) = 0, 'escondida não aparece nos semelhantes');
-- a coluna calculada não se escreve
do $$ begin update public.forum_topics set search_tsv = null; raise exception 'FALHOU: escreveu na coluna de pesquisa';
exception when insufficient_privilege or generated_always or feature_not_supported then null; end $$;
insert into public.forum_profiles (user_id, display_name, rules_accepted_at) values (auth.uid(), 'Mãe A', now());
insert into public.forum_follows (topic_id, user_id, last_read_at) select id, auth.uid(), now() - interval '1 hour' from public.forum_topics where title like 'Manual%';
reset role;

-- Novidades para o email (service role): a resposta da equipa é nova para A
set local role service_role;
select pg_temp.check(public.forum_unread_count_for('00000000-0000-4000-8000-000000000a12') = 1, 'A tem uma novidade');
reset role;
update public.forum_config set aberto = false where id;
set local role service_role;
select pg_temp.check(public.forum_unread_count_for('00000000-0000-4000-8000-000000000a12') = 0, 'fechado: família sem linha no email');
select pg_temp.check(public.forum_unread_count_for('00000000-0000-4000-8000-000000000e12') = 0, 'equipa sem novidades (as suas não contam)');
reset role;

-- anon: nada
do $$ begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  perform public.forum_search('ferias');
  raise exception 'FALHOU: anon pesquisou';
exception when insufficient_privilege then null; end $$;
reset role;
