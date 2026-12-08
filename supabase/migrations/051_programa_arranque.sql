-- 051 — Programa de arranque e feedback mensal (I-51 / ARR-01, 8 dez 2026)
--
--   program_enrollments  quem está no programa (uma linha por família):
--                        criada pelo webhook do Stripe (cupão ARRANQUE50, I-04)
--                        ou pela equipa à mão. Estado ativo | terminado | saiu.
--                        coupon_removed_at: a equipa marca quando retirou o
--                        cupão no Stripe (prazo de uma ronda passou).
--   program_feedback     respostas de cada ronda (1, 2, 3), uma por família e
--                        ronda, com a estrutura validada aqui
--                        (program_answers_valid) e no cliente.
--
-- O mês k do programa termina em entered_at + k meses; a ronda k abre 5 dias
-- antes (program_round_opens_at). Não se responde antes de a ronda abrir.
-- RLS: a família lê a sua inscrição e lê e escreve só as suas respostas (só
-- inserir); a equipa (team_admins) lê tudo e gere as inscrições; anon nada.
-- Apagar a conta: cai tudo em cascata com a família.
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/051_programa_arranque.sql

-- ─── 1. Funções puras ────────────────────────────────────────────────────────
create or replace function public.program_round_opens_at(p_entered timestamptz, p_round integer)
  returns timestamptz
  language sql
  stable
  set search_path = ''
as $function$
  select p_entered + make_interval(months => p_round) - interval '5 days';
$function$;

-- Código curto da família para a equipa (nunca o nome nem o email)
create or replace function public.program_family_code(p_family uuid)
  returns text
  language sql
  immutable
  set search_path = ''
as $function$
  select 'P-' || upper(substr(encode(sha256(convert_to(p_family::text, 'UTF8')), 'hex'), 1, 6));
$function$;

create or replace function public.program_answers_valid(p_round integer, a jsonb)
  returns boolean
  language plpgsql
  immutable
  set search_path = ''
as $function$
declare
  allowed text[] := case when p_round = 3
    then array['q1', 'q2', 'q3', 'q4', 'q5_continuar', 'q5_porque']
    else array['q1', 'q2', 'q3', 'q4', 'q5'] end;
  k text;
  n integer;
