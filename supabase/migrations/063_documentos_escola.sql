-- 063 · R-19 fase b · Documentos para a escola guardados na conta (sem IA)
-- Spec: docs/specs/R-19_faseb.md
--
-- Aditiva e idempotente: uma tabela nova, sem mexer nas que existem.
--
-- school_documents   uma linha por documento e criança:
--   kind    ficha | relatorio | projeto
--   period  '' na ficha; 'AAAA-MM-DD:AAAA-MM-DD' no relatório; o ano letivo
--           ('2026/2027') no projeto. Opcional: por omissão ''.
--   data    o documento tal como a página o edita (texto da família). Das
--           fotos guarda só os caminhos no bucket privado, nunca imagens nem
--           endereços assinados (a app limpa antes de gravar). Nunca vai ao Gemini.
--   updated_at, updated_by  preenchidos pelo gatilho (quem e quando gravou).
--
-- RLS: só a própria família (my_family_id()) lê, cria, altera e apaga, e só
-- para crianças da família. A equipa não lê. Sai com a família e com a criança
-- (on delete cascade); updated_by passa a null se o adulto sair da conta.
-- Entra no export (supabase/functions/_shared/exportTables.ts).
-- Reverter: supabase/rollback/063_documentos_escola.sql (apaga os documentos).

create table if not exists public.school_documents (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  kind text not null check (kind in ('ficha', 'relatorio', 'projeto')),
  period text not null default '' check (char_length(period) <= 40),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 524288),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid() references auth.users(id) on delete set null,
  unique (child_id, kind, period)
);
create index if not exists school_documents_family_id_idx on public.school_documents (family_id);

comment on table public.school_documents is
  'R-19 fase b: ficha da família e rascunhos dos documentos para a escola (relatório do período, projeto educativo), por criança. Texto da família sobre a criança e identificação escolar (doc 04). Só a família lê; a equipa não. Nunca vai ao Gemini. Das fotos guarda só os caminhos.';

alter table public.school_documents enable row level security;

drop policy if exists school_documents_select_family on public.school_documents;
create policy school_documents_select_family on public.school_documents for select to authenticated
  using (family_id = (select public.my_family_id()));

drop policy if exists school_documents_insert_family on public.school_documents;
create policy school_documents_insert_family on public.school_documents for insert to authenticated
  with check (
    family_id = (select public.my_family_id())
    and exists (select 1 from public.children c where c.id = child_id and c.family_id = (select public.my_family_id()))
  );

drop policy if exists school_documents_update_family on public.school_documents;
create policy school_documents_update_family on public.school_documents for update to authenticated
  using (family_id = (select public.my_family_id()))
  with check (
    family_id = (select public.my_family_id())
    and exists (select 1 from public.children c where c.id = child_id and c.family_id = (select public.my_family_id()))
  );

drop policy if exists school_documents_delete_family on public.school_documents;
create policy school_documents_delete_family on public.school_documents for delete to authenticated
  using (family_id = (select public.my_family_id()));

revoke all on public.school_documents from anon, authenticated;
grant select, insert, update, delete on public.school_documents to authenticated;

-- Quem e quando: a base de dados preenche, a app não escolhe.
create or replace function public.school_documents_touch()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

revoke all on function public.school_documents_touch() from public, anon, authenticated;

drop trigger if exists school_documents_touch on public.school_documents;
create trigger school_documents_touch
  before insert or update on public.school_documents
  for each row execute function public.school_documents_touch();
