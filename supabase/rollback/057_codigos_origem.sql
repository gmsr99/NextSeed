-- Reversão da 057 (I-57). A coluna families.signup_source fica (tem dados das
-- famílias: apagá-la precisa de OK explícito do Elton).
begin;
drop trigger if exists families_signup_source_ins on public.families;
drop trigger if exists families_signup_source_upd on public.families;
drop function if exists public.families_set_signup_source();
drop function if exists public.families_keep_signup_source();
drop function if exists public.origin_code_stats(uuid[], timestamptz);
-- referral_codes só tem dados da equipa; apagar a tabela também precisa de OK
commit;
