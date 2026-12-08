-- 053 — Feedback da Financinhas (I-53, 9 dez 2026). Migração própria da
-- Financinhas (D-030): só tabelas fin_*, mais uma função comum ao limite de
-- inquéritos (my_last_survey_at).
--
--   fin_feedback_responses  respostas do adulto aos inquéritos I1 a I4, com o
--                           escalão e o número da sessão (nunca a idade nem o
--                           nome). Estrutura validada aqui.
--   fin_feedback_state      o que já se mostrou a cada adulto (para não repetir
--                           e para o limite de um inquérito por semana).
--   fin_lesson_discards     contador SEM família de aulas por dar apagadas
--                           (escalão, modo, dia), para as métricas.
--
--   my_last_survey_at()     último inquérito mostrado a quem pede (NexSeed A/B/C,
--                           programa de arranque e Financinhas; não conta o "Conta-nos")
--   fin_note_discard(uuid)  conta uma aula por dar da própria família antes de a apagar
--   fin_usage_metrics()     métricas agregadas, só para a equipa
--
-- RLS: respostas por família (ler e inserir as suas; sem editar nem apagar);
-- estado por adulto; a equipa (team_admins) lê tudo; anon nada.
-- Apagar a conta: tudo em cascata (os contadores não têm família).
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/053_fin_feedback.sql

-- ─── 1. Validação das respostas ──────────────────────────────────────────────
create or replace function public.fin_feedback_answers_valid(p_instrument text, a jsonb)
  returns boolean
  language plpgsql
  immutable
  set search_path = ''
as $function$
declare
  allowed text[];
  k text;
  opt_text constant integer := 300;
begin
  if a is null or jsonb_typeof(a) <> 'object' then return false; end if;
  allowed := case p_instrument
    when 'I1' then array['envolvimento', 'duracao', 'momento']
    when 'I2' then array['motivo', 'outra_texto']
    when 'I3' then array['papel', 'notebooklm', 'dificuldade', 'fora', 'fora_texto', 'mealheiros']
    when 'I4' then array['desapontado', 'sozinha', 'falta', 'nivel_errado']
    else null end;
  if allowed is null then return false; end if;
  for k in select jsonb_object_keys(a) loop
    if not (k = any (allowed)) then return false; end if;
    -- todos os valores são texto
    if jsonb_typeof(a->k) <> 'string' then return false; end if;
  end loop;
  if p_instrument = 'I1' then
    return coalesce(a->>'envolvimento', '') in ('pouco', 'foi_indo', 'muito')
       and coalesce(a->>'duracao', '') in ('curta', 'certa', 'longa')
       and char_length(coalesce(a->>'momento', '')) <= opt_text;
  elsif p_instrument = 'I2' then
    return coalesce(a->>'motivo', '') in ('tempo', 'notebooklm', 'crianca', 'nao_percebi', 'ainda_vamos', 'outra')
       and char_length(coalesce(a->>'outra_texto', '')) <= opt_text;
  elsif p_instrument = 'I3' then
    return coalesce(a->>'papel', '') in ('1', '2', '3', '4', '5')
       and coalesce(a->>'notebooklm', '') in ('facil', 'algum_trabalho', 'nao_consegui')
       and coalesce(a->>'dificuldade', '') in ('faceis', 'certas', 'dificeis')
       and coalesce(a->>'fora', '') in ('sim', 'ainda_nao')
       and char_length(coalesce(a->>'fora_texto', '')) <= opt_text
       and coalesce(a->>'mealheiros', '') in ('todas', 'as_vezes', 'ainda_nao', 'nao_usamos');
  else
    return coalesce(a->>'desapontado', '') in ('muito', 'pouco', 'indiferente')
       and coalesce(a->>'sozinha', '') in ('sim', 'talvez', 'nao')
       and char_length(btrim(coalesce(a->>'falta', ''))) between 3 and 1000
       and char_length(coalesce(a->>'nivel_errado', '')) <= 1000;
  end if;
