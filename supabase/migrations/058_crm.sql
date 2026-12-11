-- I-56 · CRM da equipa (B2C). Só aditiva. Spec: docs/specs/I-56_crm.md
-- Só a equipa (is_team_admin()) vê e escreve. As famílias da app não entram.
-- O histórico (crm_activities) é imutável; a única exceção é crm_delete_person.

-- ─── Listas editáveis ───────────────────────────────────────────────────────
create table if not exists public.crm_lists (
  id uuid primary key default gen_random_uuid(),
  lista text not null check (lista in ('motivo_nao_avancar','origem','tipo_oportunidade','prazo')),
  chave text not null check (chave ~ '^[a-z0-9_]{1,60}$'),
  rotulo text not null check (char_length(rotulo) between 1 and 120),
  dias integer,
  ordem integer not null default 0,
  ativo boolean not null default true,
  unique (lista, chave)
);

insert into public.crm_lists (lista, chave, rotulo, dias, ordem) values
  ('prazo','sem_resposta','Sem resposta (dias úteis)',5,1),
  ('prazo','sem_resposta_max','Sem resposta seguidas até pausar',3,2),
  ('prazo','pausa_sem_resposta_meses','Pausa depois de sem resposta (meses)',3,3),
  ('prazo','contacto_invalido','Contacto inválido (dias úteis)',2,4),
  ('prazo','pessoa_saiu','Pessoa saiu (dias úteis)',5,5),
  ('prazo','interessada','Interessada (dias úteis)',1,6),
  ('prazo','pediu_info','Pediu informação (dias úteis)',1,7),
  ('prazo','ver_resultado','Ver resultado (dias corridos)',7,8),
  ('prazo','agora_nao_meses','Agora não (meses)',3,9),
  ('prazo','arrefecer_ativa_semanas','Ativa a arrefecer (semanas)',6,10),
  ('prazo','arrefecer_conversa_semanas','Em conversa a arrefecer (semanas)',4,11),
  ('prazo','revisao_meses','Revisão das pessoas (meses)',24,12),
  ('motivo_nao_avancar','sem_interesse','Sem interesse',null,1),
  ('motivo_nao_avancar','publico_nao_encaixa','Público não encaixa',null,2),
  ('motivo_nao_avancar','nao_fazem_parcerias','Não fazem parcerias',null,3),
  ('motivo_nao_avancar','pedem_pagamento','Pedem pagamento ou comissão',null,4),
  ('motivo_nao_avancar','valores_diferentes','Valores ou voz diferentes',null,5),
  ('motivo_nao_avancar','sem_resposta_pausa','Sem resposta depois de pausa',null,6),
  ('motivo_nao_avancar','pediu_nao_contactar','Pediu para não ser contactada',null,7),
  ('motivo_nao_avancar','outro','Outro',null,8),
  ('tipo_oportunidade','divulgacao','Divulgação',null,1),
  ('tipo_oportunidade','colaboracao_conteudo','Colaboração de conteúdo',null,2),
  ('tipo_oportunidade','cocriacao','Co-criação ou teste (mães)',null,3),
  ('tipo_oportunidade','embaixadora','Embaixadora (sem comissão)',null,4),
  ('tipo_oportunidade','media','Media',null,5),
  ('tipo_oportunidade','parceria_financinhas','Parceria Financinhas',null,6),
  ('origem','sheet','Sheet de parceiros',null,1),
  ('origem','indicacao','Indicação',null,2),
  ('origem','pesquisa','Pesquisa da equipa',null,3),
  ('origem','veio_ate_nos','Veio até nós',null,4)
on conflict (lista, chave) do nothing;

-- ─── Organizações ───────────────────────────────────────────────────────────
create table if not exists public.crm_organizations (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 1 and 200),
  tipo text not null check (tipo in ('comunidade_ensino_domestico','grupo_online','criadora_conteudo','associacao',
    'escola_projeto_educativo','literacia_financeira','media_podcast','parceiro_institucional','marca','pessoa')),
  pais text check (pais in ('PT','BR','outro')),
  canal text check (canal in ('instagram','facebook','whatsapp','youtube','site','email','presencial')),
  ligacao text check (ligacao is null or char_length(ligacao) <= 500),
  publico text[] not null default '{}' check (publico <@ array['ensino_domestico','afterschooling','financinhas']::text[]),
  alcance integer check (alcance is null or alcance >= 0),
  alcance_data date,
  produto text check (produto in ('nexseed','financinhas','ambos')),
  encaixe smallint check (encaixe between 1 and 3),
  prioridade text check (prioridade in ('A','B','C')),
  estado text not null default 'por_contactar' check (estado in ('por_contactar','em_relacao','parceiro_ativo','ex_parceiro','nao_contactar')),
  marca_financeira boolean not null default false,
  origem text,
  responsavel uuid references auth.users(id) on delete set null,
  notas text check (notas is null or char_length(notas) <= 4000),
  importado_em timestamptz,
  importado_por uuid references auth.users(id) on delete set null,
  importado_lote uuid,
  nao_contactar_em date,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- ─── Pessoas ────────────────────────────────────────────────────────────────
create table if not exists public.crm_people (
  id uuid primary key default gen_random_uuid(),
  organizacao_id uuid references public.crm_organizations(id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) between 1 and 200),
  papel text check (papel in ('decide','divulga','contacto')),
  contacto text check (contacto is null or char_length(contacto) <= 300),
  estado text not null default 'ativa' check (estado in ('ativa','saiu','contacto_invalido')),
  base_legal text not null default 'interesse_legitimo_b2b' check (base_legal in ('interesse_legitimo_b2b','consentimento')),
  consentimento_em date,
  nao_contactar_em date,
  ultimo_contacto_em timestamptz,
  criado_em timestamptz not null default now(),
  constraint crm_people_sem_org_consentimento check (organizacao_id is not null or (base_legal = 'consentimento' and consentimento_em is not null))
);

