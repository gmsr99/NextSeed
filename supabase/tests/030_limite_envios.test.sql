-- T-19: limite de envios por família e por dia; tipos validados; anon fora.
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000000a3', 'a3@exemplo.invalid');
select pg_temp.como('00000000-0000-4000-8000-0000000000a3');
select pg_temp.check((public.usage_take('email_plano', 2)->>'ok')::boolean, '1.º envio');
select pg_temp.check((public.usage_take('email_plano', 2)->>'ok')::boolean, '2.º envio');
select pg_temp.check(not (public.usage_take('email_plano', 2)->>'ok')::boolean, '3.º envio recusado');
select pg_temp.check((public.usage_take('outro_tipo', 2)->>'ok')::boolean, 'cada tipo conta à parte');
do $$ begin
  perform public.usage_take('DROP TABLE', 2);
  raise exception 'FALHOU: aceitou um tipo inválido';
exception when others then if sqlerrm like 'FALHOU%' then raise; end if; end $$;
reset role;
select pg_temp.check(not has_function_privilege('anon', 'public.usage_take(text, integer)', 'execute'), 'anon não executa');
