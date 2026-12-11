-- T-32: com app_config.team_mfa_required ligada, a equipa só passa com aal2.
-- Desligada (o normal), nada muda. As famílias nunca são afetadas.
create or replace function pg_temp.como(uid uuid, aal text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', aal)::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if not exists (select 1 from information_schema.columns where table_name = 'app_config' and column_name = 'team_mfa_required') then
    raise notice 'sem a 059: teste ignorado';
  end if;
end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000e0170', 'e170@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000a0170', 'a170@exemplo.invalid');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0170');
delete from public.families where user_id = '00000000-0000-4000-8000-0000000e0170';  -- a equipa sem família própria
insert into public.app_config (id) values (true) on conflict do nothing;

-- Desligada: a equipa passa com aal1
update public.app_config set team_mfa_required = false;
select pg_temp.como('00000000-0000-4000-8000-0000000e0170', 'aal1');
select pg_temp.check(public.is_team_admin(), 'desligada: a equipa devia passar com aal1');
reset role;

-- Ligada: aal1 não passa, aal2 passa
update public.app_config set team_mfa_required = true;
select pg_temp.como('00000000-0000-4000-8000-0000000e0170', 'aal1');
select pg_temp.check(not public.is_team_admin(), 'ligada: a equipa não devia passar com aal1');
select pg_temp.check((select count(*) from public.families) = 0, 'ligada, aal1: a equipa não devia ler famílias');
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000e0170', 'aal2');
select pg_temp.check(public.is_team_admin(), 'ligada: a equipa devia passar com aal2');
select pg_temp.check((select count(*) from public.families) >= 1, 'ligada, aal2: a equipa lê as famílias');
reset role;

-- Uma família não é afetada (aal1) e nunca é equipa
select pg_temp.como('00000000-0000-4000-8000-0000000a0170', 'aal1');
select pg_temp.check(not public.is_team_admin(), 'família não é equipa');
select pg_temp.check((select count(*) from public.families) = 1, 'família vê a sua, com aal1');
reset role;

-- anon não chama a função nova
select pg_temp.check(not has_function_privilege('anon', 'public.team_mfa_ok()', 'execute'), 'anon executa team_mfa_ok');
