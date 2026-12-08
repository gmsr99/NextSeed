-- Reverte a 050 (faturação). ⚠️ Apaga clientes, subscrições e eventos do
-- Stripe guardados na app: só com OK explícito e backup, se já houver
-- famílias a pagar. Enquanto billing_enabled = false, as tabelas estão vazias.
begin;
drop function if exists public.has_feature(text);
drop function if exists public.family_plan();
drop table if exists public.billing_events;
drop table if exists public.subscriptions;
drop table if exists public.billing_customers;
drop table if exists public.app_config;
commit;
