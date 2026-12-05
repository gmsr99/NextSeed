-- Reverte 048: apaga a tabela das leituras lidas do "Para ti".
-- ⚠️ Apaga os vistos que os adultos marcaram (não há dados de crianças).
-- Só com OK explícito do Elton para esta operação.
begin;
drop table if exists public.para_ti_leituras_lidas;
commit;
