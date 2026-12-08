-- Reverte a 051 (programa de arranque). ⚠️ Apaga as inscrições e as
-- respostas do programa: só com OK explícito e backup, se já houver famílias
-- no programa.
begin;
drop table if exists public.program_feedback;
drop table if exists public.program_enrollments;
drop function if exists public.program_answers_valid(integer, jsonb);
drop function if exists public.program_family_code(uuid);
drop function if exists public.program_round_opens_at(timestamptz, integer);
commit;
