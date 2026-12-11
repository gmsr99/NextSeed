-- I-56 · CRM da equipa: RLS, histórico imutável, regras de cada resultado,
-- critérios de fase, dias úteis com feriados, importação e boletim.
-- Dados fictícios (Comunidade Exemplo, @exemplo.invalid).
create or replace function pg_temp.como(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FALHOU: %', msg; end if; end $$;
-- Espera um erro com a mensagem dada (P0001) ao correr o SQL
create or replace function pg_temp.recusa(sql text, msg text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FALHOU: devia recusar com "%"', msg;
exception
  when raise_exception then
    if sqlerrm like 'FALHOU%' then raise; end if;
    if sqlerrm <> msg then raise exception 'FALHOU: mensagem "%" em vez de "%"', sqlerrm, msg; end if;
end $$;

do $$ begin if to_regclass('public.crm_organizations') is null then raise notice 'sem a 058: teste ignorado'; end if; end $$;

-- ─── Dias úteis e feriados ──────────────────────────────────────────────────
select pg_temp.check(public.crm_add_business_days('2026-12-24', 1) = '2026-12-28', '24 dez + 1 = 28 dez');
select pg_temp.check(public.crm_add_business_days('2026-11-30', 1) = '2026-12-02', '30 nov + 1 = 2 dez (1 dez)');
select pg_temp.check(public.crm_add_business_days('2026-12-07', 1) = '2026-12-09', '7 dez + 1 = 9 dez (8 dez)');
select pg_temp.check(public.crm_easter(2027) = '2027-03-28', 'Páscoa 2027');
select pg_temp.check(public.crm_is_holiday('2027-03-26'), 'Sexta-feira Santa 2027');
select pg_temp.check(public.crm_is_holiday('2027-05-27'), 'Corpo de Deus 2027');
select pg_temp.check(public.crm_add_business_days('2027-03-25', 1) = '2027-03-29', '25 mar 2027 + 1 salta a Sexta Santa e o fim de semana');
select pg_temp.check(public.crm_add_business_days('2027-05-26', 1) = '2027-05-28', '26 mai 2027 + 1 salta o Corpo de Deus');
select pg_temp.check(not public.crm_is_holiday('2027-02-09'), 'Carnaval não conta');

-- ─── Pessoas ────────────────────────────────────────────────────────────────
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-4000-8000-0000000e0190', 'e190@exemplo.invalid', '{"full_name":"Equipa Exemplo"}'),
  ('00000000-0000-4000-8000-0000000a0190', 'a190@exemplo.invalid', '{}');
insert into public.team_admins (user_id) values ('00000000-0000-4000-8000-0000000e0190');
delete from public.families where user_id = '00000000-0000-4000-8000-0000000e0190';
-- membro convidado da família A
insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000c0190', 'm190@exemplo.invalid');
delete from public.families where user_id = '00000000-0000-4000-8000-0000000c0190';
insert into public.family_members (family_id, user_id)
  select id, '00000000-0000-4000-8000-0000000c0190' from public.families where user_id = '00000000-0000-4000-8000-0000000a0190';

-- ─── A equipa cria uma organização e uma oportunidade ───────────────────────
select pg_temp.como('00000000-0000-4000-8000-0000000e0190');
-- Identificada sem contacto: recusa
insert into public.crm_organizations (id, nome, tipo) values ('00000000-0000-4000-8000-00000000f190', 'Comunidade Sem Canal', 'grupo_online');
select pg_temp.recusa($$insert into public.crm_opportunities (organizacao_id, proxima_acao, proxima_acao_em)
  values ('00000000-0000-4000-8000-00000000f190', 'Primeiro contacto', current_date + 1)$$, 'Falta um contacto: juntem uma pessoa ou a ligação do canal.');

insert into public.crm_organizations (id, nome, tipo, pais, canal, ligacao, produto)
  values ('00000000-0000-4000-8000-00000000a190', 'Comunidade Exemplo', 'comunidade_ensino_domestico', 'PT', 'instagram', 'https://instagram.com/exemplo', 'nexseed');
insert into public.crm_people (id, organizacao_id, nome, papel, contacto)
  values ('00000000-0000-4000-8000-00000000b190', '00000000-0000-4000-8000-00000000a190', 'Pessoa Exemplo', 'decide', 'pessoa@exemplo.invalid');
-- sem próxima ação: recusa
select pg_temp.recusa($$insert into public.crm_opportunities (organizacao_id) values ('00000000-0000-4000-8000-00000000a190')$$,
  'Falta a próxima ação e a data.');
insert into public.crm_opportunities (id, organizacao_id, proxima_acao, proxima_acao_em)
  values ('00000000-0000-4000-8000-00000000c190', '00000000-0000-4000-8000-00000000a190', 'Primeiro contacto', current_date + 1);
select pg_temp.check((select count(*) from public.crm_tasks where oportunidade_id = '00000000-0000-4000-8000-00000000c190' and feita_em is null) = 1,
  'a próxima ação escrita à mão vira tarefa');
select pg_temp.check((select estado from public.crm_organizations where id = '00000000-0000-4000-8000-00000000a190') = 'em_relacao', 'organização em relação');

-- Critérios
select pg_temp.recusa($$update public.crm_opportunities set fase = 'em_contacto' where id = '00000000-0000-4000-8000-00000000c190'$$,
  'Ainda não há nenhum contacto registado.');
select pg_temp.recusa($$update public.crm_opportunities set fase = 'ativa' where id = '00000000-0000-4000-8000-00000000c190'$$,
  'Uma parceria ativa precisa de um código de origem.');
select pg_temp.recusa($$update public.crm_opportunities set fase = 'em_pausa' where id = '00000000-0000-4000-8000-00000000c190'$$,
  'Digam quando voltamos a falar.');
select pg_temp.recusa($$update public.crm_opportunities set fase = 'nao_avancar' where id = '00000000-0000-4000-8000-00000000c190'$$,
  'Escolham o motivo.');
select pg_temp.recusa($$update public.crm_opportunities set fase = 'combinado' where id = '00000000-0000-4000-8000-00000000c190'$$,
  'Escrevam o que foi combinado e a data para começar.');

-- ─── Regras de cada resultado ───────────────────────────────────────────────
-- 1.ª sem resposta: tarefa a 5 dias úteis, a anterior fica feita
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000c190', 'mensagem', 'sem_resposta', null, '00000000-0000-4000-8000-00000000b190')->>'prazo')::date
  = public.crm_add_business_days(public.crm_today(), 5), 'sem resposta: 5 dias úteis');
select pg_temp.check((select count(*) from public.crm_tasks where oportunidade_id = '00000000-0000-4000-8000-00000000c190' and feita_em is null and cancelada_em is null) = 1,
  'só uma tarefa aberta');
select pg_temp.check((select proxima_acao from public.crm_opportunities where id = '00000000-0000-4000-8000-00000000c190') like 'Novo contacto%', 'próxima ação = a tarefa');
-- já há contacto: Em contacto passa
update public.crm_opportunities set fase = 'em_contacto' where id = '00000000-0000-4000-8000-00000000c190';
-- 2.ª e 3.ª: à 3.ª, Em pausa por 3 meses
select public.crm_log_activity('00000000-0000-4000-8000-00000000c190', 'email', 'sem_resposta');
select pg_temp.check((select fase from public.crm_opportunities where id = '00000000-0000-4000-8000-00000000c190') = 'em_contacto', '2.ª sem resposta: ainda em contacto');
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000c190', 'chamada', 'sem_resposta')->>'fase') = 'em_pausa', '3.ª sem resposta: em pausa');
select pg_temp.check((select voltar_em from public.crm_opportunities where id = '00000000-0000-4000-8000-00000000c190') = (public.crm_today() + interval '3 months')::date, 'pausa de 3 meses');

-- Interessada, pediu info, devolvido, pessoa saiu (noutra oportunidade)
insert into public.crm_opportunities (id, organizacao_id, tipo, proxima_acao, proxima_acao_em)
  values ('00000000-0000-4000-8000-00000000d190', '00000000-0000-4000-8000-00000000a190', 'media', 'Escrever', current_date + 2);
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'mensagem', 'interessada')->>'tarefa') = 'Propor conversa', 'interessada');
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'mensagem', 'pediu_info')->>'tarefa') = 'Enviar apresentação ou kit', 'pediu info');
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'email', 'devolvido', null, '00000000-0000-4000-8000-00000000b190')->>'tarefa') = 'Procurar contacto', 'devolvido');
select pg_temp.check((select estado from public.crm_people where id = '00000000-0000-4000-8000-00000000b190') = 'contacto_invalido', 'pessoa com contacto inválido');
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'email', 'pessoa_saiu', null, '00000000-0000-4000-8000-00000000b190')->>'tarefa') = 'Identificar novo contacto', 'pessoa saiu');
-- Uma reunião sem passo seguinte não muda a fase
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'reuniao', null, 'Conversa boa')->>'fase') = 'identificada', 'reunião sem passo seguinte não avança');
-- Reunião marcada: Em conversa, tarefa na data com lembrete na véspera
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'mensagem', 'reuniao_marcada', null, null, jsonb_build_object('data', current_date + 10))->>'fase') = 'em_conversa', 'reunião marcada');
select pg_temp.check((select lembrete_em from public.crm_tasks where oportunidade_id = '00000000-0000-4000-8000-00000000d190' and o_que = 'Reunião') = current_date + 9, 'lembrete na véspera');
-- Combinámos: Combinado com o texto e a data
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'reuniao', 'combinamos', null, null,
  jsonb_build_object('combinado', 'Publicação no Instagram', 'inicio_em', current_date + 14))->>'fase') = 'combinado', 'combinámos');
