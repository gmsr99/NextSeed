-- T-32: matriz de RLS para TODAS as tabelas do esquema public.
--
-- Papéis: anon, outra família (B), membro convidado da família A, responsável
-- da família A e team_admin (sem família A). Operações: select, insert, update
-- e delete. Cada tabela tem uma linha da família A semeada pelo superutilizador
-- (com as chaves estrangeiras desligadas só durante a sementeira).
--
-- Uma tabela nova que não esteja no catálogo abaixo faz este teste falhar: quem
-- a cria tem de a classificar (e pensar na RLS dela).
--
-- Classes:
--   publica   leitura por desenho para todos (currículo, metodologias, configs)
--   familia   dados de uma família (family_id, child_id ou plan_id)
--   pessoal   dados de uma pessoa (user_id), dentro da família
--   forum     entre famílias por desenho (CLAUDE.md, migração 049)
--   agenda    eventos da comunidade: publicados visíveis a todos
--   equipa    só a equipa lê (ou gere)

create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;

create temp table catalogo (t text primary key, classe text not null, equipa_le boolean not null default false, membro_ve boolean not null default true);
insert into catalogo (t, classe, equipa_le, membro_ve) values
  -- públicas por desenho
  ('app_config','publica',true,true), ('curriculum_contents','publica',true,true), ('curriculum_disciplines','publica',true,true),
  ('feedback_config','publica',true,true), ('forum_config','publica',true,true), ('methodologies','publica',true,true),
  ('methodology_activities','publica',true,true), ('methodology_compatibility','publica',true,true),
  ('methodology_principles','publica',true,true), ('municipalities','publica',true,true), ('nexseed_curriculum','publica',true,true),
  -- dados da família
  ('activities','familia',false,true), ('ai_usage','familia',false,true), ('billing_customers','familia',true,true),
  ('calendar_events','familia',false,true), ('child_manuals','familia',false,true), ('child_milestones','familia',false,true),
  ('children','familia',false,true), ('curriculum_coverage','familia',false,true), ('extracurricular_activities','familia',false,true),
  ('families','familia',true,true), ('family_calendars','familia',false,true), ('family_event_settings','familia',false,true),
  ('family_invites','familia',false,true), ('family_members','familia',false,true), ('family_methodologies','familia',false,true),
  ('family_notification_prefs','familia',false,true), ('family_traditions','familia',false,true), ('family_trials','familia',true,true),
  ('family_usage','familia',false,true), ('family_week_routines','familia',false,true), ('fin_feedback_responses','familia',true,true),
  ('fin_lessons','familia',false,true), ('fin_profiles','familia',false,true), ('fin_rituals','familia',false,true),
  ('fin_signals','familia',false,true), ('fin_skill_events','familia',false,true), ('fin_snapshots','familia',false,true),
  ('literacy_progress','familia',false,true), ('mission_completions','familia',false,true), ('mission_rewards','familia',false,true),
  ('pilot_features','familia',false,true), ('program_enrollments','familia',true,true), ('program_feedback','familia',true,true),
  ('projects','familia',false,true), ('reward_redemptions','familia',false,true), ('subscriptions','familia',true,true),
  ('sunday_reminders_sent','familia',false,true), ('weekly_plan_items','familia',false,true), ('weekly_plans','familia',false,true),
  ('world_missions','familia',false,true),
  ('child_content_progress','familia',false,true),
  -- I-29 (061): passos de mestria por criança; a equipa não lê
  ('mission_mastery','familia',false,true), ('mission_mastery_events','familia',false,true),
  -- R-19 fase b (063): ficha e rascunhos dos documentos para a escola; a equipa não lê
  ('school_documents','familia',false,true),
  -- dados de uma pessoa
  ('calendar_feeds','pessoal',false,false), ('para_ti_leituras_lidas','pessoal',false,false), ('user_spaces','pessoal',false,true),
  ('feedback_answers','pessoal',true,false), ('feedback_submissions','pessoal',true,false), ('feedback_trigger_state','pessoal',false,false),
  ('fin_feedback_state','pessoal',true,false), ('analytics_events','pessoal',true,false),
  -- entre famílias por desenho; enquanto forum_config.aberto = false, só a equipa usa o Fórum
  ('forum_follows','forum',false,false), ('forum_posts','forum',true,false), ('forum_profiles','forum',true,false),
  ('forum_reports','forum',true,false), ('forum_thanks','forum',true,false), ('forum_topics','forum',true,false),
  -- a linha semeada fica "pendente": só quem a propôs e a equipa a veem
  ('community_events','agenda',true,false),
  -- só a equipa
  ('billing_events','equipa',true,false), ('fin_lesson_discards','equipa',true,false), ('team_admins','equipa',true,false),
  ('referral_codes','equipa',true,false),
  -- CRM da equipa (I-56, 058): a equipa lê e escreve (testado em 190_crm); aqui só se garante que ninguém mais entra
  ('crm_lists','equipa',true,false), ('crm_organizations','equipa',true,false), ('crm_people','equipa',true,false),
  ('crm_opportunities','equipa',true,false), ('crm_activities','equipa',true,false), ('crm_tasks','equipa',true,false),
  ('crm_digest_runs','equipa',true,false);

