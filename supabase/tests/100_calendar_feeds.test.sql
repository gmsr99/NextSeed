-- I-52: endereços da agenda. Cada adulto vê e gere só os seus; desligar é
-- para sempre; só o service role usa calendar_feed_hit; anon nada.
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

-- E10 = equipa; A10 e B10 = famílias (responsáveis); C10 = membro convidado de A10
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000e10', 'e10@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000a10', 'a10@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000b10', 'b10@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000c10', 'c10@exemplo.invalid');
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-000000000c10', 'c10@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-000000000a10';
delete from public.families where user_id = '00000000-0000-4000-8000-000000000c10';
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-000000000e10');
create temp table fam_b as select id from public.families where user_id = '00000000-0000-4000-8000-000000000b10';
grant select on fam_b to authenticated;

-- 1. A cria o seu endereço; não cria dois ativos; não cria para outra família
select pg_temp.como('00000000-0000-4000-8000-000000000a10');
insert into public.calendar_feeds (family_id, token_hash) values (public.my_family_id(), repeat('a', 64));
do $$ begin
  insert into public.calendar_feeds (family_id, token_hash) values (public.my_family_id(), repeat('b', 64));
  raise exception 'FALHOU: dois endereços ativos';
exception when unique_violation then null; end $$;
do $$ begin
  insert into public.calendar_feeds (family_id, token_hash) values ((select id from fam_b), repeat('c', 64));
  raise exception 'FALHOU: criou para a família B';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.calendar_feeds (family_id, user_id, token_hash) values (public.my_family_id(), '00000000-0000-4000-8000-000000000c10', repeat('d', 64));
  raise exception 'FALHOU: criou em nome do membro';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.calendar_feeds (family_id, token_hash) values (public.my_family_id(), 'nao-e-hash');
  raise exception 'FALHOU: hash inválido';
exception when check_violation then null; end $$;
-- muda as opções; não muda o hash nem os contadores; não apaga
update public.calendar_feeds set show_child_names = true, include_study_days = true;
select pg_temp.check((select show_child_names and include_study_days from public.calendar_feeds), 'muda as opções');
do $$ begin
  update public.calendar_feeds set token_hash = repeat('e', 64);
  raise exception 'FALHOU: mudou o hash';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update public.calendar_feeds set access_count = 0;
  raise exception 'FALHOU: mudou o contador';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.calendar_feeds;
  raise exception 'FALHOU: apagou';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.calendar_feed_hit(repeat('a', 64));
  raise exception 'FALHOU: família chamou calendar_feed_hit';
exception when insufficient_privilege then null; end $$;
reset role;

-- 2. Membro convidado de A: não vê o endereço de A; cria o seu
select pg_temp.como('00000000-0000-4000-8000-000000000c10');
select pg_temp.check((select count(*) from public.calendar_feeds) = 0, 'membro não vê o endereço do responsável');
update public.calendar_feeds set revoked_at = now();
insert into public.calendar_feeds (family_id, token_hash) values (public.my_family_id(), repeat('f', 64));
select pg_temp.check((select count(*) from public.calendar_feeds) = 1, 'membro vê o seu');
reset role;
select pg_temp.check((select count(*) from public.calendar_feeds where revoked_at is null) = 2, 'o membro não desligou o de A');

-- 3. Outra família e a equipa não veem os endereços de A
select pg_temp.como('00000000-0000-4000-8000-000000000b10');
select pg_temp.check((select count(*) from public.calendar_feeds) = 0, 'B não vê');
reset role;
select pg_temp.como('00000000-0000-4000-8000-000000000e10');
select pg_temp.check((select count(*) from public.calendar_feeds) = 0, 'equipa também não vê os endereços das famílias');
reset role;

-- 4. anon: nada
select pg_temp.anon();
do $$ begin
  perform 1 from public.calendar_feeds;
  raise exception 'FALHOU: anon leu';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.calendar_feed_hit(repeat('a', 64));
  raise exception 'FALHOU: anon chamou calendar_feed_hit';
exception when insufficient_privilege then null; end $$;
reset role;

-- 5. Acesso pelo service role: ativo, contado, limitado a 60 por hora
set local role service_role;
select pg_temp.check((select count(*) from public.calendar_feed_hit(repeat('a', 64))) = 1, 'token certo');
select pg_temp.check((select count(*) from public.calendar_feed_hit(repeat('9', 64))) = 0, 'token errado');
select pg_temp.check((select count(*) from public.calendar_feed_hit('x')) = 0, 'token mal formado');
reset role;
update public.calendar_feeds set access_count = 60 where token_hash = repeat('a', 64);
set local role service_role;
select pg_temp.check((select limited from public.calendar_feed_hit(repeat('a', 64))), 'passou o limite');
reset role;
update public.calendar_feeds set access_window_start = now() - interval '2 hours' where token_hash = repeat('a', 64);
set local role service_role;
select pg_temp.check((select not limited from public.calendar_feed_hit(repeat('a', 64))), 'nova janela');
reset role;
select pg_temp.check((select last_access_at is not null from public.calendar_feeds where token_hash = repeat('a', 64)), 'último acesso registado');

-- 6. Desligar é para sempre
select pg_temp.como('00000000-0000-4000-8000-000000000a10');
update public.calendar_feeds set revoked_at = now();
do $$ begin
  update public.calendar_feeds set revoked_at = null;
  raise exception 'FALHOU: voltou a ligar um endereço desligado';
exception when insufficient_privilege then null; end $$;
reset role;
set local role service_role;
select pg_temp.check((select count(*) from public.calendar_feed_hit(repeat('a', 64))) = 0, 'desligado → nada');
reset role;

-- 7. Quem sai da família deixa de ter acesso
set local role service_role;
select pg_temp.check((select count(*) from public.calendar_feed_hit(repeat('f', 64))) = 1, 'membro ativo');
reset role;
delete from public.family_members where user_id = '00000000-0000-4000-8000-000000000c10';
set local role service_role;
select pg_temp.check((select count(*) from public.calendar_feed_hit(repeat('f', 64))) = 0, 'saiu da família → nada');
reset role;

-- 8. Configuração e cascata
select pg_temp.check((select column_default from information_schema.columns where table_name = 'app_config' and column_name = 'calendar_sync_open') = 'false', 'fechado por omissão');
delete from public.families where user_id = '00000000-0000-4000-8000-000000000a10';
select pg_temp.check((select count(*) from public.calendar_feeds where token_hash = repeat('a', 64)) = 0, 'cascata');
