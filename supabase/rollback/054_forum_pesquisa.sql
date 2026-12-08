-- Reverte a 054 (pesquisa do Fórum). Não apaga mensagens: só as colunas
-- calculadas, os índices e as funções. As extensões ficam (inofensivas).
begin;
drop function if exists public.forum_unread_count_for(uuid);
drop function if exists public.forum_similar(text);
drop function if exists public.forum_search(text, integer, integer);
drop index if exists public.forum_topics_title_trgm_idx;
drop index if exists public.forum_posts_search_idx;
drop index if exists public.forum_topics_search_idx;
alter table if exists public.forum_posts drop column if exists search_tsv;
alter table if exists public.forum_topics drop column if exists search_tsv;
drop text search configuration if exists public.pt_unaccent;
drop function if exists public.forum_unaccent(text);
commit;
