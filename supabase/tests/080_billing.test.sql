-- I-04: faturação. Cada família lê só o seu; ninguém escreve do browser; a
-- equipa lê tudo; anon nada; tudo aberto enquanto billing_enabled = false.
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

-- E8 = equipa; A8 e B8 = famílias diferentes (responsáveis); C8 = membro convidado da família de A8
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000e8', 'e8@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000a8', 'a8@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b8', 'b8@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000c8', 'c8@exemplo.invalid');
insert into public.family_members (family_id, user_id, email, role)
  select id, '00000000-0000-4000-8000-0000000000c8', 'c8@exemplo.invalid', 'member' from public.families where user_id = '00000000-0000-4000-8000-0000000000a8';
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000c8';
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000000e8');
-- contas com mais de 7 dias (fora da semana de experiência da 056)
update public.families set created_at = now() - interval '30 days' where user_id in ('00000000-0000-4000-8000-0000000000a8', '00000000-0000-4000-8000-0000000000b8');
-- a linha de configuração é dado (não vem na fotografia do esquema)
insert into public.app_config (id, billing_enabled, free_features)
values (true, false, array['forum', 'agenda_comunidade', 'agenda_familia', 'para_ti', 'diario', 'exportar_dados', 'plano_experiencia'])
on conflict (id) do nothing;

-- dados escritos como service role (o webhook)
insert into public.billing_customers (family_id, stripe_customer_id)
  select id, 'cus_A8test' from public.families where user_id = '00000000-0000-4000-8000-0000000000a8';
insert into public.billing_customers (family_id, stripe_customer_id)
  select id, 'cus_B8test' from public.families where user_id = '00000000-0000-4000-8000-0000000000b8';
insert into public.subscriptions (family_id, stripe_subscription_id, status, price_lookup_key, tier, "interval")
  select id, 'sub_A8test', 'active', 'familia_2_mensal', 2, 'month' from public.families where user_id = '00000000-0000-4000-8000-0000000000a8';
insert into public.subscriptions (family_id, stripe_subscription_id, status, price_lookup_key, tier, "interval")
  select id, 'sub_B8test', 'canceled', 'familia_1_anual', 1, 'year' from public.families where user_id = '00000000-0000-4000-8000-0000000000b8';
insert into public.billing_events (stripe_event_id, type) values ('evt_test_1', 'customer.subscription.created');

-- valores inválidos recusados pela própria tabela
do $$ begin
  insert into public.subscriptions (family_id, stripe_subscription_id, status)
    select id, 'sub_X', 'inventado' from public.families limit 1;
  raise exception 'FALHOU: estado inventado';
exception when check_violation then null; end $$;
do $$ begin
  insert into public.billing_events (stripe_event_id, type) values ('evt_test_1', 'repetido');
  raise exception 'FALHOU: evento repetido entrou';
exception when unique_violation then null; end $$;

-- 1. Flag desligada: todos têm tudo
select pg_temp.como('00000000-0000-4000-8000-0000000000b8');
select pg_temp.check(public.family_plan() = 'familia', 'desligado: família cancelada continua com tudo');
select pg_temp.check(public.has_feature('portefolio'), 'desligado: portefólio aberto');
reset role;

-- 2. anon: nada
select pg_temp.anon();
do $$ begin
  perform 1 from public.subscriptions;
  raise exception 'FALHOU: anon leu subscrições';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform 1 from public.billing_customers;
  raise exception 'FALHOU: anon leu clientes';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform 1 from public.app_config;
  raise exception 'FALHOU: anon leu a configuração';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.family_plan();
  raise exception 'FALHOU: anon executou family_plan';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform public.has_feature('forum');
  raise exception 'FALHOU: anon executou has_feature';
exception when insufficient_privilege then null; end $$;
reset role;

