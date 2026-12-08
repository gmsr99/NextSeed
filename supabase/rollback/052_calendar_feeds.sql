-- Reverte a 052 (agenda na Google Calendar). Os endereços já subscritos
-- deixam de funcionar (a função calendar-feed passa a dar 404).
begin;
drop function if exists public.calendar_feed_hit(text);
drop table if exists public.calendar_feeds;
drop function if exists public.calendar_feeds_before_update();
alter table if exists public.app_config drop column if exists calendar_sync_open;
commit;