-- Publicou sem código: fica em Combinado; com código: Ativa
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'publicacao_deles', 'publicou', 'https://exemplo.invalid/post')->>'fase') = 'combinado', 'publicou sem código fica');
insert into public.referral_codes (id, code, channel) values ('00000000-0000-4000-8000-00000000e190', 'EXEMPLO190', 'parceiro');
update public.crm_opportunities set origin_code_id = '00000000-0000-4000-8000-00000000e190' where id = '00000000-0000-4000-8000-00000000d190';
select pg_temp.check((select crm_org_id from public.referral_codes where id = '00000000-0000-4000-8000-00000000e190') = '00000000-0000-4000-8000-00000000a190', 'o código fica ligado à organização');
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'publicacao_deles', 'publicou')->>'fase') = 'ativa', 'publicou com código: ativa');
select pg_temp.check((select estado from public.crm_organizations where id = '00000000-0000-4000-8000-00000000a190') = 'parceiro_ativo', 'parceiro ativo');
-- O mesmo código não pode ir para outra organização
insert into public.crm_organizations (id, nome, tipo, canal) values ('00000000-0000-4000-8000-00000001a190', 'Outra Exemplo', 'associacao', 'email');
select pg_temp.recusa($$insert into public.crm_opportunities (organizacao_id, origin_code_id, proxima_acao, proxima_acao_em)
  values ('00000000-0000-4000-8000-00000001a190', '00000000-0000-4000-8000-00000000e190', 'x', current_date + 1)$$, 'Este código já é de outra organização.');
