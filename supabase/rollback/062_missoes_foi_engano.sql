-- Reverter a 062 (I-67): tira a função "Foi engano". Não apaga dados: os
-- registos já apagados pela família não voltam (não ficou cópia, por desenho).
begin;
drop function if exists public.mission_mastery_undo_last(uuid);
commit;