end;
$function$;
revoke execute on function public.fin_feedback_answers_valid(text, jsonb) from public, anon;
grant execute on function public.fin_feedback_answers_valid(text, jsonb) to authenticated, service_role;

-- ─── 2. Respostas ────────────────────────────────────────────────────────────
create table if not exists public.fin_feedback_responses (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  instrument text not null check (instrument in ('I1', 'I2', 'I3', 'I4')),
  tier text check (tier is null or tier in ('5-6', '7-8', '9-12')),
  track_session smallint check (track_session is null or track_session between 1 and 12),
  lesson_id uuid references public.fin_lessons(id) on delete set null,
  answers jsonb not null,
  created_at timestamptz not null default now(),
  constraint fin_feedback_responses_answers_check check (public.fin_feedback_answers_valid(instrument, answers))
);
create index if not exists fin_feedback_responses_family_idx on public.fin_feedback_responses (family_id);
create index if not exists fin_feedback_responses_read_idx on public.fin_feedback_responses (instrument, tier, created_at desc);
-- I3 e I4: uma vez por adulto; I1 e I2: uma vez por adulto e aula
create unique index if not exists fin_feedback_responses_once_idx on public.fin_feedback_responses (user_id, instrument) where instrument in ('I3', 'I4');
create unique index if not exists fin_feedback_responses_lesson_idx on public.fin_feedback_responses (user_id, instrument, lesson_id) where instrument in ('I1', 'I2');

alter table public.fin_feedback_responses enable row level security;
drop policy if exists fin_feedback_responses_read on public.fin_feedback_responses;
create policy fin_feedback_responses_read on public.fin_feedback_responses for select to authenticated
  using (family_id = (select public.my_family_id()) or (select public.is_team_admin()));
drop policy if exists fin_feedback_responses_insert_own on public.fin_feedback_responses;
create policy fin_feedback_responses_insert_own on public.fin_feedback_responses for insert to authenticated
  with check (
    family_id = (select public.my_family_id())
    and user_id = (select auth.uid())
    and (lesson_id is null or exists (
      select 1 from public.fin_lessons l where l.id = lesson_id and l.family_id = (select public.my_family_id())
    ))
  );
revoke all on public.fin_feedback_responses from anon;
revoke update, delete on public.fin_feedback_responses from authenticated;

-- ─── 3. O que já se mostrou ──────────────────────────────────────────────────
create table if not exists public.fin_feedback_state (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  key text not null check (key in ('I3', 'I4') or key ~ '^I[12]:[0-9a-f-]{36}$'),
  shown_at timestamptz not null default now(),
  primary key (user_id, key)
);
create index if not exists fin_feedback_state_family_idx on public.fin_feedback_state (family_id);
create index if not exists fin_feedback_state_shown_idx on public.fin_feedback_state (user_id, shown_at desc);

alter table public.fin_feedback_state enable row level security;
drop policy if exists fin_feedback_state_read on public.fin_feedback_state;
create policy fin_feedback_state_read on public.fin_feedback_state for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_team_admin()));
drop policy if exists fin_feedback_state_insert_own on public.fin_feedback_state;
create policy fin_feedback_state_insert_own on public.fin_feedback_state for insert to authenticated
  with check (user_id = (select auth.uid()) and family_id = (select public.my_family_id()));
revoke all on public.fin_feedback_state from anon;
revoke update, delete on public.fin_feedback_state from authenticated;

-- ─── 4. Aulas por dar apagadas (contador sem família) ────────────────────────
create table if not exists public.fin_lesson_discards (
  id uuid primary key default gen_random_uuid(),
  tier text,
  discovery_mode text,
  discarded_on date not null default current_date
);
create index if not exists fin_lesson_discards_tier_idx on public.fin_lesson_discards (tier, discarded_on);
alter table public.fin_lesson_discards enable row level security;
drop policy if exists fin_lesson_discards_team_read on public.fin_lesson_discards;
create policy fin_lesson_discards_team_read on public.fin_lesson_discards for select to authenticated
  using ((select public.is_team_admin()));
