-- 054 — Fórum, fase B: encontrar (I-47 fase B, 9 dez 2026)
--
--   Pesquisa em português, sem os acentos a atrapalhar ("ferias" encontra
--   "férias"): configuração de texto public.pt_unaccent (portuguese + unaccent),
--   colunas search_tsv geradas em forum_topics e forum_posts, índices GIN.
--   forum_search(q, limit, offset)   conversas cujo título, texto ou respostas
--                                    batem com a pesquisa, com paginação
--   forum_similar(title)             até 3 conversas parecidas ("Já se falou
--                                    disto?"), com pg_trgm e a pesquisa
--   forum_unread_count_for(uid)      novidades de um adulto, para o email de
--                                    domingo (só service role)
--
-- As duas pesquisas são SECURITY INVOKER: a RLS do Fórum aplica-se (fechado →
-- só a equipa; mensagens escondidas → só o autor e a equipa).
-- Não apaga nem altera dados (as colunas novas são calculadas). Idempotente.
-- Reverter: supabase/rollback/054_forum_pesquisa.sql

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- unaccent não é IMMUTABLE; este invólucro fixa o dicionário (padrão comum)
create or replace function public.forum_unaccent(t text)
  returns text
  language sql
  immutable
  parallel safe
  set search_path = ''
as $function$
  select extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, ''));
$function$;

do $$
begin
  if not exists (select 1 from pg_ts_config where cfgname = 'pt_unaccent' and cfgnamespace = 'public'::regnamespace) then
    create text search configuration public.pt_unaccent (copy = pg_catalog.portuguese);
    alter text search configuration public.pt_unaccent
      alter mapping for hword, hword_part, word with extensions.unaccent, portuguese_stem;
  end if;
end $$;

-- ─── Colunas de pesquisa e índices ───────────────────────────────────────────
alter table public.forum_topics add column if not exists search_tsv tsvector
  generated always as (
    setweight(to_tsvector('public.pt_unaccent'::regconfig, coalesce(title, '')), 'A')
    || setweight(to_tsvector('public.pt_unaccent'::regconfig, coalesce(body, '')), 'B')
  ) stored;
alter table public.forum_posts add column if not exists search_tsv tsvector
  generated always as (to_tsvector('public.pt_unaccent'::regconfig, coalesce(body, ''))) stored;
create index if not exists forum_topics_search_idx on public.forum_topics using gin (search_tsv);
create index if not exists forum_posts_search_idx on public.forum_posts using gin (search_tsv);
create index if not exists forum_topics_title_trgm_idx on public.forum_topics
  using gin ((public.forum_unaccent(lower(title))) extensions.gin_trgm_ops);
-- o autor não pode escrever na coluna calculada (nem ninguém: é gerada)

-- ─── Pesquisa ────────────────────────────────────────────────────────────────
create or replace function public.forum_search(p_query text, p_limit integer default 20, p_offset integer default 0)
  returns table (topic_id uuid, space text, title text, snippet text, matched_in text, rank real, last_activity_at timestamptz, total bigint)
  language plpgsql
  stable
  security invoker
  set search_path = ''
as $function$
declare
  q tsquery;
begin
  if p_query is null or char_length(btrim(p_query)) < 2 or char_length(p_query) > 200 then return; end if;
  q := websearch_to_tsquery('public.pt_unaccent'::regconfig, p_query);
  if q is null or q::text = '' then return; end if;
  return query
  with hits as (
    select t.id, t.space, t.title, t.body as texto, 'conversa'::text as onde, ts_rank(t.search_tsv, q)::real as r, t.last_activity_at
      from public.forum_topics t
     where t.search_tsv @@ q
    union all
    select t.id, t.space, t.title, p.body, 'resposta', (ts_rank(p.search_tsv, q) * 0.8)::real, t.last_activity_at
      from public.forum_posts p join public.forum_topics t on t.id = p.topic_id
     where p.search_tsv @@ q
  ), best as (
    select distinct on (h.id) h.* from hits h order by h.id, h.r desc
  )
  select b.id, b.space, b.title,
         ts_headline('public.pt_unaccent'::regconfig, left(b.texto, 3000), q,
                     'MaxWords=24, MinWords=8, MaxFragments=1, StartSel=«, StopSel=»'),
         b.onde, b.r, b.last_activity_at, count(*) over ()
    from best b
   order by b.r desc, b.last_activity_at desc
   limit least(greatest(coalesce(p_limit, 20), 1), 50) offset greatest(coalesce(p_offset, 0), 0);
end;
$function$;
revoke execute on function public.forum_search(text, integer, integer) from public, anon;
grant execute on function public.forum_search(text, integer, integer) to authenticated;

-- ─── "Já se falou disto?" ────────────────────────────────────────────────────
create or replace function public.forum_similar(p_title text)
  returns table (topic_id uuid, space text, title text, reply_count integer, score real)
  language sql
  stable
  security invoker
  set search_path = ''
as $function$
  with q as (
    select public.forum_unaccent(lower(btrim(p_title))) as t,
           websearch_to_tsquery('public.pt_unaccent'::regconfig, replace(btrim(p_title), ' ', ' or ')) as ts
  )
  select f.id, f.space, f.title, f.reply_count,
         greatest(extensions.word_similarity(q.t, public.forum_unaccent(lower(f.title))),
                  ts_rank(f.search_tsv, q.ts))::real as score
    from public.forum_topics f, q
   where char_length(coalesce(p_title, '')) between 8 and 100
     and not f.hidden
     and (extensions.word_similarity(q.t, public.forum_unaccent(lower(f.title))) >= 0.35 or f.search_tsv @@ q.ts)
   order by score desc, f.last_activity_at desc
   limit 3;
$function$;
revoke execute on function public.forum_similar(text) from public, anon;
grant execute on function public.forum_similar(text) to authenticated;

-- ─── Novidades para o email de domingo (só service role) ─────────────────────
create or replace function public.forum_unread_count_for(p_user uuid)
  returns integer
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select case
    when not (coalesce((select aberto from public.forum_config where id), false)
              or exists (select 1 from public.team_admins a where a.user_id = p_user)) then 0
    else (
      select count(*)::integer from public.forum_follows f
       where f.user_id = p_user and not f.muted
         and exists (select 1 from public.forum_posts p
                      where p.topic_id = f.topic_id and p.created_at > f.last_read_at
                        and p.author_id <> p_user and not p.hidden)
    ) end;
$function$;
revoke execute on function public.forum_unread_count_for(uuid) from public, anon, authenticated;
grant execute on function public.forum_unread_count_for(uuid) to service_role;
revoke execute on function public.forum_unaccent(text) from public, anon;
grant execute on function public.forum_unaccent(text) to authenticated, service_role;