-- ─── Oportunidades ──────────────────────────────────────────────────────────
create table if not exists public.crm_opportunities (
  id uuid primary key default gen_random_uuid(),
  organizacao_id uuid not null references public.crm_organizations(id) on delete cascade,
  tipo text not null default 'divulgacao',
  fase text not null default 'identificada' check (fase in ('identificada','em_contacto','em_conversa','combinado','ativa','em_pausa','nao_avancar')),
  combinado text check (combinado is null or char_length(combinado) <= 500),
  inicio_em date,
  proxima_acao text check (proxima_acao is null or char_length(proxima_acao) <= 200),
  proxima_acao_em date,
  voltar_em date,
  motivo text,
  reativar_em date,
  reativada boolean not null default false,
  teve_ativa boolean not null default false,
  origin_code_id uuid references public.referral_codes(id) on delete set null,
  responsavel uuid references auth.users(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Um código ligado a uma só organização (pode estar em várias oportunidades dela)
alter table public.referral_codes drop constraint if exists referral_codes_crm_org_fk;
alter table public.referral_codes add constraint referral_codes_crm_org_fk
  foreign key (crm_org_id) references public.crm_organizations(id) on delete set null;

-- ─── Histórico (imutável) ───────────────────────────────────────────────────
create table if not exists public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  oportunidade_id uuid references public.crm_opportunities(id) on delete cascade,
  organizacao_id uuid references public.crm_organizations(id) on delete cascade,
  pessoa_id uuid references public.crm_people(id) on delete set null,
  tipo text not null check (tipo in ('mensagem','email','chamada','reuniao','publicacao_deles','nota')),
  ocorreu_em timestamptz not null default now(),
  resultado text check (resultado in ('sem_resposta','devolvido','pessoa_saiu','interessada','pediu_info','reuniao_marcada',
    'combinamos','publicou','agora_nao','sem_interesse','nao_contactar')),
  nota text check (nota is null or char_length(nota) <= 500),
  automatica boolean not null default false,
  autor uuid default auth.uid() references auth.users(id) on delete set null,
  autor_nome text,
  substitui uuid references public.crm_activities(id) on delete set null,
  criada_em timestamptz not null default now(),
  check (oportunidade_id is not null or organizacao_id is not null),
  check (tipo <> 'nota' or resultado is null)
);

-- ─── Tarefas ────────────────────────────────────────────────────────────────
create table if not exists public.crm_tasks (
  id uuid primary key default gen_random_uuid(),
  oportunidade_id uuid references public.crm_opportunities(id) on delete cascade,
  organizacao_id uuid references public.crm_organizations(id) on delete cascade,
  pessoa_id uuid references public.crm_people(id) on delete set null,
  o_que text not null check (char_length(o_que) between 1 and 200),
  prazo date not null,
  lembrete_em date,
  feita_em timestamptz,
  cancelada_em timestamptz,
  origem text not null default 'manual' check (origem = 'manual' or origem like 'regra:%'),
  atividade_id uuid references public.crm_activities(id) on delete set null,
  responsavel uuid references auth.users(id) on delete set null,
  criada_em timestamptz not null default now(),
  check (oportunidade_id is not null or organizacao_id is not null)
);

-- Boletim de segunda: uma vez por semana
create table if not exists public.crm_digest_runs (
  semana date primary key,
  enviado_em timestamptz not null default now()
);

-- ─── Índices ────────────────────────────────────────────────────────────────
create index if not exists crm_opps_fase_idx on public.crm_opportunities (fase);
create index if not exists crm_opps_prox_idx on public.crm_opportunities (proxima_acao_em);
create index if not exists crm_opps_resp_idx on public.crm_opportunities (responsavel);
create index if not exists crm_opps_org_idx on public.crm_opportunities (organizacao_id);
create index if not exists crm_tasks_open_idx on public.crm_tasks (prazo) where feita_em is null and cancelada_em is null;
create index if not exists crm_tasks_opp_idx on public.crm_tasks (oportunidade_id);
create index if not exists crm_acts_opp_idx on public.crm_activities (oportunidade_id, ocorreu_em desc);
create index if not exists crm_acts_org_idx on public.crm_activities (organizacao_id, ocorreu_em desc);
create index if not exists crm_people_org_idx on public.crm_people (organizacao_id);
create index if not exists crm_orgs_nome_trgm on public.crm_organizations using gin (public.forum_unaccent(lower(nome)) extensions.gin_trgm_ops);

-- ─── RLS: só a equipa ───────────────────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array['crm_lists','crm_organizations','crm_people','crm_opportunities','crm_tasks','crm_digest_runs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t || '_team_select', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_team_admin()))', t || '_team_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_team_insert', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.is_team_admin()))', t || '_team_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_team_update', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.is_team_admin())) with check ((select public.is_team_admin()))', t || '_team_update', t);
    execute format('drop policy if exists %I on public.%I', t || '_team_delete', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select public.is_team_admin()))', t || '_team_delete', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
