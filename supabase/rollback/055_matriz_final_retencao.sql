-- Reverte a 055. Volta a lista grátis provisória (configuração) e tira a
-- função e a flag da retenção em ensaio. Não toca em dados de famílias.
begin;
drop function if exists public.retention_candidates(integer);
alter table if exists public.app_config drop column if exists retention_enabled;
update public.app_config
   set free_features = array['forum', 'agenda_comunidade', 'agenda_familia', 'para_ti', 'diario', 'exportar_dados', 'plano_experiencia'], updated_at = now()
 where id;
commit;