-- Tabelas de migrações ainda não aplicadas nesta base saem do catálogo
delete from catalogo where to_regclass('public.' || t) is null;

-- 1. Todas as tabelas estão no catálogo e têm RLS ligada
select pg_temp.check(not exists (
  select 1 from pg_tables p where p.schemaname = 'public' and not exists (select 1 from catalogo c where c.t = p.tablename)),
  'há tabelas sem classe no catálogo de 150_matriz_rls: ' || coalesce((select string_agg(tablename, ', ') from pg_tables p
    where p.schemaname = 'public' and not exists (select 1 from catalogo c where c.t = p.tablename)), ''));
select pg_temp.check(not exists (
  select 1 from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and not c.relrowsecurity),
  'há tabelas sem RLS');
-- Nenhuma política "using (true)" fora das tabelas públicas por desenho
select pg_temp.check(not exists (
  select 1 from pg_policies p join catalogo c on c.t = p.tablename
  where p.schemaname = 'public' and c.classe <> 'publica' and (p.qual = 'true' or p.with_check = 'true')),
  'política aberta (true) numa tabela que não é pública');
-- Vistas com security_invoker
select pg_temp.check(not exists (
  select 1 from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'v'
    and not coalesce(c.reloptions::text like '%security_invoker=true%' or c.reloptions::text like '%security_invoker=on%', false)),
  'há vistas sem security_invoker');
-- Funções SECURITY DEFINER: search_path fixo e sem EXECUTE para anon
select pg_temp.check(not exists (
  select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
    and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) x where x like 'search_path=%')),
  'função SECURITY DEFINER sem search_path fixo');
select pg_temp.check(not exists (
  select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
    and has_function_privilege('anon', p.oid, 'execute')), 'anon executa uma função SECURITY DEFINER');

-- 2. Pessoas: A (responsável), M (membro convidado de A), B (outra família), E (equipa)
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-00000000a150', 'a150@exemplo.invalid'),
  ('00000000-0000-4000-8000-00000000b150', 'b150@exemplo.invalid'),
  ('00000000-0000-4000-8000-00000000c150', 'm150@exemplo.invalid'),
  ('00000000-0000-4000-8000-00000000e150', 'e150@exemplo.invalid');
-- M e E não ficam com família própria
delete from public.families where user_id in ('00000000-0000-4000-8000-00000000c150', '00000000-0000-4000-8000-00000000e150');
create temp table ids as select
  (select id from public.families where user_id = '00000000-0000-4000-8000-00000000a150') fa,
  (select id from public.families where user_id = '00000000-0000-4000-8000-00000000b150') fb,
  '00000000-0000-4000-8000-00000000a150'::uuid ua, '00000000-0000-4000-8000-00000000b150'::uuid ub,
  '00000000-0000-4000-8000-00000000c150'::uuid um, '00000000-0000-4000-8000-00000000e150'::uuid ue,
  gen_random_uuid() ca, gen_random_uuid() pa;
insert into public.family_members (family_id, user_id) select fa, um from ids;
insert into public.team_admins (user_id) select ue from ids;
insert into public.children (id, family_id, name, birth_date, school_year) select ca, fa, 'C1', '2019-01-01', '1º ano' from ids;
insert into public.weekly_plans (id, family_id, week_start) select pa, fa, date '2026-12-07' from ids;

-- 3. Sementeira: uma linha da família A (ou da pessoa A) em cada tabela que ainda não tenha
create temp table semente (t text primary key, pk text, id text);
create temp table semente_erro (t text, erro text);
do $$
declare
  r record; col record; i ids%rowtype; cols text; vals text; v text; pkcol text; newid text; enumv text;