-- Histórico: só ler e criar
alter table public.crm_activities enable row level security;
drop policy if exists crm_activities_team_select on public.crm_activities;
create policy crm_activities_team_select on public.crm_activities for select to authenticated using ((select public.is_team_admin()));
drop policy if exists crm_activities_team_insert on public.crm_activities;
create policy crm_activities_team_insert on public.crm_activities for insert to authenticated with check ((select public.is_team_admin()));
revoke update, delete on public.crm_activities from authenticated, anon;
revoke all on public.crm_activities from anon;
-- O boletim só se marca pela função (service role); a equipa não apaga semanas
drop policy if exists crm_digest_runs_team_delete on public.crm_digest_runs;
drop policy if exists crm_digest_runs_team_update on public.crm_digest_runs;

-- ─── Feriados e dias úteis (Portugal, nacionais) ────────────────────────────
create or replace function public.crm_easter(y integer)
returns date language plpgsql immutable set search_path = '' as $$
declare a int; b int; c int; d int; e int; f int; g int; h int; i int; k int; l int; m int; mes int; dia int;
begin
  -- Meeus/Butcher
  a := y % 19; b := y / 100; c := y % 100; d := b / 4; e := b % 4; f := (b + 8) / 25; g := (b - f + 1) / 3;
  h := (19 * a + b - d - g + 15) % 30; i := c / 4; k := c % 4; l := (32 + 2 * e + 2 * i - h - k) % 7;
  m := (a + 11 * h + 22 * l) / 451; mes := (h + l - 7 * m + 114) / 31; dia := ((h + l - 7 * m + 114) % 31) + 1;
  return make_date(y, mes, dia);
end $$;

create or replace function public.crm_is_holiday(d date)
returns boolean language plpgsql immutable set search_path = '' as $$
declare p date := public.crm_easter(extract(year from d)::int); md text := to_char(d, 'MM-DD');
begin
  return md in ('01-01','04-25','05-01','06-10','08-15','10-05','11-01','12-01','12-08','12-25')
      or d = p - 2      -- Sexta-feira Santa
      or d = p          -- Domingo de Páscoa
      or d = p + 60;    -- Corpo de Deus
end $$;

create or replace function public.crm_add_business_days(d date, n integer)
returns date language plpgsql immutable set search_path = '' as $$
declare r date := d; c int := 0;
begin
  if n <= 0 then return d; end if;
  while c < n loop
    r := r + 1;
    if extract(isodow from r) < 6 and not public.crm_is_holiday(r) then c := c + 1; end if;
  end loop;
  return r;
end $$;

create or replace function public.crm_today() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Europe/Lisbon')::date;
$$;

create or replace function public.crm_prazo(k text) returns integer language sql stable set search_path = '' as $$
  select coalesce((select l.dias from public.crm_lists l where l.lista = 'prazo' and l.chave = k and l.ativo), 0);
$$;

-- ─── Histórico imutável ─────────────────────────────────────────────────────
create or replace function public.crm_activities_immutable()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_setting('crm.apagar_pessoa', true) = '1' and tg_op = 'UPDATE' then
    return new;  -- só crm_delete_person (tira a pessoa e a nota)
  end if;
  raise exception 'O histórico não se altera: registem um contacto novo que corrige este.' using errcode = 'P0001';
end $$;
drop trigger if exists crm_activities_no_change on public.crm_activities;
create trigger crm_activities_no_change before update or delete on public.crm_activities
  for each row execute function public.crm_activities_immutable();

-- Autor legível para sempre; último contacto da pessoa
create or replace function public.crm_activities_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.autor_nome := coalesce(new.autor_nome,
    (select coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1)) from auth.users u where u.id = new.autor));
  if new.pessoa_id is not null and new.tipo <> 'nota' then
    update public.crm_people set ultimo_contacto_em = greatest(coalesce(ultimo_contacto_em, new.ocorreu_em), new.ocorreu_em) where id = new.pessoa_id;
  end if;
  return new;
end $$;
revoke all on function public.crm_activities_before_insert() from public, anon, authenticated;
drop trigger if exists crm_activities_bi on public.crm_activities;
create trigger crm_activities_bi before insert on public.crm_activities
  for each row execute function public.crm_activities_before_insert();

-- ─── Próxima ação = tarefa aberta mais próxima ──────────────────────────────
create or replace function public.crm_sync_next_action(opp uuid)
returns void language plpgsql set search_path = '' as $$
declare t record;
begin
  select o_que, prazo into t from public.crm_tasks
   where oportunidade_id = opp and feita_em is null and cancelada_em is null
   order by prazo, criada_em limit 1;
  perform set_config('crm.sync', '1', true);
  update public.crm_opportunities set proxima_acao = t.o_que, proxima_acao_em = t.prazo, atualizado_em = now()
   where id = opp and (proxima_acao is distinct from t.o_que or proxima_acao_em is distinct from t.prazo);
  perform set_config('crm.sync', '0', true);
end $$;

create or replace function public.crm_tasks_after()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op in ('INSERT','UPDATE') and new.oportunidade_id is not null then
    perform public.crm_sync_next_action(new.oportunidade_id);
  end if;
  if tg_op in ('UPDATE','DELETE') and old.oportunidade_id is not null and (tg_op = 'DELETE' or old.oportunidade_id is distinct from new.oportunidade_id) then
    perform public.crm_sync_next_action(old.oportunidade_id);
  end if;
  return null;
end $$;
drop trigger if exists crm_tasks_sync on public.crm_tasks;
create trigger crm_tasks_sync after insert or update or delete on public.crm_tasks
  for each row execute function public.crm_tasks_after();

