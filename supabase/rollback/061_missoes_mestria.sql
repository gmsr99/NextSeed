-- Reversão da 061 (I-29, versão completa): tira as duas tabelas dos passos de mestria.
-- Atenção: apaga o que os adultos registaram com "Vi isto" (passos, datas e notas).
-- Só com OK explícito do Elton e backup recente, como qualquer drop.
-- A app continua a funcionar sem as tabelas (volta ao caminho da ponte, de 29 nov).
begin;
drop trigger if exists mission_mastery_events_apply on public.mission_mastery_events;
drop function if exists public.mission_mastery_apply_event();
drop table if exists public.mission_mastery_events;
drop table if exists public.mission_mastery;
commit;
