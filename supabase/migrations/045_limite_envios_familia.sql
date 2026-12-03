-- 045 — Limite de envios por família e por dia (T-19, 3 dez 2026)
--
-- Contador genérico por família, dia e tipo (ex.: "email_plano"), usado pelas
-- edge functions que enviam emails em nome da família. Evita que uma conta use
-- o envio de emails da NexSeed sem limite. Escrever só pela função.
--
-- Não apaga nem altera dados. Idempotente.
-- Reverter: supabase/rollback/045_limite_envios_familia.sql

create table if not exists public.family_usage (
  family_id uuid not null references public.families(id) on delete cascade,
  day date not null default (now() at time zone 'Europe/Lisbon')::date,
  kind text not null check (kind ~ '^[a-z_]{1,40}$'),
  calls integer not null default 0,
  primary key (family_id, day, kind)
);
alter table public.family_usage enable row level security;
drop policy if exists family_usage_read_own on public.family_usage;
create policy family_usage_read_own on public.family_usage for select to authenticated
  using (family_id = (select public.my_family_id()));
revoke insert, update, delete on public.family_usage from anon, authenticated;

create or replace function public.usage_take(p_kind text, p_limit integer)
  returns jsonb
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_family uuid := public.my_family_id();
  v_day date := (now() at time zone 'Europe/Lisbon')::date;
  v_calls integer;
begin
  if v_family is null then
    return jsonb_build_object('ok', false, 'reason', 'sem_familia');
  end if;
  if p_kind is null or p_kind !~ '^[a-z_]{1,40}$' then
    raise exception 'tipo inválido';
  end if;
  insert into public.family_usage as u (family_id, day, kind, calls)
  values (v_family, v_day, p_kind, 1)
  on conflict (family_id, day, kind) do update set calls = u.calls + 1
  returning calls into v_calls;
  if v_calls > greatest(p_limit, 1) then
    return jsonb_build_object('ok', false, 'reason', 'limite_diario', 'calls', v_calls, 'limit', p_limit);
  end if;
  return jsonb_build_object('ok', true, 'calls', v_calls, 'limit', p_limit);
end;
$function$;
revoke execute on function public.usage_take(text, integer) from public, anon;
grant execute on function public.usage_take(text, integer) to authenticated;