revoke all on public.fin_lesson_discards from anon;
revoke insert, update, delete on public.fin_lesson_discards from authenticated;

create or replace function public.fin_note_discard(p_lesson uuid)
  returns void
  language sql
  security definer
  set search_path = ''
as $function$
  insert into public.fin_lesson_discards (tier, discovery_mode)
  select l.tier, l.discovery_mode from public.fin_lessons l
  where l.id = p_lesson and l.family_id = public.my_family_id()
    and l.status = 'por_dar' and l.source = 'app';
$function$;
revoke execute on function public.fin_note_discard(uuid) from public, anon;
grant execute on function public.fin_note_discard(uuid) to authenticated;

-- ─── 5. Um inquérito por semana por adulto (NexSeed, programa e Financinhas) ─
create or replace function public.my_last_survey_at()
  returns timestamptz
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select greatest(
    (select max(s.created_at) from public.feedback_submissions s where s.user_id = (select auth.uid()) and s.instrument <> 'D'),
    (select max(p.submitted_at) from public.program_feedback p where p.submitted_by = (select auth.uid())),
    (select max(f.shown_at) from public.fin_feedback_state f where f.user_id = (select auth.uid()))
  );
$function$;
revoke execute on function public.my_last_survey_at() from public, anon;
grant execute on function public.my_last_survey_at() to authenticated;

-- ─── 6. Métricas de uso (só agregados, só a equipa) ──────────────────────────
create or replace function public.fin_usage_metrics()
  returns jsonb
  language plpgsql
  stable
  security definer
  set search_path = ''
as $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object(
    'por_escalao', coalesce((
      select jsonb_agg(row_to_json(t) order by t.tier) from (
        select l.tier,
          count(*) filter (where l.source = 'app') as geradas,
          count(*) filter (where l.source = 'app' and l.status = 'dada') as dadas,
          round(avg(l.given_on - l.created_at::date) filter (where l.source = 'app' and l.status = 'dada' and l.given_on is not null), 1) as dias_ate_dar,
          round(coalesce((select count(*) from public.fin_signals s join public.fin_lessons x on x.id = s.lesson_id
                          where s.status = 'confirmado' and x.tier is not distinct from l.tier and x.status = 'dada'), 0)::numeric
                / nullif(count(*) filter (where l.status = 'dada'), 0), 2) as vi_isto_por_aula,
          (select count(*) from public.fin_lesson_discards d where d.tier is not distinct from l.tier) as apagadas_por_dar,
          count(distinct l.family_id) as familias
        from public.fin_lessons l group by l.tier
      ) t), '[]'::jsonb),
    'por_modo', coalesce((
      select jsonb_agg(row_to_json(m) order by m.modo) from (
        select coalesce(l.discovery_mode, 'sem modo') as modo,
          count(*) filter (where l.source = 'app') as geradas,
          count(*) filter (where l.status = 'dada') as dadas
        from public.fin_lessons l group by 1
      ) m), '[]'::jsonb),
    'inqueritos', coalesce((
      select jsonb_object_agg(i.instrument, jsonb_build_object('mostrados', i.mostrados, 'respondidos', i.respondidos)) from (
        select x.instrument,
          (select count(*) from public.fin_feedback_state s where split_part(s.key, ':', 1) = x.instrument) as mostrados,
          (select count(*) from public.fin_feedback_responses r where r.instrument = x.instrument) as respondidos
        from (values ('I1'), ('I2'), ('I3'), ('I4')) as x(instrument)
      ) i), '{}'::jsonb)
  );
end;
$function$;
revoke execute on function public.fin_usage_metrics() from public, anon;
grant execute on function public.fin_usage_metrics() to authenticated;
