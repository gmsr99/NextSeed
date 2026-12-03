-- 046 — Mudar os títulos de várias atividades do plano num só pedido (3 dez 2026)
--
-- "Semana difícil" (P-28) mudava o título de cada atividade com um pedido à
-- parte (até ~60). Esta função faz tudo num só UPDATE. Corre com as permissões
-- de quem chama (SECURITY INVOKER): a RLS de weekly_plan_items continua a
-- decidir que linhas a família pode mudar. Só muda o título.
--
-- Não apaga dados. Idempotente. Reverter: supabase/rollback/046_titulos_do_plano_num_pedido.sql

create or replace function public.set_plan_item_titles(p_changes jsonb)
  returns integer
  language sql
  security invoker
  set search_path = ''
as $function$
  with c as (
    select (x->>'id')::uuid as id, left(x->>'title', 300) as title
    from jsonb_array_elements(coalesce(p_changes, '[]'::jsonb)) x
    where jsonb_typeof(p_changes) = 'array'
    limit 200
  ), u as (
    update public.weekly_plan_items w set title = c.title
    from c where w.id = c.id and c.title is not null and length(c.title) > 0
    returning 1
  )
  select count(*)::integer from u;
$function$;
revoke execute on function public.set_plan_item_titles(jsonb) from public, anon;
grant execute on function public.set_plan_item_titles(jsonb) to authenticated;