begin
  select * into i from ids;
  -- As restrições CHECK não interessam para a RLS e pedem valores de domínio: saem nesta transação (desfeita no fim)
  for r in select conrelid::regclass::text rel, conname from pg_constraint where contype = 'c' and connamespace = 'public'::regnamespace loop
    execute format('alter table %s drop constraint %I', r.rel, r.conname);
  end loop;
  set local session_replication_role = replica;  -- sem chaves estrangeiras nem gatilhos, só na sementeira
  for r in select c.t from catalogo c order by c.t loop
    cols := ''; vals := '';
    select a.attname into pkcol from pg_index x join pg_attribute a on a.attrelid = x.indrelid and a.attnum = any(x.indkey)
      where x.indrelid = ('public.' || r.t)::regclass and x.indisprimary limit 1;
    pkcol := coalesce(pkcol, 'id');  -- tabelas sem chave primária na fotografia usam a coluna id
    for col in
      select a.attname, format_type(a.atttypid, a.atttypmod) ty, t.typtype, a.atttypid, a.attnotnull nn, (d.adbin is not null) hasdef
      from pg_attribute a join pg_type t on t.oid = a.atttypid left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
      where a.attrelid = ('public.' || r.t)::regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = ''
    loop
      v := case
        when col.attname = 'family_id' then quote_literal(i.fa)
        when col.attname in ('user_id','author_id','reporter_id','submitted_by','invited_by','created_by') and col.ty = 'uuid' then quote_literal(i.ua)
        when col.attname = 'child_id' then quote_literal(i.ca)
        when col.attname = 'plan_id' then quote_literal(i.pa)
        else null end;
      if v is null and col.nn and not col.hasdef then
        if col.typtype = 'e' then
          select quote_literal(enumlabel) into enumv from pg_enum where enumtypid = col.atttypid order by enumsortorder limit 1;
          v := enumv;
        else
          v := case
            when col.ty = 'uuid' then 'gen_random_uuid()'
            when col.ty like 'text[]%' or col.ty like 'character varying[]%' then '''{}'''
            when col.ty like '%[]' then '''{}'''
            when col.ty in ('text','character varying') or col.ty like 'character varying(%' then quote_literal('x' || substr(md5(random()::text), 1, 8))
            when col.ty in ('smallint','integer','bigint','numeric','real','double precision') or col.ty like 'numeric(%' then '1'
            when col.ty = 'boolean' then 'false'
            when col.ty = 'date' then 'current_date'
            when col.ty like 'timestamp%' then 'now()'
            when col.ty in ('jsonb','json') then '''{}'''
            else 'null' end;
        end if;
      end if;
      if v is not null then
        cols := cols || case when cols = '' then '' else ', ' end || quote_ident(col.attname);
        vals := vals || case when vals = '' then '' else ', ' end || v || '::' || col.ty;
      end if;
    end loop;
    if r.t in ('families','team_admins','family_members','children','weekly_plans') then
      -- já existem (criadas acima)
      execute format('select (%I)::text from public.%I where %s limit 1', pkcol, r.t,
        case r.t when 'families' then format('id = %L', i.fa) when 'team_admins' then format('user_id = %L', i.ue)
          when 'family_members' then format('user_id = %L', i.um) when 'children' then format('id = %L', i.ca)
          else format('id = %L', i.pa) end) into newid;
      insert into semente values (r.t, pkcol, newid);
      continue;
    end if;
    begin
      if cols = '' then
        execute format('insert into public.%I default values returning (%I)::text', r.t, pkcol) into newid;
      else
        execute format('insert into public.%I (%s) values (%s) returning (%I)::text', r.t, cols, vals, pkcol) into newid;
      end if;
      insert into semente values (r.t, pkcol, newid);
    exception when others then
      insert into semente_erro values (r.t, sqlerrm);
    end;
  end loop;
end $$;
-- Linhas públicas e da agenda ficam visíveis a outros por desenho: a agenda semeada fica "pendente" (não publicada)
update public.community_events set status = 'pendente' where id::text in (select id from semente where t = 'community_events');
-- O fórum semeado fica escondido (só o autor e a equipa o veem)
update public.forum_topics set hidden = true where id::text in (select id from semente where t = 'forum_topics');
update public.forum_posts set hidden = true where id::text in (select id from semente where t = 'forum_posts');