-- ─── Critérios de fase ──────────────────────────────────────────────────────
create or replace function public.crm_opps_before()
returns trigger language plpgsql set search_path = '' as $$
declare
  sync boolean := current_setting('crm.sync', true) = '1';
  muda boolean := tg_op = 'INSERT' or new.fase is distinct from old.fase;
begin
  if muda then
    if new.fase = 'identificada' and not (
         exists (select 1 from public.crm_people p where p.organizacao_id = new.organizacao_id and p.estado = 'ativa' and p.contacto is not null and p.nao_contactar_em is null)
      or exists (select 1 from public.crm_organizations o where o.id = new.organizacao_id and (o.ligacao is not null or o.canal is not null))) then
      raise exception 'Falta um contacto: juntem uma pessoa ou a ligação do canal.' using errcode = 'P0001';
    elsif new.fase = 'em_contacto' and not exists (
         select 1 from public.crm_activities a where a.oportunidade_id = new.id and a.tipo <> 'nota'
           and not exists (select 1 from public.crm_activities s where s.substitui = a.id)) then
      raise exception 'Ainda não há nenhum contacto registado.' using errcode = 'P0001';
    elsif new.fase = 'em_conversa' and not (
         exists (select 1 from public.crm_activities a where a.oportunidade_id = new.id and a.resultado is not null
                   and a.resultado not in ('sem_resposta','devolvido') and not exists (select 1 from public.crm_activities s where s.substitui = a.id))
     and exists (select 1 from public.crm_activities a where a.oportunidade_id = new.id
                   and (a.resultado = 'reuniao_marcada' or a.tipo in ('reuniao','chamada')) and not exists (select 1 from public.crm_activities s where s.substitui = a.id))) then
      raise exception 'Ainda não houve resposta com conversa marcada.' using errcode = 'P0001';
    elsif new.fase = 'combinado' and (coalesce(btrim(new.combinado), '') = '' or new.inicio_em is null) then
      raise exception 'Escrevam o que foi combinado e a data para começar.' using errcode = 'P0001';
    elsif new.fase = 'ativa' and new.origin_code_id is null then
      raise exception 'Uma parceria ativa precisa de um código de origem.' using errcode = 'P0001';
    elsif new.fase = 'em_pausa' and (new.voltar_em is null or new.voltar_em <= public.crm_today()) then
      raise exception 'Digam quando voltamos a falar.' using errcode = 'P0001';
    elsif new.fase = 'nao_avancar' and new.motivo is null then
      raise exception 'Escolham o motivo.' using errcode = 'P0001';
    end if;
    if new.fase = 'ativa' then new.teve_ativa := true; end if;
  end if;
  -- Um código de origem pertence a uma só organização
  if new.origin_code_id is not null and (tg_op = 'INSERT' or new.origin_code_id is distinct from old.origin_code_id) then
    if exists (select 1 from public.referral_codes r where r.id = new.origin_code_id and r.crm_org_id is not null and r.crm_org_id <> new.organizacao_id) then
      raise exception 'Este código já é de outra organização.' using errcode = 'P0001';
    end if;
    update public.referral_codes set crm_org_id = new.organizacao_id where id = new.origin_code_id and crm_org_id is null;
  end if;
  if muda then
    if new.fase = 'em_pausa' and not sync then
      new.proxima_acao := 'Voltar a falar';
      new.proxima_acao_em := new.voltar_em;
    end if;
  end if;
  -- Não avançar: sem próxima ação
  if new.fase = 'nao_avancar' then
    new.proxima_acao := null; new.proxima_acao_em := null;
  elsif new.proxima_acao is null or new.proxima_acao_em is null then
    if sync then
      raise exception 'Falta o passo seguinte.' using errcode = 'P0001';
    end if;
    raise exception 'Falta a próxima ação e a data.' using errcode = 'P0001';
  end if;
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists crm_opps_bi on public.crm_opportunities;
create trigger crm_opps_bi before insert or update on public.crm_opportunities
  for each row execute function public.crm_opps_before();

-- Depois: a próxima ação escrita à mão vira tarefa; mudanças de fase no histórico; estado da organização
create or replace function public.crm_opps_after()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_setting('crm.sync', true) is distinct from '1' and new.fase <> 'nao_avancar'
     and (tg_op = 'INSERT' or new.proxima_acao is distinct from old.proxima_acao or new.proxima_acao_em is distinct from old.proxima_acao_em)
     and not exists (select 1 from public.crm_tasks t where t.oportunidade_id = new.id and t.feita_em is null and t.cancelada_em is null
                       and t.o_que = new.proxima_acao and t.prazo = new.proxima_acao_em) then
    -- a nova próxima ação substitui as abertas (primeiro entra a nova, nunca fica sem passo seguinte)
    insert into public.crm_tasks (id, oportunidade_id, organizacao_id, o_que, prazo, origem, responsavel)
      values (gen_random_uuid(), new.id, new.organizacao_id, new.proxima_acao, new.proxima_acao_em, 'manual', coalesce(new.responsavel, auth.uid()));
    update public.crm_tasks set cancelada_em = now()
     where oportunidade_id = new.id and feita_em is null and cancelada_em is null
       and not (o_que = new.proxima_acao and prazo = new.proxima_acao_em);
  end if;
  if tg_op = 'UPDATE' and new.fase is distinct from old.fase then
    insert into public.crm_activities (oportunidade_id, organizacao_id, tipo, nota, automatica)
      values (new.id, new.organizacao_id, 'nota', format('Fase: %s → %s', old.fase, new.fase), true);
    if new.fase = 'nao_avancar' then
      update public.crm_tasks set cancelada_em = now() where oportunidade_id = new.id and feita_em is null and cancelada_em is null
        and not (origem = 'regra:lembrar_12_meses');
    end if;
  end if;
  perform public.crm_refresh_org_state(new.organizacao_id);
  return null;
