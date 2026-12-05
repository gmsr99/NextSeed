-- 049 — Fórum da comunidade (I-47, 5 dez 2026)
--
-- O Fórum é a única parte da app ENTRE famílias. Por isso aqui a RLS filtra
-- pelo autor (auth.uid()) e não por my_family_id(): exceção consciente à
-- convenção do CLAUDE.md.
--
--   forum_config     interruptor único: aberto = false → só a equipa
--                    (team_admins) lê e escreve. Abrir em janeiro é mudar
--                    este valor com forum_set_open(true), sem publicar código.
--   forum_profiles   como cada adulto aparece (nome, concelho, apresentação)
--                    e quando aceitou as regras. Sem perfil não se publica.
--   forum_topics     conversas (espaço, título, texto, pergunta, resposta que
--                    ajudou, região, fixada, escondida)
--   forum_posts      respostas (lista simples, com citação opcional)
--   forum_thanks     "Obrigada/o" (um por pessoa, no tópico ou numa resposta)
--   forum_follows    conversas que cada adulto segue e quando as leu
--   forum_reports    avisos; "dados de uma criança" esconde logo, tal como
--                    dois avisos de famílias diferentes
--
-- Apagar a conta: o perfil cai com o utilizador (cascade); as respostas da
-- pessoa caem com o perfil; as conversas que abriu ficam sem autor, sem texto
-- e marcadas "saiu", e apagam-se se ninguém mais lá respondeu.
--
-- Sem fotos nem ficheiros. Sem IA. Limite de 20 mensagens por adulto e dia.
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/049_forum.sql

-- ─── 1. Interruptor ──────────────────────────────────────────────────────────
create table if not exists public.forum_config (
  id boolean primary key default true check (id),
  aberto boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.forum_config (id, aberto) values (true, false) on conflict (id) do nothing;
alter table public.forum_config enable row level security;
drop policy if exists forum_config_read on public.forum_config;
create policy forum_config_read on public.forum_config for select to authenticated using (true);
revoke insert, update, delete on public.forum_config from anon, authenticated;

create or replace function public.forum_can_use()
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select (select auth.uid()) is not null
     and (public.is_team_admin() or coalesce((select aberto from public.forum_config where id), false));
$function$;
revoke execute on function public.forum_can_use() from public, anon;
grant execute on function public.forum_can_use() to authenticated;

create or replace function public.forum_set_open(p_aberto boolean)
  returns boolean
  language plpgsql
  security definer
  set search_path = ''
as $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden'; end if;
  update public.forum_config set aberto = coalesce(p_aberto, false), updated_at = now() where id;
  return coalesce(p_aberto, false);
end;
$function$;
revoke execute on function public.forum_set_open(boolean) from public, anon;
grant execute on function public.forum_set_open(boolean) to authenticated;

-- Quem é da equipa (só ids), para o selo "Equipa NexSeed"
create or replace function public.forum_team_ids()
  returns uuid[]
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select case when public.forum_can_use()
    then coalesce((select array_agg(user_id) from public.team_admins), array[]::uuid[])
    else array[]::uuid[] end;
$function$;
revoke execute on function public.forum_team_ids() from public, anon;
grant execute on function public.forum_team_ids() to authenticated;

-- ─── 2. Perfis ───────────────────────────────────────────────────────────────
create table if not exists public.forum_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 40),
  municipality_code text references public.municipalities(code),
  about text check (about is null or char_length(about) <= 200),
  rules_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.forum_profiles enable row level security;
drop policy if exists forum_profiles_read on public.forum_profiles;
create policy forum_profiles_read on public.forum_profiles for select to authenticated
  using ((select public.forum_can_use()));
drop policy if exists forum_profiles_insert_own on public.forum_profiles;
create policy forum_profiles_insert_own on public.forum_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.forum_can_use()));
drop policy if exists forum_profiles_update_own on public.forum_profiles;
create policy forum_profiles_update_own on public.forum_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke delete on public.forum_profiles from anon, authenticated;

create or replace function public.forum_has_profile()
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select exists (
    select 1 from public.forum_profiles
    where user_id = (select auth.uid()) and rules_accepted_at is not null
  );
$function$;
revoke execute on function public.forum_has_profile() from public, anon;
grant execute on function public.forum_has_profile() to authenticated;