select pg_temp.check(not exists (select 1 from catalogo c where c.classe <> 'publica' and not exists (select 1 from semente s where s.t = c.t)),
  'sementeira falhou para: ' || coalesce((select string_agg(c.t, ', ') from catalogo c where c.classe <> 'publica'
    and not exists (select 1 from semente s where s.t = c.t)), '') || ' · ' || coalesce((select string_agg(t || ': ' || erro, '; ') from semente_erro), ''));

grant select on catalogo, semente, ids to anon, authenticated;

-- 4. A matriz
create temp table resultado (t text, papel text, op text, ok boolean, nota text);
grant insert, select on resultado to anon, authenticated;

create or replace function pg_temp.como(papel text) returns void language plpgsql as $$
declare u uuid;
begin
  if papel = 'anon' then
    perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
    execute 'set local role anon';
    return;
  end if;
  select case papel when 'A' then ua when 'B' then ub when 'M' then um when 'E' then ue end into u from pg_temp.ids;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

do $$
declare
  s record; papel text; n int; quer_ver boolean; c record; ok boolean; cl text;
begin
  for s in select se.*, ca.classe, ca.equipa_le, ca.membro_ve from semente se join catalogo ca using (t) where ca.classe <> 'publica' order by se.t loop
    -- copia da linha com chave nova, para tentar inserir como outra pessoa
    execute format('create temp table if not exists copia_%s as select * from public.%I where false', md5(s.t), s.t);
    execute format('delete from copia_%s', md5(s.t));
    execute format('insert into copia_%s select * from public.%I where (%I)::text = %L', md5(s.t), s.t, s.pk, s.id);
    begin
      execute format('update copia_%s set %I = gen_random_uuid()', md5(s.t), s.pk);
    exception when others then null; end;
    execute format('grant select on copia_%s to anon, authenticated', md5(s.t));
    -- colunas que se podem escrever (sem identidade "always" nem geradas)
    select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into cl from pg_attribute a
      where a.attrelid = ('public.' || s.t)::regclass and a.attnum > 0 and not a.attisdropped
        and a.attgenerated = '' and a.attidentity <> 'a';

    foreach papel in array array['anon','B','M','A','E'] loop
      -- SELECT
      quer_ver := case papel
        when 'A' then s.classe not in ('equipa','forum') and s.t <> 'analytics_events'
          or s.classe = 'forum' and s.t = 'forum_follows'
        when 'M' then s.membro_ve
        when 'E' then s.equipa_le
        else false end;
      begin
        perform pg_temp.como(papel);
        execute format('select count(*) from public.%I where (%I)::text = %L', s.t, s.pk, s.id) into n;
        execute 'reset role';
        ok := (n > 0) = quer_ver;
        insert into resultado values (s.t, papel, 'select', ok, format('vê %s, devia ver: %s', n, quer_ver));
      exception when insufficient_privilege then
        execute 'reset role';
        insert into resultado values (s.t, papel, 'select', not quer_ver, 'recusado');
      end;

      -- UPDATE e DELETE das linhas de A: só A (e M, na família) podem mexer; os outros afetam 0 linhas
      if papel in ('anon','B') or (papel = 'E' and s.t not like 'crm\_%') then
        begin
          perform pg_temp.como(papel);
          execute format('update public.%I set %I = %I where (%I)::text = %L', s.t, s.pk, s.pk, s.pk, s.id);
          get diagnostics n = row_count;
          execute 'reset role';
          -- a equipa pode gerir as inscrições do programa e moderar o fórum e a agenda (por desenho)
          ok := n = 0 or (papel = 'E' and s.t in ('program_enrollments','community_events','feedback_config','referral_codes'));
          insert into resultado values (s.t, papel, 'update', ok, format('alterou %s', n));
        exception when insufficient_privilege then
          execute 'reset role';
          insert into resultado values (s.t, papel, 'update', true, 'recusado');
        end;
        begin
          perform pg_temp.como(papel);
          execute format('delete from public.%I where (%I)::text = %L', s.t, s.pk, s.id);
          get diagnostics n = row_count;
          execute 'reset role';
          ok := n = 0 or (papel = 'E' and s.t in ('program_enrollments','community_events','referral_codes'));
          insert into resultado values (s.t, papel, 'delete', ok, format('apagou %s', n));
          if n > 0 then raise exception 'desfazer'; end if;
        exception
          when insufficient_privilege then
            execute 'reset role';
            insert into resultado values (s.t, papel, 'delete', true, 'recusado');
          when raise_exception then
            execute 'reset role';
            if sqlerrm <> 'desfazer' then raise; end if;
        end;
        -- INSERT de uma linha em nome de A: tem de ser recusado
        begin
          perform pg_temp.como(papel);
          execute format('insert into public.%I (%s) select %s from copia_%s', s.t, cl, cl, md5(s.t));
          get diagnostics n = row_count;
          execute 'reset role';
          ok := n = 0 or (papel = 'E' and s.t in ('program_enrollments','referral_codes'));
          insert into resultado values (s.t, papel, 'insert', ok, format('inseriu %s', n));
          if n > 0 then raise exception 'desfazer'; end if;
        exception
          when insufficient_privilege then
            execute 'reset role';
            insert into resultado values (s.t, papel, 'insert', true, 'recusado');
          when raise_exception then
            execute 'reset role';
            if sqlerrm <> 'desfazer' then raise; end if;
          when others then
            execute 'reset role';
            -- outro erro (chave duplicada, restrição) quer dizer que a RLS deixou passar
            -- chave duplicada, chave estrangeira, CHECK ou NOT NULL só acontecem depois da RLS deixar passar
            insert into resultado values (s.t, papel, 'insert',
              (papel = 'E' and s.t in ('program_enrollments','referral_codes')) or sqlstate not in ('23505','23503','23514','23502'),
              'passou a RLS: ' || sqlstate);
        end;
      end if;
    end loop;
  end loop;