-- Agora não e sem interesse (na outra organização)
insert into public.crm_opportunities (id, organizacao_id, proxima_acao, proxima_acao_em)
  values ('00000000-0000-4000-8000-00000002a190', '00000000-0000-4000-8000-00000001a190', 'Escrever', current_date + 1);
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000002a190', 'email', 'agora_nao')->>'fase') = 'em_pausa', 'agora não');
select pg_temp.recusa($$select public.crm_log_activity('00000000-0000-4000-8000-00000002a190', 'email', 'sem_interesse')$$, 'Escolham o motivo.');
select pg_temp.check((public.crm_log_activity('00000000-0000-4000-8000-00000002a190', 'email', 'sem_interesse', null, null,
  jsonb_build_object('motivo', 'sem_interesse', 'lembrar', true))->>'fase') = 'nao_avancar', 'sem interesse');
select pg_temp.check((select count(*) from public.crm_tasks where oportunidade_id = '00000000-0000-4000-8000-00000002a190' and origem = 'regra:lembrar_12_meses' and cancelada_em is null) = 1, 'lembrar a 12 meses');
-- Não contactar (organização): tarefas canceladas, oportunidades em Não avançar, definitivo
insert into public.crm_opportunities (id, organizacao_id, proxima_acao, proxima_acao_em)
  values ('00000000-0000-4000-8000-00000003a190', '00000000-0000-4000-8000-00000001a190', 'Tentar de novo', current_date + 3);
