-- 048 — "Para ti": leituras lidas por adulto (CUI-01, 5 dez 2026)
--
-- O separador "Para ti" tem conteúdo fixo, igual para todos (no código, em
-- src/content/paraTi.ts). A única coisa que se guarda é que leituras cada
-- adulto marcou como lidas, para o "N de M lidas" aparecer em todos os
-- dispositivos. São dados do adulto, não da criança.
--
-- Uma linha por adulto e leitura. Cada adulto lê e escreve só as suas linhas
-- (as leituras são pessoais, não da família); family_id fica para o
-- isolamento por família e para apagar em cascata com a família.
--
-- Só acrescenta. Idempotente.
-- Reverter: supabase/rollback/048_para_ti_leituras_lidas.sql

create table if not exists public.para_ti_leituras_lidas (
  user_id uuid not null references auth.users(id) on delete cascade,
  family_id uuid not null references public.families(id) on delete cascade,
  leitura_id text not null check (leitura_id ~ '^[a-z0-9-]{1,80}$'),
  lida_em timestamptz not null default now(),
  primary key (user_id, leitura_id)
);
create index if not exists para_ti_leituras_lidas_family_id_idx on public.para_ti_leituras_lidas (family_id);
alter table public.para_ti_leituras_lidas enable row level security;

drop policy if exists para_ti_lidas_select_own on public.para_ti_leituras_lidas;
create policy para_ti_lidas_select_own on public.para_ti_leituras_lidas for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists para_ti_lidas_insert_own on public.para_ti_leituras_lidas;
create policy para_ti_lidas_insert_own on public.para_ti_leituras_lidas for insert to authenticated
  with check (user_id = (select auth.uid()) and family_id = (select public.my_family_id()));
drop policy if exists para_ti_lidas_delete_own on public.para_ti_leituras_lidas;
create policy para_ti_lidas_delete_own on public.para_ti_leituras_lidas for delete to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.para_ti_leituras_lidas from anon;
grant select, insert, delete on public.para_ti_leituras_lidas to authenticated;
