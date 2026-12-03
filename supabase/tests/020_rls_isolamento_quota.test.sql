-- T-18: as políticas continuam a isolar as famílias depois da reescrita com
-- "(select …)", nenhuma ficou por embrulhar, anon não chama funções
-- SECURITY DEFINER e a quota diária de IA conta por família.
-- Só corre depois da 044 (o runner aplica-a quando é passada como argumento).

create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

do $$ begin
  if to_regclass('public.ai_usage') is null then
    raise notice 'sem a 044: teste ignorado';
  end if;
end $$;

-- Duas famílias, cada uma com uma criança, um plano e uma atividade
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a2', 'a@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b2', 'b@exemplo.invalid');
insert into public.children (family_id, name, birth_date, school_year)
  select id, 'C1', '2019-01-01', '1º ano' from public.families
  where user_id in ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000b2');
insert into public.weekly_plans (family_id, week_start)
  select id, date '2026-12-07' from public.families
  where user_id in ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000b2');
insert into public.activities (family_id, child_id, title, activity_date)
  select c.family_id, c.id, 'Atividade', date '2026-12-07' from public.children c
  join public.families f on f.id = c.family_id
  where f.user_id in ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000b2');

select pg_temp.como('00000000-0000-4000-8000-0000000000a2');
select pg_temp.check((select count(*) from public.children) = 1, 'children: só a da própria família');
select pg_temp.check((select count(*) from public.weekly_plans) = 1, 'weekly_plans: só o da própria família');
select pg_temp.check((select count(*) from public.activities) = 1, 'activities: só a da própria família');
select pg_temp.check((select count(*) from public.families) = 1, 'families: só a própria');
-- Não consegue escrever noutra família
do $$ begin
  insert into public.children (family_id, name, birth_date, school_year)
    select id, 'X', '2019-01-01', '1º ano' from public.families f
    where f.user_id = '00000000-0000-4000-8000-0000000000b2';
  -- a família B não é visível, por isso o insert não tem linhas: confirmar
  if exists (select 1 from public.children where name = 'X') then raise exception 'FALHOU: escreveu noutra família'; end if;
end $$;
do $$ begin
  insert into public.children (family_id, name, birth_date, school_year)
    values ((select f.id from public.families f limit 0), 'Y', '2019-01-01', '1º ano');
  raise exception 'FALHOU: insert sem família devia ser recusado';
exception when not_null_violation or insufficient_privilege or check_violation then null;
  when others then if sqlerrm like 'FALHOU%' then raise; end if;
end $$;
reset role;

-- Nenhuma política ficou a calcular as funções por linha
select pg_temp.check(not exists (
  select 1 from pg_policies where schemaname = 'public'
    and (coalesce(qual, '') || coalesce(with_check, '')) ~ '(?<!SELECT )\m(auth\.uid\(\)|my_family_id\(\)|is_team_admin\(\))'),
  'há políticas sem (select …)');

-- anon não executa funções SECURITY DEFINER
select pg_temp.check(not exists (
  select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
    and has_function_privilege('anon', p.oid, 'execute')), 'anon executa uma função SECURITY DEFINER');

-- Quota: conta por família e recusa acima do limite
select pg_temp.como('00000000-0000-4000-8000-0000000000a2');
select pg_temp.check((public.ai_quota_take(2)->>'ok')::boolean, '1.º pedido aceite');
select pg_temp.check((public.ai_quota_take(2)->>'ok')::boolean, '2.º pedido aceite');
select pg_temp.check(not (public.ai_quota_take(2)->>'ok')::boolean, '3.º pedido recusado (limite 2)');
select pg_temp.check((select count(*) from public.ai_usage) = 1, 'vê só a contagem da própria família');
do $$ begin
  update public.ai_usage set calls = 0;
  if exists (select 1 from public.ai_usage where calls = 0) then raise exception 'FALHOU: conseguiu repor a contagem'; end if;
exception when insufficient_privilege then null;
end $$;
reset role;
select pg_temp.como('00000000-0000-4000-8000-0000000000b2');
select pg_temp.check((public.ai_quota_take(2)->>'ok')::boolean, 'a outra família tem a sua própria quota');
reset role;
