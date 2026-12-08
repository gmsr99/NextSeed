-- 050 — Faturação com o Stripe, pronta a ligar e DESLIGADA (I-04, 8 dez 2026)
--
--   app_config         linha única de configuração da app:
--                        billing_enabled  false → ninguém paga, todos têm tudo
--                        free_features    o que o plano Comunidade inclui
--                                         (espelho de src/lib/billing/plans.ts;
--                                         um teste compara as duas listas)
--   billing_customers  família ↔ cliente no Stripe
--   subscriptions      estado da subscrição de cada família (escrito só pelo
--                      webhook, com o service role)
--   billing_events     registo dos eventos do Stripe; stripe_event_id único
--                      garante que um evento repetido não é tratado duas vezes
--
--   family_plan()      'familia' ou 'comunidade' para a família de quem pede;
--                      'familia' para todos enquanto billing_enabled = false
--   has_feature(text)  true se a família pode usar a funcionalidade
--
-- RLS: a família lê só as suas linhas; escrita só pelo service role; a equipa
-- (team_admins) lê tudo; anon nada. billing_events só a equipa lê.
-- Apagar a conta: as linhas caem em cascata com a família. Cancelar nunca
-- apaga nada: a família volta ao Comunidade.
-- Não apaga nem altera dados existentes. Idempotente.
-- Reverter: supabase/rollback/050_billing.sql

-- ─── 1. Configuração ─────────────────────────────────────────────────────────
create table if not exists public.app_config (
  id boolean primary key default true check (id),
  billing_enabled boolean not null default false,
  free_features text[] not null default array[]::text[],
  updated_at timestamptz not null default now()
);
-- Matriz PROVISÓRIA (noite 1). A final muda plans.ts e esta lista.
insert into public.app_config (id, billing_enabled, free_features)
values (true, false, array['forum', 'agenda_comunidade', 'agenda_familia', 'para_ti', 'diario', 'exportar_dados', 'plano_experiencia'])
on conflict (id) do nothing;
alter table public.app_config enable row level security;
drop policy if exists app_config_read on public.app_config;
create policy app_config_read on public.app_config for select to authenticated using (true);
revoke all on public.app_config from anon;
revoke insert, update, delete on public.app_config from authenticated;

-- ─── 2. Clientes e subscrições ───────────────────────────────────────────────
create table if not exists public.billing_customers (
  family_id uuid primary key references public.families(id) on delete cascade,
  stripe_customer_id text not null unique check (stripe_customer_id ~ '^cus_[A-Za-z0-9]+$'),
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  stripe_subscription_id text not null unique check (stripe_subscription_id ~ '^sub_[A-Za-z0-9]+$'),
  status text not null check (status in ('incomplete', 'incomplete_expired', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'paused')),
  price_lookup_key text check (price_lookup_key is null or price_lookup_key ~ '^familia_[1-3]_(mensal|anual)$'),
  tier smallint check (tier is null or tier between 1 and 3),
  "interval" text check ("interval" is null or "interval" in ('month', 'year')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  coupon text,
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_family_status_idx on public.subscriptions (family_id, status);
create index if not exists subscriptions_coupon_idx on public.subscriptions (coupon) where coupon is not null;

create table if not exists public.billing_events (
  id uuid primary key default gen_random_uuid(),
  stripe_event_id text not null unique,
  type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  error text
);
create index if not exists billing_events_received_idx on public.billing_events (received_at desc);

alter table public.billing_customers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_events enable row level security;

drop policy if exists billing_customers_read on public.billing_customers;
create policy billing_customers_read on public.billing_customers for select to authenticated
  using (family_id = (select public.my_family_id()) or (select public.is_team_admin()));
drop policy if exists subscriptions_read on public.subscriptions;
create policy subscriptions_read on public.subscriptions for select to authenticated
  using (family_id = (select public.my_family_id()) or (select public.is_team_admin()));
drop policy if exists billing_events_read on public.billing_events;
create policy billing_events_read on public.billing_events for select to authenticated
  using ((select public.is_team_admin()));

-- Escrita só pelo service role (que ignora a RLS); o browser nunca escreve
revoke all on public.billing_customers, public.subscriptions, public.billing_events from anon;
revoke insert, update, delete on public.billing_customers, public.subscriptions, public.billing_events from authenticated;

-- ─── 3. Plano e funcionalidades ──────────────────────────────────────────────
create or replace function public.family_plan()
  returns text
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select case
    when (select auth.uid()) is null then 'comunidade'
    when not coalesce((select billing_enabled from public.app_config where id), false) then 'familia'
    when exists (
      select 1 from public.subscriptions s
      where s.family_id = public.my_family_id()
        and s.status in ('active', 'trialing', 'past_due')
    ) then 'familia'
    else 'comunidade'
  end;
$function$;
revoke execute on function public.family_plan() from public, anon;
grant execute on function public.family_plan() to authenticated, service_role;

create or replace function public.has_feature(p_feature text)
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
as $function$
  select (select auth.uid()) is not null
     and (public.family_plan() = 'familia'
          or p_feature = any(coalesce((select free_features from public.app_config where id), array[]::text[])));
$function$;
revoke execute on function public.has_feature(text) from public, anon;
grant execute on function public.has_feature(text) to authenticated, service_role;