end $$;

-- 5. Tabelas públicas: anon e famílias só leem, ninguém escreve
do $$
declare c record; papel text; n int;
begin
  for c in select t from catalogo where classe = 'publica' loop
    foreach papel in array array['anon','B'] loop
      begin
        perform pg_temp.como(papel);
        execute format('delete from public.%I', c.t);
        get diagnostics n = row_count;
        execute 'reset role';
        insert into resultado values (c.t, papel, 'delete', n = 0, format('apagou %s', n));
        if n > 0 then raise exception 'desfazer'; end if;
      exception
        when insufficient_privilege then execute 'reset role'; insert into resultado values (c.t, papel, 'delete', true, 'recusado');
        when raise_exception then execute 'reset role'; if sqlerrm <> 'desfazer' then raise; end if;
      end;
    end loop;
  end loop;
end $$;

-- 5b. I-67 (062): a função que apaga o último "Vi isto" só serve à própria família.
-- Outra família, a equipa e anon tentam apagar o registo semeado de A: recusados.
do $$
declare papel text; alvo uuid;
begin
  if to_regprocedure('public.mission_mastery_undo_last(uuid)') is null then return; end if;
  select id::uuid into alvo from semente where t = 'mission_mastery_events';
  foreach papel in array array['anon','B','E'] loop
    begin
      perform pg_temp.como(papel);
      perform public.mission_mastery_undo_last(alvo);
      execute 'reset role';
      insert into resultado values ('mission_mastery_undo_last', papel, 'execute', false, 'apagou');
    exception when insufficient_privilege then
      execute 'reset role';
      insert into resultado values ('mission_mastery_undo_last', papel, 'execute', true, 'recusado');
    end;
  end loop;
  insert into resultado values ('mission_mastery_undo_last', '-', 'continua', exists (select 1 from public.mission_mastery_events where id = alvo), 'o registo de A continua');
end $$;

-- 6. O membro convidado não vê a outra família; a equipa não vê crianças nem planos
select pg_temp.como('M');
select pg_temp.check((select count(*) from public.children where family_id = (select fb from pg_temp.ids)) = 0, 'membro vê crianças de outra família');
reset role;
select pg_temp.como('E');
select pg_temp.check((select count(*) from public.children) = 0, 'a equipa vê crianças');
select pg_temp.check((select count(*) from public.weekly_plans) = 0, 'a equipa vê planos');
reset role;

-- Resultado: falha com a lista do que está errado
select pg_temp.check(not exists (select 1 from resultado where not ok),
  'matriz de RLS: ' || coalesce((select string_agg(format('%s/%s/%s (%s)', t, papel, op, nota), '; ' order by t, papel, op) from resultado where not ok), ''));
select pg_temp.check((select count(*) from resultado) > 300, 'a matriz correu poucas verificações: ' || (select count(*) from resultado));
