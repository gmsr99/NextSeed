-- Reversão da 063 (R-19 fase b): tira a tabela school_documents.
-- Atenção: apaga a ficha e os rascunhos que as famílias guardaram na conta.
-- Só com OK explícito do Elton e backup recente, como qualquer drop.
-- A app volta sozinha ao modo "só neste aparelho" (a tabela deixa de existir).
begin;
drop table if exists public.school_documents;
drop function if exists public.school_documents_touch();
commit;