select public.crm_log_activity('00000000-0000-4000-8000-00000003a190', 'email', 'nao_contactar');
select pg_temp.check((select estado from public.crm_organizations where id = '00000000-0000-4000-8000-00000001a190') = 'nao_contactar', 'organização em não contactar');
select pg_temp.check(not exists (select 1 from public.crm_tasks t join public.crm_opportunities o on o.id = t.oportunidade_id
  where o.organizacao_id = '00000000-0000-4000-8000-00000001a190' and t.feita_em is null and t.cancelada_em is null), 'tarefas canceladas');
select pg_temp.recusa($$update public.crm_organizations set nao_contactar_em = null where id = '00000000-0000-4000-8000-00000001a190'$$, 'Não contactar é definitivo.');

-- Fechar a última tarefa sem passo seguinte: recusa
select pg_temp.recusa($$select public.crm_complete_task((select id from public.crm_tasks where oportunidade_id = '00000000-0000-4000-8000-00000000d190' and feita_em is null and cancelada_em is null limit 1))$$,
  'Falta o passo seguinte.');
select public.crm_complete_task((select id from public.crm_tasks where oportunidade_id = '00000000-0000-4000-8000-00000000d190' and feita_em is null and cancelada_em is null limit 1),
  'Ver números do código', current_date + 7);
select pg_temp.check((select proxima_acao from public.crm_opportunities where id = '00000000-0000-4000-8000-00000000d190') = 'Ver números do código', 'passo seguinte no mesmo gesto');

-- ─── Histórico imutável ─────────────────────────────────────────────────────
do $$ begin
  update public.crm_activities set nota = 'x';
  raise exception 'FALHOU: a equipa alterou o histórico';
exception when insufficient_privilege then null; end $$;
do $$ begin
  delete from public.crm_activities;
  raise exception 'FALHOU: a equipa apagou o histórico';
exception when insufficient_privilege then null; end $$;
select pg_temp.check((select count(*) from public.crm_activities where autor_nome = 'Equipa Exemplo') > 0, 'autor legível no histórico');
reset role;
-- nem a service role (aqui, o superutilizador) altera o histórico
select pg_temp.recusa($$update public.crm_activities set nota = 'x'$$, 'O histórico não se altera: registem um contacto novo que corrige este.');
select pg_temp.recusa($$delete from public.crm_activities$$, 'O histórico não se altera: registem um contacto novo que corrige este.');

-- Apagar pessoa: só ela sai do histórico
select pg_temp.como('00000000-0000-4000-8000-0000000e0190');
select public.crm_delete_person('00000000-0000-4000-8000-00000000b190');
select pg_temp.check(not exists (select 1 from public.crm_people where id = '00000000-0000-4000-8000-00000000b190'), 'pessoa apagada');
select pg_temp.check(not exists (select 1 from public.crm_activities where pessoa_id = '00000000-0000-4000-8000-00000000b190'), 'fora do histórico');
select pg_temp.check((select count(*) from public.crm_activities where nota = '[apagado a pedido]') >= 1, 'nota substituída');
reset role;
select pg_temp.recusa($$update public.crm_activities set nota = 'y'$$, 'O histórico não se altera: registem um contacto novo que corrige este.');

