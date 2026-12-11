-- T-32: apagar a conta apaga tudo. Cada coluna que liga uma linha a uma
-- família, criança, plano ou pessoa tem chave estrangeira com "on delete
-- cascade" (ou "set null", quando a linha não identifica ninguém sem ela).
-- Uma tabela nova que fique de fora faz este teste falhar.
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

create temp table ligacoes as
select c.table_name::text t, c.column_name::text col,
  (select string_agg(k.confdeltype::text, '') from pg_constraint k join pg_attribute a on a.attrelid = k.conrelid and a.attnum = any(k.conkey)
    where k.contype = 'f' and k.conrelid = ('public.' || c.table_name)::regclass and a.attname = c.column_name) regras
from information_schema.columns c join pg_tables p on p.tablename = c.table_name and p.schemaname = 'public'
where c.table_schema = 'public'
  and c.column_name in ('family_id','child_id','user_id','author_id','plan_id','submitted_by','reporter_id','invited_by','submission_id');

select pg_temp.check(not exists (select 1 from ligacoes where regras is null or regras !~ '^[cn]+$'),
  'colunas sem "on delete cascade/set null": ' || coalesce((select string_agg(t || '.' || col, ', ') from ligacoes
    where regras is null or regras !~ '^[cn]+$'), ''));
-- Cada tabela com estas colunas tem pelo menos uma ligação em cascata (a linha
-- desaparece com a família ou com a pessoa). Exceções conscientes, que ficam
-- anónimas (a ligação à pessoa passa a null):
--   analytics_events  eventos sem emails nem textos livres;
--   forum_topics      a conversa fica, sem autor (049; as respostas da pessoa caem);
--   forum_reports     a denúncia fica para a moderação, sem quem denunciou;
--   community_events  o evento público fica, sem quem o propôs.
select pg_temp.check(not exists (select t from ligacoes where t not in ('analytics_events','forum_topics','forum_reports','community_events') group by t having bool_and(regras !~ 'c')),
  'tabelas sem nenhuma ligação em cascata: ' || coalesce((select string_agg(t, ', ') from (select t from ligacoes
    where t not in ('analytics_events','forum_topics','forum_reports','community_events') group by t having bool_and(regras !~ 'c')) x), ''));
