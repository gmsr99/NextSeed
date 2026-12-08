-- Reverte a 053 (feedback da Financinhas). ⚠️ Apaga as respostas aos
-- inquéritos da Financinhas e os contadores: só com OK explícito e backup.
begin;
drop function if exists public.fin_usage_metrics();
drop function if exists public.my_last_survey_at();
drop function if exists public.fin_note_discard(uuid);
drop table if exists public.fin_lesson_discards;
drop table if exists public.fin_feedback_state;
drop table if exists public.fin_feedback_responses;
drop function if exists public.fin_feedback_answers_valid(text, jsonb);
commit;
