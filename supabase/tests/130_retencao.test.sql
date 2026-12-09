-- I-04 noite 3: matriz final no servidor e retenção em ensaio (só a equipa).
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email, last_sign_in_at) values
  ('00000000-0000-4000-8000-000000000e13', 'e13@exemplo.invalid', now()),
  ('00000000-0000-4000-8000-000000000a13', 'a13@exemplo.invalid', now() - interval '10 months'),
  ('00000000-0000-4000-8000-000000000b13', 'b13@exemplo.invalid', now() - interval '2 months'),
  ('00000000-0000-4000-8000-000000000c13', 'c13@exemplo.invalid', now() - interval '11 months');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-000000000e13');
update public.families set created_at = now() - interval '1 year' where user_id in ('00000000-0000-4000-8000-000000000a13', '00000000-0000-4000-8000-000000000b13', '00000000-0000-4000-8000-000000000c13');
insert into public.app_config (id, billing_enabled) values (true, false) on conflict (id) do update set billing_enabled = false;
-- C: inativo no login, mas registou no Diário há 1 mês (com 2 fotos) → ativo
insert into public.activities (family_id, title, activity_date, photos, created_at, extra_disciplines)
  select id, 'Registo', current_date, array['a.jpg', 'b.jpg'], now() - interval '1 month', '{}' from public.families where user_id = '00000000-0000-4000-8000-000000000c13';
-- A: 3 fotos antigas
insert into public.activities (family_id, title, activity_date, photos, created_at, extra_disciplines)
  select id, 'Antigo', current_date - 330, array['1.jpg', '2.jpg', '3.jpg'], now() - interval '11 months', '{}' from public.families where user_id = '00000000-0000-4000-8000-000000000a13';

-- anon e famílias: não
do $$ begin
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
  perform public.retention_candidates(9);
  raise exception 'FALHOU: anon';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.como('00000000-0000-4000-8000-000000000b13');
do $$ begin perform public.retention_candidates(9); raise exception 'FALHOU: família viu a lista';
exception when insufficient_privilege then null; end $$;
reset role;

-- equipa: só A (10 meses sem nada); B entrou há 2 meses; C registou há 1 mês
select pg_temp.como('00000000-0000-4000-8000-000000000e13');
select pg_temp.check((select count(*) from public.retention_candidates(9)) = 1, 'só uma conta inativa');
select pg_temp.check((select fotos from public.retention_candidates(9)) = 3, 'conta as fotos');
select pg_temp.check((select codigo from public.retention_candidates(9)) ~ '^P-[0-9A-F]{6}$', 'só o código, sem nome nem email');
select pg_temp.check((select fotos_apagadas_em - aviso_em from public.retention_candidates(9)) = 30, '30 dias entre aviso e fotos');
select pg_temp.check((select count(*) from public.retention_candidates(1)) = 2, 'com 1 mês, também B');
reset role;

-- com a faturação ligada, uma família a pagar não entra
update public.app_config set billing_enabled = true where id;
insert into public.subscriptions (family_id, stripe_subscription_id, status)
  select id, 'sub_A13', 'active' from public.families where user_id = '00000000-0000-4000-8000-000000000a13';
select pg_temp.como('00000000-0000-4000-8000-000000000e13');
select pg_temp.check((select count(*) from public.retention_candidates(9)) = 0, 'a pagar não entra');
reset role;
-- a função só lê: nada foi apagado
select pg_temp.check((select count(*) from public.activities where photos is not null) = 2, 'nada apagado');
