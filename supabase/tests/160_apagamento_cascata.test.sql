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

-- R-19 fase b (063): os documentos para a escola caem com a criança e com a família
do $$
declare fam uuid; c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid();
begin
  if to_regclass('public.school_documents') is null then return; end if;
  insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000a0160', 'a160@exemplo.invalid');
  select id into fam from public.families where user_id = '00000000-0000-4000-8000-0000000a0160';
  insert into public.children (id, family_id, name, birth_date, school_year) values
    (c1, fam, 'C1', '2019-01-01', '2º ano'), (c2, fam, 'C2', '2021-01-01', 'Pré-escolar 5/6 anos');
  insert into public.school_documents (family_id, child_id, kind, period, data) values
    (fam, c1, 'ficha', '', '{"agrupamento":"AE Teste"}'), (fam, c1, 'relatorio', '2026-09-01:2026-12-19', '{}'),
    (fam, c2, 'projeto', '2026/2027', '{}');
  delete from public.children where id = c1;
  perform pg_temp.check((select count(*) from public.school_documents where child_id = c1) = 0, 'school_documents: ficam documentos de uma criança apagada');
  perform pg_temp.check((select count(*) from public.school_documents where family_id = fam) = 1, 'school_documents: apagar a C1 levou os documentos da C2');
  delete from public.families where id = fam;
  perform pg_temp.check((select count(*) from public.school_documents where family_id = fam) = 0, 'school_documents: ficam documentos de uma família apagada');
end $$;