-- ─── 3. Conversas e respostas ────────────────────────────────────────────────
create table if not exists public.forum_topics (
  id uuid primary key default gen_random_uuid(),
  space text not null check (space in ('apresentacoes', 'estudo', 'lei-e-escola', 'dia-a-dia', 'perto')),
  title text not null check (char_length(btrim(title)) between 3 and 100),
  body text not null check (char_length(body) <= 3000),
  is_question boolean not null default false,
  solved_post_id uuid,
  region text check (region is null or region in ('norte', 'centro', 'lisboa', 'alentejo', 'algarve', 'acores', 'madeira')),
  municipality_code text references public.municipalities(code),
  pinned boolean not null default false,
  hidden boolean not null default false,
  hidden_reason text,
  author_id uuid default auth.uid() references public.forum_profiles(user_id) on delete set null,
  author_left boolean not null default false,
  reply_count integer not null default 0,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  last_activity_at timestamptz not null default now()
);
create index if not exists forum_topics_activity_idx on public.forum_topics (last_activity_at desc);
create index if not exists forum_topics_space_idx on public.forum_topics (space, last_activity_at desc);
create index if not exists forum_topics_author_idx on public.forum_topics (author_id, created_at);

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.forum_topics(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 3000),
  quoted_post_id uuid references public.forum_posts(id) on delete set null,
  author_id uuid not null default auth.uid() references public.forum_profiles(user_id) on delete cascade,
  hidden boolean not null default false,
  hidden_reason text,
  created_at timestamptz not null default now(),
  edited_at timestamptz
);
create index if not exists forum_posts_topic_idx on public.forum_posts (topic_id, created_at);
create index if not exists forum_posts_author_idx on public.forum_posts (author_id, created_at);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'forum_topics_solved_post_fkey') then
    alter table public.forum_topics add constraint forum_topics_solved_post_fkey
      foreign key (solved_post_id) references public.forum_posts(id) on delete set null;
  end if;
end $$;

alter table public.forum_topics enable row level security;
alter table public.forum_posts enable row level security;

drop policy if exists forum_topics_read on public.forum_topics;
create policy forum_topics_read on public.forum_topics for select to authenticated
  using ((select public.forum_can_use())
         and (not hidden or author_id = (select auth.uid()) or (select public.is_team_admin())));
drop policy if exists forum_topics_insert_own on public.forum_topics;
create policy forum_topics_insert_own on public.forum_topics for insert to authenticated
  with check ((select public.forum_can_use()) and (select public.forum_has_profile())
              and author_id = (select auth.uid()) and not hidden and not pinned
              and solved_post_id is null and not author_left);
drop policy if exists forum_topics_update_own on public.forum_topics;
create policy forum_topics_update_own on public.forum_topics for update to authenticated
  using (author_id = (select auth.uid()) and (select public.forum_can_use()))
  with check (author_id = (select auth.uid()));
drop policy if exists forum_topics_delete_own on public.forum_topics;
create policy forum_topics_delete_own on public.forum_topics for delete to authenticated
  using (author_id = (select auth.uid()));
-- O autor só muda o conteúdo; fixar, esconder e contadores são da equipa ou dos gatilhos
revoke update on public.forum_topics from anon, authenticated;
grant update (title, body, is_question, solved_post_id, region, municipality_code) on public.forum_topics to authenticated;

drop policy if exists forum_posts_read on public.forum_posts;
create policy forum_posts_read on public.forum_posts for select to authenticated
  using ((select public.forum_can_use())
         and (not hidden or author_id = (select auth.uid()) or (select public.is_team_admin())));
drop policy if exists forum_posts_insert_own on public.forum_posts;
create policy forum_posts_insert_own on public.forum_posts for insert to authenticated
  with check ((select public.forum_can_use()) and (select public.forum_has_profile())
              and author_id = (select auth.uid()) and not hidden);
drop policy if exists forum_posts_update_own on public.forum_posts;
create policy forum_posts_update_own on public.forum_posts for update to authenticated
  using (author_id = (select auth.uid()) and (select public.forum_can_use()))
  with check (author_id = (select auth.uid()));
drop policy if exists forum_posts_delete_own on public.forum_posts;
create policy forum_posts_delete_own on public.forum_posts for delete to authenticated
  using (author_id = (select auth.uid()));
