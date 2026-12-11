-- Reversão da 058 (I-56). As tabelas crm_* têm dados da equipa (contactos de
-- parceiros): apagá-las precisa de OK explícito do Elton. Aqui só se desligam
-- os gatilhos e o agendamento; os dados ficam.
begin;
select cron.unschedule('crm-boletim-segunda') where exists (select 1 from cron.job where jobname = 'crm-boletim-segunda');
drop trigger if exists crm_opps_bi on public.crm_opportunities;
drop trigger if exists crm_opps_ai on public.crm_opportunities;
drop trigger if exists crm_opps_ad on public.crm_opportunities;
drop trigger if exists crm_tasks_sync on public.crm_tasks;
drop trigger if exists crm_orgs_bi on public.crm_organizations;
alter table public.referral_codes drop constraint if exists referral_codes_crm_org_fk;
commit;
