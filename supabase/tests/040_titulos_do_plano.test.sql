-- 046: muda títulos num só pedido, só nas atividades da própria família.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a4', 'a4@exemplo.invalid'),
  ('00000000-0000-4000-8000-0000000000b4', 'b4@exemplo.invalid');
insert into public.children (family_id, name, birth_date, school_year)
  select id, 'C1', '2019-01-01', '1º ano' from public.families where user_id in ('00000000-0000-4000-8000-0000000000a4', '00000000-0000-4000-8000-0000000000b4');
insert into public.weekly_plans (family_id, week_start)
  select id, date '2026-12-07' from public.families where user_id in ('00000000-0000-4000-8000-0000000000a4', '00000000-0000-4000-8000-0000000000b4');
insert into public.weekly_plan_items (plan_id, child_id, day_of_week, time_slot, discipline, title)
  select p.id, c.id, d, '09:30', 'math', 'Contar' from public.weekly_plans p join public.children c on c.family_id = p.family_id, generate_series(1, 3) d
  where p.family_id in (select id from public.families where user_id in ('00000000-0000-4000-8000-0000000000a4', '00000000-0000-4000-8000-0000000000b4'));
create temp table ids as
  select w.id, f.user_id from public.weekly_plan_items w join public.weekly_plans p on p.id = w.plan_id join public.families f on f.id = p.family_id
  where f.user_id in ('00000000-0000-4000-8000-0000000000a4', '00000000-0000-4000-8000-0000000000b4');
grant select on ids to authenticated;

select pg_temp.como('00000000-0000-4000-8000-0000000000a4');
-- Pede para mudar todas (as suas e as da outra família): só as suas mudam
select pg_temp.check(public.set_plan_item_titles(
  (select jsonb_agg(jsonb_build_object('id', id, 'title', 'Semana leve · Contar')) from ids)) = 3, 'mudou 3 (só as da família)');
reset role;
select pg_temp.check((select count(*) from public.weekly_plan_items w join ids on ids.id = w.id
  where ids.user_id = '00000000-0000-4000-8000-0000000000b4' and w.title = 'Contar') = 3, 'a outra família ficou igual');
select pg_temp.check(public.set_plan_item_titles('"nao-e-lista"'::jsonb) = 0, 'entrada inválida não muda nada');
select pg_temp.check(not has_function_privilege('anon', 'public.set_plan_item_titles(jsonb)', 'execute'), 'anon não executa');