end $$;

create or replace function public.crm_refresh_org_state(org uuid)
returns void language plpgsql set search_path = '' as $$
declare novo text;
begin
  select case
    when o.nao_contactar_em is not null then 'nao_contactar'
    when exists (select 1 from public.crm_opportunities p where p.organizacao_id = o.id and p.fase = 'ativa') then 'parceiro_ativo'
    when exists (select 1 from public.crm_opportunities p where p.organizacao_id = o.id and p.fase not in ('nao_avancar')) then 'em_relacao'
    when exists (select 1 from public.crm_opportunities p where p.organizacao_id = o.id and p.teve_ativa) then 'ex_parceiro'
    else 'por_contactar' end
  into novo from public.crm_organizations o where o.id = org;
  update public.crm_organizations set estado = novo where id = org and estado is distinct from novo;
end $$;

drop trigger if exists crm_opps_ai on public.crm_opportunities;
create trigger crm_opps_ai after insert or update on public.crm_opportunities
  for each row execute function public.crm_opps_after();

create or replace function public.crm_opps_after_delete()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform public.crm_refresh_org_state(old.organizacao_id);
  return null;
end $$;
drop trigger if exists crm_opps_ad on public.crm_opportunities;
create trigger crm_opps_ad after delete on public.crm_opportunities
  for each row execute function public.crm_opps_after_delete();

-- Organização: o estado é calculado (só "Não contactar" se escreve, pela data)
create or replace function public.crm_orgs_before()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.marca_financeira then
    -- regra da Financinhas: bancos e marcas com produtos financeiros para crianças ficam em Não contactar
    new.nao_contactar_em := coalesce(new.nao_contactar_em, public.crm_today());
    if coalesce(new.notas, '') not like '%sem decisão do Elton%' then
      new.notas := coalesce(new.notas || E'\n', '') || 'sem decisão do Elton';
    end if;
  end if;
  if tg_op = 'UPDATE' and old.nao_contactar_em is not null and new.nao_contactar_em is null and not old.marca_financeira then
    raise exception 'Não contactar é definitivo.' using errcode = 'P0001';
  end if;
  new.estado := case
    when new.nao_contactar_em is not null then 'nao_contactar'
    when tg_op = 'INSERT' then 'por_contactar'
    when old.estado = 'nao_contactar' then 'por_contactar'
    else new.estado end;
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists crm_orgs_bi on public.crm_organizations;
create trigger crm_orgs_bi before insert or update on public.crm_organizations
  for each row execute function public.crm_orgs_before();