-- 3. Responsável de A: lê o seu, não o de B; não escreve nada
select pg_temp.como('00000000-0000-4000-8000-0000000000a8');
select pg_temp.check((select count(*) from public.subscriptions) = 1, 'A lê só a sua subscrição');
select pg_temp.check((select stripe_subscription_id from public.subscriptions) = 'sub_A8test', 'é a de A');
select pg_temp.check((select count(*) from public.billing_customers) = 1, 'A lê só o seu cliente');
select pg_temp.check((select count(*) from public.billing_events) = 0, 'família não lê eventos');
select pg_temp.check((select billing_enabled from public.app_config) = false, 'lê a configuração');
do $$ begin
  insert into public.subscriptions (family_id, stripe_subscription_id, status)
    values (public.my_family_id(), 'sub_forjada', 'active');
  raise exception 'FALHOU: família criou subscrição';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update public.subscriptions set status = 'active';
  raise exception 'FALHOU: família mudou subscrição';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.subscriptions;
  raise exception 'FALHOU: família apagou subscrição';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.billing_customers (family_id, stripe_customer_id) values (public.my_family_id(), 'cus_forjado');
  raise exception 'FALHOU: família criou cliente';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update public.app_config set billing_enabled = true;
  raise exception 'FALHOU: família ligou a faturação';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into public.billing_events (stripe_event_id, type) values ('evt_forjado', 'x');
  raise exception 'FALHOU: família escreveu evento';
exception when insufficient_privilege then null; end $$;
reset role;

-- 4. Membro convidado de A: lê o da família, não escreve
select pg_temp.como('00000000-0000-4000-8000-0000000000c8');
select pg_temp.check((select count(*) from public.subscriptions) = 1, 'membro lê a subscrição da família');
do $$ begin
  update public.subscriptions set cancel_at_period_end = true;
  raise exception 'FALHOU: membro mudou subscrição';
exception when insufficient_privilege then null; end $$;
reset role;

-- 5. Outra família (B): não vê a de A
select pg_temp.como('00000000-0000-4000-8000-0000000000b8');
select pg_temp.check((select count(*) from public.subscriptions where stripe_subscription_id = 'sub_A8test') = 0, 'B não vê A');
select pg_temp.check((select count(*) from public.billing_customers where stripe_customer_id = 'cus_A8test') = 0, 'B não vê o cliente de A');
reset role;

-- 6. Equipa: lê tudo, não escreve
select pg_temp.como('00000000-0000-4000-8000-0000000000e8');
select pg_temp.check((select count(*) from public.subscriptions) = 2, 'equipa lê todas');
select pg_temp.check((select count(*) from public.billing_events) = 1, 'equipa lê eventos');
do $$ begin
  update public.subscriptions set status = 'active';
  raise exception 'FALHOU: equipa mudou subscrição pelo browser';
exception when insufficient_privilege then null; end $$;
reset role;

-- 7. Flag ligada (só neste teste, desfeito no fim): A paga, B cancelou
update public.app_config set billing_enabled = true where id;
select pg_temp.como('00000000-0000-4000-8000-0000000000a8');
select pg_temp.check(public.family_plan() = 'familia', 'ligado: A ativa é Família');
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000000c8');
select pg_temp.check(public.family_plan() = 'familia', 'ligado: membro de A também');
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000000b8');
select pg_temp.check(public.family_plan() = 'comunidade', 'ligado: B cancelada volta ao Comunidade');
select pg_temp.check(public.has_feature('forum'), 'Comunidade tem o Fórum');
select pg_temp.check(public.has_feature('exportar_dados'), 'Comunidade exporta sempre');
select pg_temp.check(not public.has_feature('portefolio'), 'Comunidade sem portefólio');
-- cancelar não apagou nada
select pg_temp.check((select count(*) from public.subscriptions) = 1, 'B continua a ver a sua linha');
reset role;
-- past_due ainda conta como Família
update public.subscriptions set status = 'past_due' where stripe_subscription_id = 'sub_A8test';
select pg_temp.como('00000000-0000-4000-8000-0000000000a8');
select pg_temp.check(public.family_plan() = 'familia', 'past_due ainda é Família');
reset role;

-- 8. Apagar a família leva as linhas em cascata
delete from public.families where user_id = '00000000-0000-4000-8000-0000000000b8';
select pg_temp.check((select count(*) from public.subscriptions where stripe_subscription_id = 'sub_B8test') = 0, 'cascata: subscrição');
select pg_temp.check((select count(*) from public.billing_customers where stripe_customer_id = 'cus_B8test') = 0, 'cascata: cliente');
