-- I-58: semana de experiência (relógio controlado pela data da conta),
-- teto de gerações, outra semana, RLS e funil só para a equipa.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-000000000e14', 'e14@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000a14', 'a14@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000b14', 'b14@exemplo.invalid'),
  ('00000000-0000-4000-8000-000000000c14', 'c14@exemplo.invalid');
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-000000000c14', 'c14@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-000000000a14';
delete from public.families where user_id = '00000000-0000-4000-8000-000000000c14';
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-000000000e14');
insert into public.app_config (id, billing_enabled, free_features) values (true, false, array['forum', 'agenda_comunidade', 'agenda_familia', 'para_ti', 'diario', 'exportar_dados', 'plano_experiencia', 'rumo_previsualizacao', 'financinhas_trilho_1'])
  on conflict (id) do update set billing_enabled = false, free_features = excluded.free_features;
-- A: conta criada há 2 dias (em experiência); B: há 30 dias
update public.families set created_at = now() - interval '2 days' where user_id = '00000000-0000-4000-8000-000000000a14';
update public.families set created_at = now() - interval '30 days' where user_id = '00000000-0000-4000-8000-000000000b14';
create temp table w (k text primary key, d date);
grant select on w to authenticated;
insert into w values ('esta', date_trunc('week', now())::date), ('outra', (date_trunc('week', now()) + interval '7 days')::date);

-- 1. Faturação desligada: conta sempre, nunca trava (nada muda para ninguém)
select pg_temp.como('00000000-0000-4000-8000-000000000a14');
select pg_temp.check((public.trial_take((select d from w where k = 'esta'))->>'ok')::boolean, 'desligada: ok');
select pg_temp.check((public.trial_take((select d from w where k = 'outra'))->>'ok')::boolean, 'desligada: outra semana ok');
select pg_temp.check((public.trial_take((select d from w where k = 'esta'))->>'generations')::int = 3, 'contou 3');
select pg_temp.check((public.trial_take(current_date - extract(isodow from current_date)::int + 3)->>'reason') = 'semana', 'tem de ser uma segunda-feira');
select pg_temp.check((select trial_week from public.family_trials) = (select d from w where k = 'esta'), 'semana da experiência = a 1.ª gerada');
-- não escreve na tabela a partir do browser
do $$ begin update public.family_trials set generations = 0; raise exception 'FALHOU: família mudou o contador';
exception when insufficient_privilege then null; end $$;
do $$ begin insert into public.family_trials (family_id, started_at) values (public.my_family_id(), now()); raise exception 'FALHOU: família criou';
exception when insufficient_privilege then null; end $$;
do $$ begin delete from public.family_trials; raise exception 'FALHOU: família apagou';
exception when insufficient_privilege then null; end $$;
reset role;

-- 2. Faturação ligada (só neste teste)
update public.app_config set billing_enabled = true where id;
select pg_temp.como('00000000-0000-4000-8000-000000000a14');
select pg_temp.check(public.family_plan() = 'familia', 'experiência: Família completo');
select pg_temp.check(public.has_feature('portefolio'), 'experiência: portefólio aberto');
select pg_temp.check((public.trial_take((select d from w where k = 'outra'))->>'reason') = 'familia', 'outra semana pede o Família');
reset role;
update public.family_trials set generations = 20 where family_id = (select id from public.families where user_id = '00000000-0000-4000-8000-000000000a14');
select pg_temp.como('00000000-0000-4000-8000-000000000a14');
select pg_temp.check((public.trial_take((select d from w where k = 'esta'))->>'reason') = 'limite', 'teto de 20 gerações');
reset role;
-- membro convidado: lê a linha da família e conta para a mesma família
select pg_temp.como('00000000-0000-4000-8000-000000000c14');
select pg_temp.check((select count(*) from public.family_trials) = 1, 'membro lê a da família');
select pg_temp.check(public.family_plan() = 'familia', 'membro em experiência');
reset role;
-- 3. Depois dos 7 dias: Comunidade; gerar outra semana pede o Família
select pg_temp.como('00000000-0000-4000-8000-000000000b14');
select pg_temp.check(public.family_plan() = 'comunidade', 'depois dos 7 dias: Comunidade');
select pg_temp.check(public.has_feature('diario'), 'o Diário continua');
select pg_temp.check(not public.has_feature('plano_semanal'), 'sem plano semanal novo');
select pg_temp.check((public.trial_take((select d from w where k = 'esta'))->>'reason') = 'familia', 'gerar pede o Família');
select pg_temp.check((select count(*) from public.family_trials) = 1, 'B só vê a sua');
reset role;
-- com o Família pago, sem travas
insert into public.subscriptions (family_id, stripe_subscription_id, status)
  select id, 'sub_B14', 'active' from public.families where user_id = '00000000-0000-4000-8000-000000000b14';
select pg_temp.como('00000000-0000-4000-8000-000000000b14');
select pg_temp.check((public.trial_take((select d from w where k = 'outra'))->>'ok')::boolean, 'Família pago: ok');
reset role;

-- 4. anon e funil
do $$ begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  perform 1 from public.family_trials;
  raise exception 'FALHOU: anon leu';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.como('00000000-0000-4000-8000-000000000a14');
do $$ begin perform public.funnel_metrics(90); raise exception 'FALHOU: família viu o funil';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.como('00000000-0000-4000-8000-000000000e14');
select pg_temp.check((public.funnel_metrics(90)->>'contas')::int >= 2, 'funil: contas');
select pg_temp.check((public.funnel_metrics(90)->>'familia')::int >= 1, 'funil: Família');
select pg_temp.check((select count(*) from public.family_trials) >= 2, 'equipa lê todas');
reset role;
-- 5. Cascata
delete from public.families where user_id = '00000000-0000-4000-8000-000000000a14';
select pg_temp.check((select count(*) from public.family_trials t join public.families f on f.id = t.family_id) = 1, 'cascata');
