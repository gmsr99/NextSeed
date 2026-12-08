-- Gera o DDL do esquema public da produção (só estrutura, sem dados).
-- Corre só leituras. Usado por scripts/db-test/snapshot.mjs.
with
tabs as (select c.oid, c.relname from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r'),
ext_objs as (select objid from pg_depend where deptype='e'),
-- Extensões no esquema extensions (ex.: unaccent, pg_trgm da 054) e
-- configurações de pesquisa do esquema public (ex.: pt_unaccent), antes das
-- tabelas: as colunas calculadas e os índices dependem delas.
exts as (
  select 1 ord, e.extname k, format('create extension if not exists %I with schema extensions;', e.extname) s
  from pg_extension e where e.extnamespace = 'extensions'::regnamespace and e.extname not in ('pgcrypto', 'uuid-ossp')),
tscfg as (
  select 3 ord, c.cfgname k, format('create text search configuration public.%I (parser = %s);', c.cfgname, p.prsname) s
  from pg_ts_config c join pg_ts_parser p on p.oid = c.cfgparser where c.cfgnamespace = 'public'::regnamespace),
tsmap as (
  select 4 ord, c.cfgname || lpad(m.maptokentype::text, 3, '0') k,
    format('alter text search configuration public.%I add mapping for %s with %s;', c.cfgname, tt.alias,
      string_agg(quote_ident(dn.nspname) || '.' || quote_ident(d.dictname), ', ' order by m.mapseqno)) s
  from pg_ts_config c join pg_ts_config_map m on m.mapcfg = c.oid
  join pg_ts_dict d on d.oid = m.mapdict join pg_namespace dn on dn.oid = d.dictnamespace
  cross join lateral ts_token_type(c.cfgparser) tt
  where c.cfgnamespace = 'public'::regnamespace and tt.tokid = m.maptokentype
  group by c.cfgname, m.maptokentype, tt.alias),
t_create as (
  select 10 ord, t.relname k, format(E'create table if not exists public.%I (\n%s\n);', t.relname,
    string_agg(format('  %I %s%s', a.attname, format_type(a.atttypid, a.atttypmod),
      case when a.attgenerated = 's' then ' generated always as (' || pg_get_expr(gd.adbin, gd.adrelid) || ') stored' else '' end ||
      case when a.attnotnull then ' not null' else '' end), E',\n' order by a.attnum)) s
  from tabs t join pg_attribute a on a.attrelid=t.oid and a.attnum>0 and not a.attisdropped
  left join pg_attrdef gd on gd.adrelid = a.attrelid and gd.adnum = a.attnum and a.attgenerated = 's'
  where t.oid not in (select objid from ext_objs)
  group by t.relname),
t_identity as (
  select 15 ord, t.relname k, format('alter table public.%I alter column %I add generated %s as identity;', t.relname, a.attname,
    case a.attidentity when 'a' then 'always' else 'by default' end) s
  from tabs t join pg_attribute a on a.attrelid=t.oid and a.attidentity<>'' ),
fns as (
  select 20 ord, p.proname k, pg_get_functiondef(p.oid)||';' s from pg_proc p
  where p.pronamespace='public'::regnamespace and p.prokind='f' and p.oid not in (select objid from ext_objs)),
defs as (
  select 30 ord, t.relname k, format('alter table public.%I alter column %I set default %s;', t.relname, a.attname, pg_get_expr(d.adbin,d.adrelid)) s
  from tabs t join pg_attrdef d on d.adrelid=t.oid join pg_attribute a on a.attrelid=t.oid and a.attnum=d.adnum
  where a.attidentity='' and a.attgenerated=''),
cons as (
  select case when c.contype='f' then 41 else 40 end ord, t.relname||c.conname k,
    format('alter table public.%I add constraint %I %s;', t.relname, c.conname, pg_get_constraintdef(c.oid)) s
  from tabs t join pg_constraint c on c.conrelid=t.oid where c.contype in ('p','u','c','f','x')),
idx as (
  select 50 ord, i.relname k, pg_get_indexdef(i.oid)||';' s
  from tabs t join pg_index x on x.indrelid=t.oid join pg_class i on i.oid=x.indexrelid
  where not exists (select 1 from pg_constraint c where c.conindid=i.oid)),
trg as (
  select 60 ord, tg.tgname k, pg_get_triggerdef(tg.oid)||';' s
  from pg_trigger tg join pg_class c on c.oid=tg.tgrelid join pg_proc p on p.oid=tg.tgfoid
  where not tg.tgisinternal and (c.relnamespace='public'::regnamespace or p.pronamespace='public'::regnamespace)),
rls as (
  select 70 ord, t.relname k, format('alter table public.%I enable row level security;', t.relname) s
  from tabs t join pg_class c on c.oid=t.oid where c.relrowsecurity),
pol as (
  select 80 ord, p.tablename||p.policyname k,
    format('create policy %I on public.%I as %s for %s to %s%s%s;', p.policyname, p.tablename, lower(p.permissive), p.cmd,
      array_to_string(array(select quote_ident(r) from unnest(p.roles) r), ', '),
      case when p.qual is not null then ' using ('||p.qual||')' else '' end,
      case when p.with_check is not null then ' with check ('||p.with_check||')' else '' end) s
  from pg_policies p where p.schemaname='public'),
-- O Postgres de teste dá tudo por omissão (shim: default privileges); tirar
-- primeiro, para ficarem só as permissões da produção
trevoke as (
  select 89 ord, t.relname k, format('revoke all on public.%I from public, anon, authenticated;', t.relname) s
  from tabs t where t.oid not in (select objid from ext_objs)),
-- Permissões por coluna (ex.: a família só pode mudar algumas colunas de forum_topics)
cgrants as (
  select 92 ord, t.relname||x.grantee::regrole::text||x.privilege_type k,
    format('grant %s (%s) on public.%I to %s;', x.privilege_type, string_agg(quote_ident(a.attname), ', ' order by a.attnum), t.relname,
      case when x.grantee=0 then 'public' else quote_ident(x.grantee::regrole::text) end) s
  from tabs t join pg_attribute a on a.attrelid=t.oid and a.attnum>0 and not a.attisdropped, aclexplode(a.attacl) x
  where x.grantee=0 or x.grantee::regrole::text in ('anon','authenticated','service_role')
  group by t.relname, x.grantee, x.privilege_type),
tgrants as (
  select 90 ord, t.relname||a.grantee::regrole::text k,
    format('grant %s on public.%I to %s;', string_agg(a.privilege_type, ', '), t.relname,
      case when a.grantee=0 then 'public' else quote_ident(a.grantee::regrole::text) end) s
  from tabs t join pg_class c on c.oid=t.oid, aclexplode(c.relacl) a
  where a.grantee=0 or a.grantee::regrole::text in ('anon','authenticated','service_role')
  group by t.relname, a.grantee),
fgrants as (
  select 91 ord, p.proname k,
    format('revoke all on function %s from public, anon, authenticated;%s', p.oid::regprocedure,
      coalesce((select string_agg(format(' grant execute on function %s to %s;', p.oid::regprocedure,
        case when a.grantee=0 then 'public' else quote_ident(a.grantee::regrole::text) end), '')
        from aclexplode(p.proacl) a where a.privilege_type='EXECUTE' and (a.grantee=0 or a.grantee::regrole::text in ('anon','authenticated','service_role'))),'')) s
  from pg_proc p where p.pronamespace='public'::regnamespace and p.prokind='f' and p.proacl is not null and p.oid not in (select objid from ext_objs))
select string_agg(s, E'\n\n' order by ord, k) as ddl from (
  select * from exts union all select * from tscfg union all select * from tsmap union all
  select * from t_create union all select * from t_identity union all select * from fns union all select * from defs
  union all select * from cons union all select * from idx union all select * from trg union all select * from rls
  union all select * from pol union all select * from trevoke union all select * from tgrants union all select * from cgrants
  union all select * from fgrants) x;