-- ─── Registar um contacto: atividade + regra + tarefa seguinte ──────────────
create or replace function public.crm_log_activity(
  p_oportunidade uuid,
  p_tipo text,
  p_resultado text default null,
  p_nota text default null,
  p_pessoa uuid default null,
  p_extra jsonb default '{}'::jsonb,
  p_ocorreu_em timestamptz default now(),
  p_substitui uuid default null
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  o public.crm_opportunities%rowtype;
  act uuid;
  hoje date := public.crm_today();
  v_tarefa text; v_prazo date; v_lembrete date; regra text;
  seguidas int; canais text; nova_fase text;
begin
  if not public.is_team_admin() then raise exception 'sem permissão' using errcode = '42501'; end if;
  select * into o from public.crm_opportunities where id = p_oportunidade for update;
  if not found then raise exception 'Oportunidade não encontrada.' using errcode = 'P0001'; end if;

  insert into public.crm_activities (oportunidade_id, organizacao_id, pessoa_id, tipo, resultado, nota, ocorreu_em, substitui)
    values (o.id, o.organizacao_id, p_pessoa, p_tipo, case when p_tipo = 'nota' then null else p_resultado end,
            left(p_nota, 500), p_ocorreu_em, p_substitui)
    returning id into act;

  regra := coalesce(p_resultado, case when p_tipo = 'reuniao' then 'reuniao' end);
  nova_fase := o.fase;

  if regra = 'sem_resposta' then
    select count(*) into seguidas from public.crm_activities a
     where a.oportunidade_id = o.id and a.resultado = 'sem_resposta'
       and not exists (select 1 from public.crm_activities s where s.substitui = a.id)
       and a.ocorreu_em > coalesce((select max(b.ocorreu_em) from public.crm_activities b where b.oportunidade_id = o.id
            and b.resultado is not null and b.resultado not in ('sem_resposta','devolvido')), '-infinity');
    if seguidas >= public.crm_prazo('sem_resposta_max') then
      update public.crm_opportunities set fase = 'em_pausa', voltar_em = (hoje + make_interval(months => public.crm_prazo('pausa_sem_resposta_meses')))::date
       where id = o.id;
      insert into public.crm_activities (oportunidade_id, organizacao_id, tipo, nota, automatica)
        values (o.id, o.organizacao_id, 'nota', format('%s contactos seguidos sem resposta: em pausa por %s meses.', seguidas, public.crm_prazo('pausa_sem_resposta_meses')), true);
      nova_fase := 'em_pausa';
      v_tarefa := 'Voltar a falar'; v_prazo := (hoje + make_interval(months => public.crm_prazo('pausa_sem_resposta_meses')))::date;
    else
      select string_agg(distinct c, ', ') into canais from unnest(array['mensagem','email','chamada']) c
       where c not in (select a.tipo from public.crm_activities a where a.oportunidade_id = o.id);
      v_tarefa := 'Novo contacto' || coalesce(' (outro canal: ' || split_part(canais, ', ', 1) || ')', '');
      v_prazo := public.crm_add_business_days(hoje, public.crm_prazo('sem_resposta'));
    end if;
  elsif regra = 'devolvido' then
    if p_pessoa is not null then update public.crm_people set estado = 'contacto_invalido' where id = p_pessoa; end if;
    v_tarefa := 'Procurar contacto'; v_prazo := public.crm_add_business_days(hoje, public.crm_prazo('contacto_invalido'));
  elsif regra = 'pessoa_saiu' then
    if p_pessoa is not null then update public.crm_people set estado = 'saiu' where id = p_pessoa; end if;
    v_tarefa := 'Identificar novo contacto'; v_prazo := public.crm_add_business_days(hoje, public.crm_prazo('pessoa_saiu'));
  elsif regra = 'interessada' then
    v_tarefa := 'Propor conversa'; v_prazo := public.crm_add_business_days(hoje, public.crm_prazo('interessada'));
  elsif regra = 'pediu_info' then
    v_tarefa := 'Enviar apresentação ou kit'; v_prazo := public.crm_add_business_days(hoje, public.crm_prazo('pediu_info'));
  elsif regra = 'reuniao_marcada' then
    v_prazo := coalesce((p_extra->>'data')::date, public.crm_add_business_days(hoje, 1));
    v_tarefa := 'Reunião'; v_lembrete := v_prazo - 1;
    if o.fase in ('identificada','em_contacto') then
      begin
        update public.crm_opportunities set fase = 'em_conversa' where id = o.id;
        nova_fase := 'em_conversa';
      exception when sqlstate 'P0001' then null;  -- sem resposta ainda: a fase fica
      end;
    end if;
  elsif regra = 'reuniao' then
    -- uma reunião sem passo seguinte combinado não muda a fase
    v_tarefa := 'Combinar o passo seguinte'; v_prazo := public.crm_add_business_days(hoje, 1);
  elsif regra = 'combinamos' then
    if coalesce(btrim(p_extra->>'combinado'), '') = '' or (p_extra->>'inicio_em') is null then
      raise exception 'Escrevam o que foi combinado e a data para começar.' using errcode = 'P0001';
    end if;
    v_prazo := (p_extra->>'inicio_em')::date; v_tarefa := 'Confirmar arranque';
    update public.crm_opportunities set combinado = p_extra->>'combinado', inicio_em = v_prazo,
      proxima_acao = v_tarefa, proxima_acao_em = v_prazo, fase = 'combinado' where id = o.id;
    nova_fase := 'combinado';
  elsif regra = 'publicou' then
    v_tarefa := 'Ver resultado (registos pelo código)'; v_prazo := hoje + public.crm_prazo('ver_resultado');
    if o.fase = 'combinado' and o.origin_code_id is not null then
      update public.crm_opportunities set fase = 'ativa', proxima_acao = v_tarefa, proxima_acao_em = v_prazo where id = o.id;
      nova_fase := 'ativa';
    end if;
  elsif regra = 'agora_nao' then
    v_prazo := coalesce((p_extra->>'voltar_em')::date, (hoje + make_interval(months => public.crm_prazo('agora_nao_meses')))::date);
    update public.crm_opportunities set fase = 'em_pausa', voltar_em = v_prazo where id = o.id;
    nova_fase := 'em_pausa'; v_tarefa := 'Voltar a falar';
  elsif regra = 'sem_interesse' then
    if coalesce(p_extra->>'motivo', '') = '' then raise exception 'Escolham o motivo.' using errcode = 'P0001'; end if;
    update public.crm_opportunities set fase = 'nao_avancar', motivo = p_extra->>'motivo',
      reativar_em = case when (p_extra->>'lembrar')::boolean and not o.reativada then (hoje + interval '12 months')::date end
     where id = o.id;
    nova_fase := 'nao_avancar';
    if (p_extra->>'lembrar')::boolean and not o.reativada then
      insert into public.crm_tasks (oportunidade_id, organizacao_id, o_que, prazo, origem, atividade_id, responsavel)
        values (o.id, o.organizacao_id, 'Voltar a tentar (12 meses)', (hoje + interval '12 months')::date, 'regra:lembrar_12_meses', act, auth.uid());
    end if;
  elsif regra = 'nao_contactar' then
    -- primeiro as oportunidades (Não avançar já não pede próxima ação), depois as tarefas
    update public.crm_opportunities set fase = 'nao_avancar', motivo = 'pediu_nao_contactar'
     where fase <> 'nao_avancar' and (case when p_pessoa is null then organizacao_id = o.organizacao_id else id = o.id end);
    if p_pessoa is not null then
      update public.crm_people set nao_contactar_em = hoje where id = p_pessoa;
      -- noutras oportunidades, a tarefa fica, mas sem esta pessoa
      update public.crm_tasks set pessoa_id = null
       where pessoa_id = p_pessoa and oportunidade_id is distinct from o.id and feita_em is null and cancelada_em is null;
    else
      update public.crm_organizations set nao_contactar_em = hoje where id = o.organizacao_id;
    end if;
    update public.crm_tasks set cancelada_em = now()
     where feita_em is null and cancelada_em is null
       and (oportunidade_id in (select x.id from public.crm_opportunities x where x.fase = 'nao_avancar'
              and (case when p_pessoa is null then x.organizacao_id = o.organizacao_id else x.id = o.id end))
            or (p_pessoa is null and organizacao_id = o.organizacao_id and oportunidade_id is null));
    nova_fase := 'nao_avancar';
  end if;

  -- A tarefa nova entra antes de fechar as abertas (nunca fica sem passo seguinte)
  if v_tarefa is not null and nova_fase <> 'nao_avancar' then
    if not exists (select 1 from public.crm_tasks t where t.oportunidade_id = o.id and t.feita_em is null and t.cancelada_em is null
                     and t.o_que = v_tarefa and t.prazo = v_prazo) then
      insert into public.crm_tasks (oportunidade_id, organizacao_id, pessoa_id, o_que, prazo, lembrete_em, origem, atividade_id, responsavel)
        values (o.id, o.organizacao_id, p_pessoa, v_tarefa, v_prazo, v_lembrete, 'regra:' || regra, act, coalesce(o.responsavel, auth.uid()));
    end if;
    update public.crm_tasks set feita_em = now()
     where oportunidade_id = o.id and feita_em is null and cancelada_em is null and not (o_que = v_tarefa and prazo = v_prazo);
  end if;

  return jsonb_build_object('atividade', act, 'fase', nova_fase, 'tarefa', v_tarefa, 'prazo', v_prazo);
end $$;
revoke all on function public.crm_log_activity(uuid, text, text, text, uuid, jsonb, timestamptz, uuid) from public, anon;
grant execute on function public.crm_log_activity(uuid, text, text, text, uuid, jsonb, timestamptz, uuid) to authenticated;

-- Fechar uma tarefa: com passo seguinte, se a oportunidade estiver aberta
create or replace function public.crm_complete_task(p_task uuid, p_next text default null, p_next_em date default null)
returns void language plpgsql security invoker set search_path = '' as $$
declare t public.crm_tasks%rowtype;
begin
  if not public.is_team_admin() then raise exception 'sem permissão' using errcode = '42501'; end if;
  select * into t from public.crm_tasks where id = p_task for update;
  if not found then raise exception 'Tarefa não encontrada.' using errcode = 'P0001'; end if;
  if p_next is not null and p_next_em is not null then
    insert into public.crm_tasks (oportunidade_id, organizacao_id, o_que, prazo, origem, responsavel)
      values (t.oportunidade_id, t.organizacao_id, p_next, p_next_em, 'manual', coalesce(t.responsavel, auth.uid()));
  end if;
  update public.crm_tasks set feita_em = now() where id = p_task;
end $$;
revoke all on function public.crm_complete_task(uuid, text, date) from public, anon;
grant execute on function public.crm_complete_task(uuid, text, date) to authenticated;

-- ─── Apagar pessoa (RGPD): apagamento real, um a um ─────────────────────────
create or replace function public.crm_delete_person(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_team_admin() then raise exception 'sem permissão' using errcode = '42501'; end if;
  perform set_config('crm.apagar_pessoa', '1', true);
  update public.crm_activities set pessoa_id = null, nota = '[apagado a pedido]' where pessoa_id = p_id;
  perform set_config('crm.apagar_pessoa', '0', true);
  update public.crm_tasks set cancelada_em = now() where pessoa_id = p_id and feita_em is null and cancelada_em is null;
  delete from public.crm_people where id = p_id;
end $$;
revoke all on function public.crm_delete_person(uuid) from public, anon;
grant execute on function public.crm_delete_person(uuid) to authenticated;

-- ─── Importação do Sheet (ensaio e confirmação) ─────────────────────────────
-- As linhas chegam com as chaves já traduzidas pelo cliente (src/lib/crm/importSheet.ts);
-- o servidor volta a validar tudo.
create or replace function public.crm_norm_nome(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(lower(public.forum_unaccent(btrim(coalesce(t, '')))), '\s+', ' ', 'g');
$$;
create or replace function public.crm_norm_link(t text) returns text language sql immutable set search_path = '' as $$
  select nullif(regexp_replace(regexp_replace(lower(btrim(coalesce(t, ''))), '^(https?://)?(www\.)?', ''), '/+$', ''), '');
$$;

create or replace function public.crm_import_check(r jsonb)
returns text language plpgsql stable set search_path = '' as $$
declare v text;
begin
  if coalesce(btrim(r->>'nome'), '') = '' then return 'sem nome'; end if;
  v := r->>'tipo';
  if v is not null and v not in ('comunidade_ensino_domestico','grupo_online','criadora_conteudo','associacao','escola_projeto_educativo',
      'literacia_financeira','media_podcast','parceiro_institucional','marca','pessoa') then return format('tipo "%s" não está na lista', v); end if;
  v := r->>'pais';
  if v is not null and v not in ('PT','BR','outro') then return format('país "%s" não está na lista (PT, BR, outro)', v); end if;
  v := r->>'canal';
  if v is not null and v not in ('instagram','facebook','whatsapp','youtube','site','email','presencial') then return format('canal "%s" não está na lista', v); end if;
  v := r->>'produto';
  if v is not null and v not in ('nexseed','financinhas','ambos') then return format('produto "%s" não está na lista (nexseed, financinhas, ambos)', v); end if;
  if r ? 'encaixe' and r->>'encaixe' is not null and (r->>'encaixe' !~ '^[1-3]$') then return format('encaixe "%s" fora de 1 a 3', r->>'encaixe'); end if;
  if r->>'prioridade' is not null and r->>'prioridade' not in ('A','B','C') then return format('prioridade "%s" fora de A/B/C', r->>'prioridade'); end if;
  if r->>'alcance' is not null and r->>'alcance' !~ '^\d{1,9}$' then return format('alcance "%s" não é um número', r->>'alcance'); end if;
  return null;
end $$;

create or replace function public.crm_import_preview(linhas jsonb)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare r jsonb; i int := 0; v_out jsonb := '[]'::jsonb; motivo text; dup text; vistos text[] := '{}'; chave text;
begin
  if not public.is_team_admin() then raise exception 'sem permissão' using errcode = '42501'; end if;
  if jsonb_typeof(linhas) <> 'array' or jsonb_array_length(linhas) > 2000 then raise exception 'Ficheiro inválido.' using errcode = 'P0001'; end if;
  for r in select * from jsonb_array_elements(linhas) loop
    i := i + 1;
    motivo := public.crm_import_check(r);
    chave := public.crm_norm_nome(r->>'nome') || '|' || coalesce(public.crm_norm_link(r->>'ligacao'), '');
    if motivo is not null then
      v_out := v_out || jsonb_build_object('linha', i, 'nome', r->>'nome', 'estado', 'recusada', 'motivo', motivo);
      continue;
    end if;
    select o.nome into dup from public.crm_organizations o
     where public.crm_norm_nome(o.nome) = public.crm_norm_nome(r->>'nome')
       and coalesce(public.crm_norm_link(o.ligacao), '') = coalesce(public.crm_norm_link(r->>'ligacao'), '')
     limit 1;
    if dup is not null then
      v_out := v_out || jsonb_build_object('linha', i, 'nome', r->>'nome', 'estado', 'duplicado', 'motivo', format('já existe: %s', dup));
    elsif chave = any(vistos) then
      v_out := v_out || jsonb_build_object('linha', i, 'nome', r->>'nome', 'estado', 'duplicado', 'motivo', 'repetida no ficheiro');
    else
      vistos := vistos || chave;
      v_out := v_out || jsonb_build_object('linha', i, 'nome', r->>'nome', 'estado', 'entra',
        'motivo', case when (r->>'nao_contactar')::boolean or (r->>'marca_financeira')::boolean then 'entra em Não contactar (marca financeira)' else null end);
    end if;
  end loop;
  return v_out;
end $$;
revoke all on function public.crm_import_preview(jsonb) from public, anon;
grant execute on function public.crm_import_preview(jsonb) to authenticated;

create or replace function public.crm_import_commit(linhas jsonb, lote uuid)
returns integer language plpgsql security invoker set search_path = '' as $$
declare p jsonb; r jsonb; n int := 0; idx int;
begin
  if not public.is_team_admin() then raise exception 'sem permissão' using errcode = '42501'; end if;
  if jsonb_array_length(linhas) > 50 then raise exception 'No máximo 50 linhas por lote.' using errcode = 'P0001'; end if;
  p := public.crm_import_preview(linhas);
  for idx in 0 .. jsonb_array_length(linhas) - 1 loop
    if p->idx->>'estado' <> 'entra' then continue; end if;
    r := linhas->idx;
    insert into public.crm_organizations (nome, tipo, pais, canal, ligacao, publico, alcance, alcance_data, produto, encaixe,
        prioridade, marca_financeira, nao_contactar_em, origem, notas, importado_em, importado_por, importado_lote)
    values (btrim(r->>'nome'), coalesce(r->>'tipo', 'comunidade_ensino_domestico'), r->>'pais', r->>'canal', nullif(btrim(r->>'ligacao'), ''),
        coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(r->'publico', '[]'::jsonb)) x
                  where x in ('ensino_domestico','afterschooling','financinhas')), '{}'),
        (r->>'alcance')::int, case when r->>'alcance' is not null then public.crm_today() end,
        r->>'produto', (r->>'encaixe')::smallint, r->>'prioridade',
        coalesce((r->>'marca_financeira')::boolean, false) or coalesce((r->>'nao_contactar')::boolean, false),
        case when coalesce((r->>'nao_contactar')::boolean, false) then public.crm_today() end,
        'sheet', left(r->>'notas', 4000), now(), auth.uid(), lote);
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.crm_import_commit(jsonb, uuid) from public, anon;
grant execute on function public.crm_import_commit(jsonb, uuid) to authenticated;