revoke update on public.forum_posts from anon, authenticated;
grant update (body) on public.forum_posts to authenticated;

-- ─── 4. Obrigada/o, seguir, avisos ───────────────────────────────────────────
create table if not exists public.forum_thanks (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.forum_topics(id) on delete cascade,
  post_id uuid references public.forum_posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create unique index if not exists forum_thanks_once_idx
  on public.forum_thanks (topic_id, coalesce(post_id, '00000000-0000-0000-0000-000000000000'::uuid), user_id);
alter table public.forum_thanks enable row level security;
drop policy if exists forum_thanks_read on public.forum_thanks;
create policy forum_thanks_read on public.forum_thanks for select to authenticated
  using ((select public.forum_can_use()));
drop policy if exists forum_thanks_insert_own on public.forum_thanks;
create policy forum_thanks_insert_own on public.forum_thanks for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.forum_can_use()));
drop policy if exists forum_thanks_delete_own on public.forum_thanks;
create policy forum_thanks_delete_own on public.forum_thanks for delete to authenticated
  using (user_id = (select auth.uid()));
revoke update on public.forum_thanks from anon, authenticated;

create table if not exists public.forum_follows (
  topic_id uuid not null references public.forum_topics(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  muted boolean not null default false,
  primary key (topic_id, user_id)
);
create index if not exists forum_follows_user_idx on public.forum_follows (user_id);
alter table public.forum_follows enable row level security;
drop policy if exists forum_follows_own on public.forum_follows;
create policy forum_follows_own on public.forum_follows for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and (select public.forum_can_use()));

