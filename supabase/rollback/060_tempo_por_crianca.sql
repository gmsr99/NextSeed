-- Reversão da 060 (P-04): tira as duas colunas.
-- Atenção: apaga as escolhas já gravadas (tempo por criança e verão).
-- Só com OK explícito do Elton e backup recente, como qualquer drop.
begin;
alter table public.children drop constraint if exists children_daily_minutes_check;
alter table public.children drop column if exists daily_minutes;
alter table public.family_week_routines drop column if exists summer;
commit;