-- ─── Importação ─────────────────────────────────────────────────────────────
select pg_temp.como('00000000-0000-4000-8000-0000000e0190');
create temp table imp as select public.crm_import_preview($$[
  {"nome":"Associação Exemplo","tipo":"associacao","pais":"PT","canal":"site","ligacao":"https://www.exemplo.invalid/"},
  {"nome":"  associacao   exemplo ","tipo":"associacao","ligacao":"exemplo.invalid"},
  {"nome":"comunidade exemplo","ligacao":"instagram.com/exemplo/"},
  {"nome":"","tipo":"associacao"},
  {"nome":"Tipo Errado","tipo":"banco"},
  {"nome":"Encaixe Errado","encaixe":"5"},
  {"nome":"Marca Exemplo","tipo":"marca","nao_contactar":true,"marca_financeira":true}
]$$::jsonb) r;
select pg_temp.check((select r->0->>'estado' from imp) = 'entra', 'linha nova entra');
select pg_temp.check((select r->1->>'estado' from imp) = 'duplicado', 'acentos e espaços: duplicado no ficheiro');
select pg_temp.check((select r->2->>'estado' from imp) = 'duplicado' and (select r->2->>'motivo' from imp) like 'já existe: Comunidade Exemplo', 'duplicado de uma existente (ligação normalizada)');
select pg_temp.check((select r->3->>'motivo' from imp) = 'sem nome', 'sem nome');
select pg_temp.check((select r->4->>'motivo' from imp) like 'tipo "banco"%', 'tipo fora da lista');
select pg_temp.check((select r->5->>'motivo' from imp) like 'encaixe "5"%', 'encaixe fora');
select pg_temp.check((select r->6->>'motivo' from imp) like '%Não contactar%', 'marca financeira em não contactar');
select pg_temp.check(public.crm_import_commit((select jsonb_agg(x) from jsonb_array_elements($$[
  {"nome":"Associação Exemplo","tipo":"associacao","pais":"PT","canal":"site","ligacao":"https://www.exemplo.invalid/"},
  {"nome":"Marca Exemplo","tipo":"marca","nao_contactar":true,"marca_financeira":true}]$$::jsonb) x), '00000000-0000-4000-8000-0000000f0190') = 2, 'entram 2');
select pg_temp.check(public.crm_import_commit($$[{"nome":"Associação Exemplo","tipo":"associacao","ligacao":"https://www.exemplo.invalid/"}]$$::jsonb,
  '00000000-0000-4000-8000-0000000f0190') = 0, 'o mesmo lote não duplica');
select pg_temp.check((select estado from public.crm_organizations where nome = 'Marca Exemplo') = 'nao_contactar', 'marca importada em não contactar');
select pg_temp.check((select notas from public.crm_organizations where nome = 'Marca Exemplo') like '%sem decisão do Elton%', 'nota da marca financeira');
reset role;

-- ─── Boletim: só a primeira reserva da semana ───────────────────────────────
select pg_temp.check(public.crm_digest_claim('2026-12-14'), '1.ª reserva');
select pg_temp.check(not public.crm_digest_claim('2026-12-14'), '2.ª reserva recusada');

-- ─── RLS: família, membro convidado e anon não veem nada ────────────────────
do $$
declare t text; n int; quem uuid;
begin
  foreach quem in array array['00000000-0000-4000-8000-0000000a0190'::uuid, '00000000-0000-4000-8000-0000000c0190'::uuid] loop
    perform pg_temp.como(quem);
    foreach t in array array['crm_lists','crm_organizations','crm_people','crm_opportunities','crm_activities','crm_tasks','crm_digest_runs'] loop
      execute format('select count(*) from public.%I', t) into n;
      if n <> 0 then raise exception 'FALHOU: % vê % linhas de %', quem, n, t; end if;
    end loop;
    begin
      perform public.crm_log_activity('00000000-0000-4000-8000-00000000d190', 'nota');
      raise exception 'FALHOU: família registou no CRM';
    exception when insufficient_privilege then null; end;
    execute 'reset role';
  end loop;
end $$;
select pg_temp.check(not has_table_privilege('anon', 'public.crm_organizations', 'select'), 'anon lê o CRM');
select pg_temp.check(not has_function_privilege('anon', 'public.crm_log_activity(uuid, text, text, text, uuid, jsonb, timestamptz, uuid)', 'execute'), 'anon regista');
select pg_temp.check(not has_function_privilege('authenticated', 'public.crm_digest_claim(date)', 'execute'), 'só o servidor reserva o boletim');
