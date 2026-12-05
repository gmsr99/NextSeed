-- Reverte a 049 (Fórum). ⚠️ Apaga as conversas, respostas, perfis e avisos do
-- Fórum: só com OK explícito e backup, se o Fórum já tiver sido usado.
begin;
drop function if exists public.forum_unread_count();
drop function if exists public.forum_set_pinned(uuid, boolean);
drop function if exists public.forum_moderate(uuid, text, text);
drop table if exists public.forum_reports;
drop table if exists public.forum_follows;
drop table if exists public.forum_thanks;
alter table if exists public.forum_topics drop constraint if exists forum_topics_solved_post_fkey;
drop table if exists public.forum_posts;
drop table if exists public.forum_topics;
drop function if exists public.forum_reports_after_insert();
drop function if exists public.forum_posts_recount();
drop function if exists public.forum_after_write();
drop function if exists public.forum_posts_before_update();
drop function if exists public.forum_topics_after_update();
drop function if exists public.forum_topics_before_update();
drop function if exists public.forum_daily_limit();
drop function if exists public.forum_has_profile();
drop table if exists public.forum_profiles;
drop function if exists public.forum_team_ids();
drop function if exists public.forum_set_open(boolean);
drop function if exists public.forum_can_use();
drop table if exists public.forum_config;
commit;
