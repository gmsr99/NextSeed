-- Reverte a 045. Só apaga a contagem de envios (sem dados das famílias).
begin;
drop function if exists public.usage_take(text, integer);
drop table if exists public.family_usage;
commit;