begin
  if p_round is null or p_round not between 1 and 3 then return false; end if;
  if a is null or jsonb_typeof(a) <> 'object' then return false; end if;
  for k in select jsonb_object_keys(a) loop
    if not (k = any (allowed)) then return false; end if;
  end loop;
  -- 1. Poupou tempo?
  if coalesce(a->>'q1', '') not in ('nada', 'um_pouco', 'bastante', 'muito') then return false; end if;
  -- 2. Mais útil: 1 ou 2 opções da lista, sem repetir
  if coalesce(jsonb_typeof(a->'q2'), '') <> 'array' then return false; end if;
  n := jsonb_array_length(a->'q2');
  if n not between 1 and 2 then return false; end if;
  if exists (
    select 1 from jsonb_array_elements(a->'q2') e
    where jsonb_typeof(e) <> 'string'
       or (e #>> '{}') not in ('plano_semanal', 'rumo_do_ano', 'diario', 'portefolio_relatorios', 'financinhas', 'comunidade_agenda', 'outra')
  ) then return false; end if;
  if (select count(distinct e) from jsonb_array_elements_text(a->'q2') e) <> n then return false; end if;
  -- 3. Recomendação 0 a 10 (inteiro)
  if coalesce(jsonb_typeof(a->'q3'), '') <> 'number' then return false; end if;
  if (a->>'q3')::numeric not between 0 and 10 or (a->>'q3')::numeric <> trunc((a->>'q3')::numeric) then return false; end if;
  -- 4. Uma coisa a mudar: obrigatória, 10 a 1000 caracteres
  if coalesce(jsonb_typeof(a->'q4'), '') <> 'string' or char_length(btrim(a->>'q4')) not between 10 and 1000 then return false; end if;
  -- 5.
  if p_round = 3 then
    if coalesce(a->>'q5_continuar', '') not in ('sim', 'ainda_nao_sei', 'nao') then return false; end if;
    if a ? 'q5_porque' and (jsonb_typeof(a->'q5_porque') <> 'string' or char_length(a->>'q5_porque') > 1000) then return false; end if;
  else
    if a ? 'q5' and (jsonb_typeof(a->'q5') <> 'string' or char_length(a->>'q5') > 2000) then return false; end if;
  end if;
  return true;
end;
$function$;

-- ─── 2. Inscrições ───────────────────────────────────────────────────────────
create table if not exists public.program_enrollments (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null unique references public.families(id) on delete cascade,
  entered_at timestamptz not null default now(),
  status text not null default 'ativo' check (status in ('ativo', 'terminado', 'saiu')),
  stripe_subscription_id text check (stripe_subscription_id is null or stripe_subscription_id ~ '^sub_[A-Za-z0-9]+$'),
  coupon_removed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists program_enrollments_status_idx on public.program_enrollments (status, entered_at desc);

alter table public.program_enrollments enable row level security;
drop policy if exists program_enrollments_read on public.program_enrollments;
create policy program_enrollments_read on public.program_enrollments for select to authenticated
  using (family_id = (select public.my_family_id()) or (select public.is_team_admin()));
drop policy if exists program_enrollments_team_insert on public.program_enrollments;
create policy program_enrollments_team_insert on public.program_enrollments for insert to authenticated
  with check ((select public.is_team_admin()));
drop policy if exists program_enrollments_team_update on public.program_enrollments;
create policy program_enrollments_team_update on public.program_enrollments for update to authenticated
  using ((select public.is_team_admin())) with check ((select public.is_team_admin()));
drop policy if exists program_enrollments_team_delete on public.program_enrollments;
create policy program_enrollments_team_delete on public.program_enrollments for delete to authenticated
  using ((select public.is_team_admin()));
revoke all on public.program_enrollments from anon;

-- ─── 3. Respostas ────────────────────────────────────────────────────────────
create table if not exists public.program_feedback (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  round smallint not null check (round between 1 and 3),
  answers jsonb not null,
  submitted_at timestamptz not null default now(),
  submitted_by uuid default auth.uid() references auth.users(id) on delete set null,
  constraint program_feedback_family_round_key unique (family_id, round),
  constraint program_feedback_answers_check check (public.program_answers_valid(round, answers))
);
create index if not exists program_feedback_round_idx on public.program_feedback (round, submitted_at desc);

alter table public.program_feedback enable row level security;
drop policy if exists program_feedback_read on public.program_feedback;
create policy program_feedback_read on public.program_feedback for select to authenticated
  using (family_id = (select public.my_family_id()) or (select public.is_team_admin()));
drop policy if exists program_feedback_insert_own on public.program_feedback;
create policy program_feedback_insert_own on public.program_feedback for insert to authenticated
  with check (
    family_id = (select public.my_family_id())
    and submitted_by = (select auth.uid())
    and exists (
      select 1 from public.program_enrollments e
      where e.family_id = program_feedback.family_id
        and e.status in ('ativo', 'terminado')
        and now() >= public.program_round_opens_at(e.entered_at, program_feedback.round)
    )
  );
-- Sem editar nem apagar a partir do browser (nem a família nem a equipa)
revoke all on public.program_feedback from anon;
revoke update, delete on public.program_feedback from authenticated;

revoke execute on function public.program_answers_valid(integer, jsonb) from public, anon;
grant execute on function public.program_answers_valid(integer, jsonb) to authenticated, service_role;
revoke execute on function public.program_round_opens_at(timestamptz, integer) from public, anon;
grant execute on function public.program_round_opens_at(timestamptz, integer) to authenticated, service_role;
revoke execute on function public.program_family_code(uuid) from public, anon;
grant execute on function public.program_family_code(uuid) to authenticated, service_role;