create table if not exists public.forum_reports (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.forum_topics(id) on delete cascade,
  post_id uuid references public.forum_posts(id) on delete cascade,
  reason text not null check (reason in ('crianca', 'respeito', 'publicidade', 'outro', 'revisao')),
  note text check (note is null or char_length(note) <= 300),
  reporter_id uuid default auth.uid() references auth.users(id) on delete set null,
  status text not null default 'pendente' check (status in ('pendente', 'mantido', 'escondido')),
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz,
  decision_note text check (decision_note is null or char_length(decision_note) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists forum_reports_pending_idx on public.forum_reports (status, created_at);
alter table public.forum_reports enable row level security;
drop policy if exists forum_reports_insert on public.forum_reports;
create policy forum_reports_insert on public.forum_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and (select public.forum_can_use())
              and status = 'pendente' and reason <> 'revisao');
drop policy if exists forum_reports_read_team on public.forum_reports;
create policy forum_reports_read_team on public.forum_reports for select to authenticated
  using ((select public.is_team_admin()));
revoke update, delete on public.forum_reports from anon, authenticated;

-- ─── 5. Gatilhos ─────────────────────────────────────────────────────────────
-- Limite diário (20 mensagens por adulto, conversas + respostas); a equipa não conta
create or replace function public.forum_daily_limit()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_day_start timestamptz := date_trunc('day', now() at time zone 'Europe/Lisbon') at time zone 'Europe/Lisbon';
  v_count integer;
begin
  if public.is_team_admin() then return new; end if;
  select (select count(*) from public.forum_topics where author_id = new.author_id and created_at >= v_day_start)
       + (select count(*) from public.forum_posts where author_id = new.author_id and created_at >= v_day_start)
    into v_count;
  if v_count >= 20 then
    raise exception 'limite_diario' using hint = 'Chegaste ao limite de mensagens de hoje no Fórum. Amanhã há mais.';
  end if;
  return new;
end;
$function$;
drop trigger if exists forum_topics_daily_limit on public.forum_topics;
create trigger forum_topics_daily_limit before insert on public.forum_topics
  for each row execute function public.forum_daily_limit();
drop trigger if exists forum_posts_daily_limit on public.forum_posts;
create trigger forum_posts_daily_limit before insert on public.forum_posts
  for each row execute function public.forum_daily_limit();

-- Edição: marca "editado"; a resposta que ajudou tem de ser desta conversa;
-- uma mensagem escondida que o autor edita volta à fila da equipa
create or replace function public.forum_topics_before_update()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
begin
  -- Conta apagada: a conversa fica sem texto e marcada como "saiu"
  if old.author_id is not null and new.author_id is null then
    new.body := '';
    new.author_left := true;
    new.is_question := false;
    return new;
  end if;
  if new.solved_post_id is not null and new.solved_post_id is distinct from old.solved_post_id
     and not exists (select 1 from public.forum_posts where id = new.solved_post_id and topic_id = new.id) then
    raise exception 'a resposta não é desta conversa';
  end if;
  if new.title is distinct from old.title or new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end;
$function$;
drop trigger if exists forum_topics_before_update on public.forum_topics;
create trigger forum_topics_before_update before update on public.forum_topics
  for each row execute function public.forum_topics_before_update();

create or replace function public.forum_topics_after_update()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
begin
  -- Conta apagada e ninguém mais respondeu: a conversa sai
  if old.author_id is not null and new.author_id is null then
    if not exists (select 1 from public.forum_posts p
                   where p.topic_id = new.id and p.author_id <> old.author_id) then
      delete from public.forum_topics where id = new.id;
    end if;
    return null;
  end if;
  if new.hidden and new.body is distinct from old.body
     and not exists (select 1 from public.forum_reports r
                     where r.topic_id = new.id and r.post_id is null and r.status = 'pendente') then
    insert into public.forum_reports (topic_id, post_id, reason, note, reporter_id)
    values (new.id, null, 'revisao', 'O autor editou a mensagem escondida e pede para voltar.', new.author_id);
  end if;
  return null;
end;
$function$;
drop trigger if exists forum_topics_after_update on public.forum_topics;
create trigger forum_topics_after_update after update on public.forum_topics
  for each row execute function public.forum_topics_after_update();

create or replace function public.forum_posts_before_update()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
begin
  if new.body is distinct from old.body then
    new.edited_at := now();
    if new.hidden and not exists (select 1 from public.forum_reports r
                                  where r.post_id = new.id and r.status = 'pendente') then
      insert into public.forum_reports (topic_id, post_id, reason, note, reporter_id)
      values (new.topic_id, new.id, 'revisao', 'O autor editou a mensagem escondida e pede para voltar.', new.author_id);
    end if;
  end if;
  return new;
end;
$function$;
drop trigger if exists forum_posts_before_update on public.forum_posts;
create trigger forum_posts_before_update before update on public.forum_posts
  for each row execute function public.forum_posts_before_update();

-- Quem escreve segue a conversa e fica com ela lida
create or replace function public.forum_after_write()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_topic uuid;
begin
  if tg_table_name = 'forum_topics' then v_topic := new.id; else v_topic := new.topic_id; end if;
  if new.author_id is not null then
    insert into public.forum_follows (topic_id, user_id, last_read_at)
    values (v_topic, new.author_id, now())
    on conflict (topic_id, user_id) do update set last_read_at = now();
  end if;
  if tg_table_name = 'forum_posts' then
    update public.forum_topics
       set reply_count = (select count(*) from public.forum_posts where topic_id = v_topic and not hidden),
           last_activity_at = now()
     where id = v_topic;
  end if;
  return null;
end;
$function$;
drop trigger if exists forum_topics_after_insert on public.forum_topics;
create trigger forum_topics_after_insert after insert on public.forum_topics
  for each row execute function public.forum_after_write();
drop trigger if exists forum_posts_after_insert on public.forum_posts;
create trigger forum_posts_after_insert after insert on public.forum_posts
  for each row execute function public.forum_after_write();

-- Contador de respostas quando uma resposta é apagada ou escondida
create or replace function public.forum_posts_recount()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_topic uuid := coalesce(new.topic_id, old.topic_id);
begin
  update public.forum_topics
     set reply_count = (select count(*) from public.forum_posts where topic_id = v_topic and not hidden)
   where id = v_topic;
  return null;
end;
$function$;
drop trigger if exists forum_posts_recount on public.forum_posts;
create trigger forum_posts_recount after delete or update of hidden on public.forum_posts
  for each row execute function public.forum_posts_recount();

-- Avisos: "dados de uma criança" esconde logo; dois avisos de famílias diferentes também
create or replace function public.forum_reports_after_insert()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  v_families integer;
begin
  if new.reason = 'revisao' then return null; end if;
  select count(distinct coalesce(
           (select f.id from public.families f where f.user_id = r.reporter_id limit 1),
           (select m.family_id from public.family_members m where m.user_id = r.reporter_id limit 1)))
    into v_families
    from public.forum_reports r
   where r.topic_id = new.topic_id
     and r.post_id is not distinct from new.post_id
     and r.status = 'pendente' and r.reason <> 'revisao';
  if new.reason = 'crianca' or v_families >= 2 then
    if new.post_id is null then
      update public.forum_topics set hidden = true, hidden_reason = 'Em revisão pela equipa.' where id = new.topic_id;
    else
      update public.forum_posts set hidden = true, hidden_reason = 'Em revisão pela equipa.' where id = new.post_id;
    end if;
  end if;
  return null;
end;
$function$;
drop trigger if exists forum_reports_after_insert on public.forum_reports;
create trigger forum_reports_after_insert after insert on public.forum_reports
  for each row execute function public.forum_reports_after_insert();

-- As funções dos gatilhos não se chamam diretamente
revoke execute on function public.forum_daily_limit() from public, anon, authenticated;
revoke execute on function public.forum_topics_before_update() from public, anon, authenticated;
revoke execute on function public.forum_topics_after_update() from public, anon, authenticated;
revoke execute on function public.forum_posts_before_update() from public, anon, authenticated;
revoke execute on function public.forum_after_write() from public, anon, authenticated;
revoke execute on function public.forum_posts_recount() from public, anon, authenticated;
revoke execute on function public.forum_reports_after_insert() from public, anon, authenticated;

-- ─── 6. Funções da equipa ────────────────────────────────────────────────────
-- Decidir um aviso: 'manter' (volta a aparecer) ou 'esconder' (com motivo).
-- Fecha todos os avisos pendentes da mesma mensagem.
create or replace function public.forum_moderate(p_report_id uuid, p_action text, p_note text default null)
  returns void
  language plpgsql
  security definer
  set search_path = ''
as $function$
declare
  r public.forum_reports;
begin
  if not public.is_team_admin() then raise exception 'forbidden'; end if;
  if p_action not in ('manter', 'esconder') then raise exception 'ação inválida'; end if;
  select * into r from public.forum_reports where id = p_report_id;
  if not found then raise exception 'aviso não encontrado'; end if;
  update public.forum_reports
     set status = case when p_action = 'manter' then 'mantido' else 'escondido' end,
         decided_by = auth.uid(), decided_at = now(), decision_note = left(p_note, 300)
   where topic_id = r.topic_id and post_id is not distinct from r.post_id and status = 'pendente';
  if r.post_id is null then
    update public.forum_topics
       set hidden = (p_action = 'esconder'),
           hidden_reason = case when p_action = 'esconder' then coalesce(nullif(btrim(p_note), ''), 'Não segue as regras do Fórum.') end
     where id = r.topic_id;
  else
    update public.forum_posts
       set hidden = (p_action = 'esconder'),
           hidden_reason = case when p_action = 'esconder' then coalesce(nullif(btrim(p_note), ''), 'Não segue as regras do Fórum.') end
     where id = r.post_id;
  end if;
end;
$function$;
revoke execute on function public.forum_moderate(uuid, text, text) from public, anon;
grant execute on function public.forum_moderate(uuid, text, text) to authenticated;

create or replace function public.forum_set_pinned(p_topic_id uuid, p_pinned boolean)
  returns void
  language plpgsql
  security definer
  set search_path = ''
as $function$
begin
  if not public.is_team_admin() then raise exception 'forbidden'; end if;
  update public.forum_topics set pinned = coalesce(p_pinned, false) where id = p_topic_id;
end;
$function$;
revoke execute on function public.forum_set_pinned(uuid, boolean) from public, anon;
grant execute on function public.forum_set_pinned(uuid, boolean) to authenticated;

-- ─── 7. Novidades: conversas seguidas com respostas de outros por ler ───────
create or replace function public.forum_unread_count()
  returns integer
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select case when not public.forum_can_use() then 0 else (
    select count(*)::integer
      from public.forum_follows f
     where f.user_id = (select auth.uid()) and not f.muted
       and exists (select 1 from public.forum_posts p
                    where p.topic_id = f.topic_id and p.created_at > f.last_read_at
                      and p.author_id <> (select auth.uid()) and not p.hidden)
  ) end;
$function$;
revoke execute on function public.forum_unread_count() from public, anon;
grant execute on function public.forum_unread_count() to authenticated;
