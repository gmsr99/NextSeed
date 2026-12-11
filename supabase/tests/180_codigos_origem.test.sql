-- I-57: o código de origem grava-se no registo (só se existir e estiver ativo),
-- não muda depois, e só a equipa vê os códigos e os números.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if to_regclass('public.referral_codes') is null then raise notice 'sem a 057: teste ignorado'; end if;
end $$;

insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000e0180', 'e180@exemplo.invalid');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0180');

-- A equipa cria dois códigos (um ativo e um inativo)
select pg_temp.como('00000000-0000-4000-8000-0000000e0180');
insert into public.referral_codes (code, channel) values ('TESTE180', 'instagram');
insert into public.referral_codes (code, channel, active) values ('PARADO180', 'email', false);
reset role;

-- Registos: código válido (com minúsculas e espaços), inativo, inexistente, sem código e lixo
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000a0180', 'a180@exemplo.invalid', '{"origem":" teste180 "}'),
  ('00000000-0000-4000-8000-0000000b0180', 'b180@exemplo.invalid', '{"origem":"PARADO180"}'),
  ('00000000-0000-4000-8000-0000000c0180', 'c180@exemplo.invalid', '{"origem":"NAOEXISTE"}'),
  ('00000000-0000-4000-8000-0000000d0180', 'd180@exemplo.invalid', '{}'),
  ('00000000-0000-4000-8000-0000000f0180', 'f180@exemplo.invalid', '{"origem":{"x":1}}');
select pg_temp.check((select signup_source from public.families where user_id = '00000000-0000-4000-8000-0000000a0180') = 'TESTE180', 'código válido gravado');
select pg_temp.check((select count(*) from public.families where user_id in ('00000000-0000-4000-8000-0000000b0180','00000000-0000-4000-8000-0000000c0180','00000000-0000-4000-8000-0000000d0180','00000000-0000-4000-8000-0000000f0180') and signup_source is null) = 4,
  'inativo, inexistente, sem código e lixo ficam sem origem');
select pg_temp.check((select count(*) from public.families where user_id::text like '%0180' and user_id <> '00000000-0000-4000-8000-0000000e0180') = 5, 'todas as famílias foram criadas');

-- A família vê a sua origem, não a muda, e não vê os códigos
select pg_temp.como('00000000-0000-4000-8000-0000000a0180');
select pg_temp.check((select signup_source from public.families) = 'TESTE180', 'a família vê a sua origem');
update public.families set signup_source = 'OUTRO';
select pg_temp.check((select signup_source from public.families) = 'TESTE180', 'a origem não muda');
select pg_temp.check((select count(*) from public.referral_codes) = 0, 'a família não vê os códigos');
do $$ begin
  insert into public.referral_codes (code, channel) values ('FAMILIA', 'outro');
  raise exception 'FALHOU: a família criou um código';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform * from public.origin_code_stats();
  raise exception 'FALHOU: a família leu os números';
exception when insufficient_privilege then null; end $$;
reset role;

-- A equipa vê os números: 1 registo; ativa depois do 1.º plano com atividades
select pg_temp.como('00000000-0000-4000-8000-0000000e0180');
select pg_temp.check((select registos from public.origin_code_stats() s join public.referral_codes r on r.id = s.code_id where r.code = 'TESTE180') = 1, '1 registo pelo código');
select pg_temp.check((select ativacoes from public.origin_code_stats() s join public.referral_codes r on r.id = s.code_id where r.code = 'TESTE180') = 0, '0 ativações antes do plano');
reset role;
insert into public.children (id, family_id, name, birth_date, school_year)
  select '00000000-0000-4000-8000-00000c1a0180', id, 'C1', '2019-01-01', '1º ano' from public.families where user_id = '00000000-0000-4000-8000-0000000a0180';
insert into public.weekly_plans (id, family_id, week_start)
  select '00000000-0000-4000-8000-00000b1a0180', id, date '2026-12-07' from public.families where user_id = '00000000-0000-4000-8000-0000000a0180';
insert into public.weekly_plan_items (plan_id, child_id, day_of_week, time_slot, discipline, title)
  values ('00000000-0000-4000-8000-00000b1a0180', '00000000-0000-4000-8000-00000c1a0180', 1, '09:00', 'portugues', 'Ler');
select pg_temp.como('00000000-0000-4000-8000-0000000e0180');
select pg_temp.check((select ativacoes from public.origin_code_stats() s join public.referral_codes r on r.id = s.code_id where r.code = 'TESTE180') = 1, '1 ativação depois do plano');
-- código mal formado é recusado
do $$ begin
  insert into public.referral_codes (code, channel) values ('com espaço', 'outro');
  raise exception 'FALHOU: aceitou um código mal formado';
exception when check_violation then null; end $$;
reset role;

-- anon: nada
select pg_temp.check(not has_function_privilege('anon', 'public.origin_code_stats(uuid[], timestamptz)', 'execute'), 'anon executa origin_code_stats');
