-- Reverte a 047. Os dados da Financinhas (fin_*) não são tocados; perdem-se só
-- as escolhas de espaços e o interruptor da família.
begin;
drop function if exists public.set_financinhas_enabled(boolean);
drop table if exists public.user_spaces;
alter table public.families drop column if exists financinhas_enabled;
commit;