-- ─── Boletim: reservar a semana (só a primeira chamada devolve true) ─────────
create or replace function public.crm_digest_claim(p_semana date)
returns boolean language plpgsql security definer set search_path = '' as $$
declare ok boolean;
begin
  insert into public.crm_digest_runs (semana) values (p_semana) on conflict do nothing returning true into ok;
  return coalesce(ok, false);
end $$;
revoke all on function public.crm_digest_claim(date) from public, anon, authenticated;

-- Funções internas (SECURITY INVOKER, chamadas pelos gatilhos com a RLS de quem escreve): anon fora
revoke all on function public.crm_sync_next_action(uuid) from public, anon;
revoke all on function public.crm_refresh_org_state(uuid) from public, anon;
grant execute on function public.crm_sync_next_action(uuid) to authenticated;
grant execute on function public.crm_refresh_org_state(uuid) to authenticated;

-- ─── Agendamento do boletim (correr à parte, depois de publicar a função) ────
-- Usa os segredos do Vault do 033 (project_url, service_role_key). O pg_cron
-- trabalha em UTC: corre às 07:00 e às 08:00 UTC de segunda e a função só
-- envia quando em Lisboa são 08:00, uma vez por semana (crm_digest_claim).
--
-- select cron.schedule(
--   'crm-boletim-segunda',
--   '0 7,8 * * 1',
--   $$
--   select net.http_post(
--     url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/crm-weekly-digest',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
--     ),
--     body := '{}'::jsonb
--   );
--   $$
-- );
