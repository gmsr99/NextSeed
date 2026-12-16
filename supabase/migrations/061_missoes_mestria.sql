-- 061 · I-29 (versão completa) · Missões do Mundo com passos de mestria
-- Spec: docs/specs/I-29_mestria.md (D-027 e D-028)
--
-- Aditiva e idempotente: duas tabelas novas, sem mexer nas que existem.
-- mission_rewards e reward_redemptions ficam como estão (nada se apaga) e
-- mission_completions.points_earned deixa de ser lido pela app.
--
-- mission_mastery         o passo atual de cada missão, por criança
--                         (1 Com ajuda · 2 Com uma dica · 3 Sozinho · 4 Ensino alguém)
-- mission_mastery_events  cada "Vi isto" do adulto: o passo, a data e uma nota
--                         opcional (texto do adulto; nunca vai ao Gemini)
--
-- Regras na base de dados (e não só na app):
--   * A app só escreve em mission_mastery_events (insert). O passo atual é
--     escrito por um gatilho, que aceita só o passo seguinte: um passo de cada
--     vez, nunca desce, no máximo 4.
--   * O ponto de partida é o passo 1 se a criança já concluiu a missão
--     (mission_completions), senão 0 ("ainda não começou"). Os dados antigos
--     não ganham observações inventadas: não há linhas pré-preenchidas.
--   * Concluir uma missão não mexe no passo.
--   * Sem update nem delete pela app: o que o adulto viu fica. Sai tudo com a
--     criança ou com a família (on delete cascade) e entra no export.
--
-- RLS: só a própria família (my_family_id()); a equipa não lê. A criança tem
-- de ser da família de quem escreve.
-- Reverter: supabase/rollback/061_missoes_mestria.sql

create table if not exists public.mission_mastery (
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  mission_id text not null check (mission_id ~ '^[a-z0-9_-]{1,40}$'),
  level smallint not null check (level between 1 and 4),
  updated_at timestamptz not null default now(),
  primary key (child_id, mission_id)
);
create index if not exists mission_mastery_family_id_idx on public.mission_mastery (family_id);

create table if not exists public.mission_mastery_events (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  mission_id text not null check (mission_id ~ '^[a-z0-9_-]{1,40}$'),
  level smallint not null check (level between 1 and 4),
  observed_at timestamptz not null default now(),
  note text check (note is null or char_length(note) <= 280)
);
create index if not exists mission_mastery_events_child_idx on public.mission_mastery_events (child_id, mission_id, observed_at);
create index if not exists mission_mastery_events_family_id_idx on public.mission_mastery_events (family_id);

comment on table public.mission_mastery is
  'I-29: passo de mestria atual por criança e missão (1 com ajuda, 2 com uma dica, 3 sozinho, 4 ensino alguém). Escrito só pelo gatilho de mission_mastery_events. Dados de desenvolvimento de menores (doc 04).';
comment on table public.mission_mastery_events is
  'I-29: cada "Vi isto" do adulto (passo, data, nota opcional até 280 caracteres). A nota nunca vai ao Gemini. Dados de desenvolvimento de menores (doc 04).';

alter table public.mission_mastery enable row level security;
alter table public.mission_mastery_events enable row level security;

-- Leitura: só a própria família
drop policy if exists mission_mastery_select_family on public.mission_mastery;
create policy mission_mastery_select_family on public.mission_mastery for select to authenticated
  using (family_id = (select public.my_family_id()));

drop policy if exists mission_mastery_events_select_family on public.mission_mastery_events;
create policy mission_mastery_events_select_family on public.mission_mastery_events for select to authenticated
  using (family_id = (select public.my_family_id()));

-- Escrita: só "Vi isto" (insert de um evento), para uma criança da própria família
drop policy if exists mission_mastery_events_insert_family on public.mission_mastery_events;
create policy mission_mastery_events_insert_family on public.mission_mastery_events for insert to authenticated
  with check (
    family_id = (select public.my_family_id())
    and exists (select 1 from public.children c where c.id = child_id and c.family_id = (select public.my_family_id()))
  );

revoke all on public.mission_mastery from anon, authenticated;
revoke all on public.mission_mastery_events from anon, authenticated;
grant select on public.mission_mastery to authenticated;
grant select, insert on public.mission_mastery_events to authenticated;

-- Gatilho: valida o passo e atualiza mission_mastery.
-- AFTER INSERT, para correr depois da RLS (quem não é da família nem chega aqui).
-- SECURITY DEFINER porque a app não escreve em mission_mastery.
create or replace function public.mission_mastery_apply_event()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  atual smallint;
begin
  select m.level into atual from public.mission_mastery m
    where m.child_id = new.child_id and m.mission_id = new.mission_id
    for update;
  if atual is null then
    -- Missão já concluída (dados antigos ou novos): começa no passo 1, sem observação inventada
    atual := case when exists (
      select 1 from public.mission_completions mc
      where mc.child_id = new.child_id and mc.template_mission_id = new.mission_id
    ) then 1 else 0 end;
  end if;
  if new.level <> atual + 1 then
    raise exception 'passo de mestria inválido: só se sobe um passo de cada vez (atual %, pedido %)', atual, new.level
      using errcode = '22023';
  end if;
  insert into public.mission_mastery (family_id, child_id, mission_id, level, updated_at)
    values (new.family_id, new.child_id, new.mission_id, new.level, new.observed_at)
    on conflict (child_id, mission_id) do update set level = excluded.level, updated_at = excluded.updated_at;
  return null;
end $$;

revoke all on function public.mission_mastery_apply_event() from public, anon, authenticated;

drop trigger if exists mission_mastery_events_apply on public.mission_mastery_events;
create trigger mission_mastery_events_apply
  after insert on public.mission_mastery_events
  for each row execute function public.mission_mastery_apply_event();
