# I-04 · Stripe pronto a ligar, sem cobrar nada

Pedido do Elton (missão da noite 1, 8 dez 2026). Decisões de negócio já tomadas (não se reabrem aqui): dois planos, Comunidade (grátis) e Família (pago); o Família escala pelo número de crianças; programa de arranque com 50 % durante 3 meses; quem cancela nunca perde dados.

## Problema
No dia do pré-lançamento, ligar os pagamentos tem de demorar 30 minutos e não pode pedir código novo. Hoje a app não sabe o que é um plano, não fala com o Stripe e não tem onde guardar subscrições.

## Proposta
Tudo construído e testado, **desligado** atrás de `app_config.billing_enabled = false`. Enquanto a flag estiver desligada:
- todas as famílias têm tudo (as funções `family_plan()` e `has_feature()` devolvem "familia");
- só a equipa (`team_admins`) vê o cartão "Plano e pagamento" (Definições) e a página `/planos`;
- `billing-checkout` só aceita pedidos da equipa.

### Peças
1. **Matriz de funcionalidades** num só ficheiro, `src/lib/billing/plans.ts` (PROVISÓRIA; a final chega na noite 3 e muda só este ficheiro e a linha `free_features` de `app_config`, ver "Matriz no servidor").
2. **Base de dados (migração 050)**: `app_config` (linha única: `billing_enabled`, `free_features`), `billing_customers`, `subscriptions`, `billing_events`; funções `family_plan()` e `has_feature(text)`.
3. **Edge functions**: `billing-checkout`, `billing-portal`, `billing-prices` (todas `verify_jwt=true`) e `stripe-webhook` (**exceção ao `verify_jwt`**, ver abaixo).
4. **Configuração como código**: `scripts/stripe/setup.mjs` cria ou atualiza, em modo teste, produtos, preços (`lookup_key`), o cupão `ARRANQUE50` e o Customer Portal. Os valores em euros vêm de `stripe.config.local.json` (fora do git); no repositório só `stripe.config.example.json` com zeros.
5. **Ecrãs**: cartão "Plano e pagamento" em Definições, página `/planos`, hook `useEntitlements()` e componente `<FeatureGate>` (com a flag desligada não faz nada).
6. **Faturas**: `supabase/functions/_shared/invoicing.ts` com `issueInvoice()` que hoje não faz nada (Q-22).
7. **Lista para o dia de ligar**: `docs/STRIPE_LIGAR.md`.

### Regras de negócio no código
- Escalão do Família = número de crianças com perfil, **sem** as do 5.º e do 6.º ano; 1, 2 ou 3+ (teto 3). Família sem crianças que contem paga o escalão 1.
- Preços por `lookup_key`: `familia_{1|2|3}_{mensal|anual}`. Os ecrãs mostram o que o Stripe devolve.
- Programa de arranque: cupão `ARRANQUE50` (50 %, 3 meses), só no mensal, só com inscrição ativa no programa (I-51) e enquanto houver vaga (20 subscrições com o cupão).
- Cancelar (subscrição `deleted`, `canceled`, `unpaid`, `incomplete_expired`) → a família volta ao Comunidade. **Nada se apaga**: o webhook só escreve nas tabelas de faturação. A exportação continua sempre aberta (`exportar_dados` é grátis).
- Estados que contam como Família: `active`, `trialing`, `past_due` (dá tempo para resolver o cartão).

### Exceção ao `verify_jwt` (consciente)
`stripe-webhook` publica-se com `--no-verify-jwt` porque o Stripe não envia login. A proteção é a assinatura `Stripe-Signature` (HMAC-SHA256 com `STRIPE_WEBHOOK_SECRET`, tolerância de 5 minutos), verificada **antes** de ler o corpo como JSON. Tudo o que falha recebe `400` com corpo genérico. Idempotente por `stripe_event_id` (único em `billing_events`). Registado também em `CLAUDE.md` › Convenções › Edge functions.

### Matriz no servidor
A matriz manda no cliente (`plans.ts`). No servidor, `has_feature()` precisa de saber o que é grátis: lê `app_config.free_features`, preenchida pela migração com a lista provisória. Um teste (`billingPlans.test.ts`) compara as duas listas e falha se divergirem. Quando a matriz final chegar: mudar `plans.ts` e correr o `update` indicado em `docs/STRIPE_LIGAR.md` (não é dado de famílias, é configuração).

## Critérios de aceitação
- Com `billing_enabled = false`: nenhuma família vê ecrãs de pagamento; `family_plan()` devolve "familia" a todos; `<FeatureGate>` não esconde nada; `billing-checkout` recusa quem não é da equipa.
- RLS: a família lê só as suas linhas de `billing_customers` e `subscriptions`; ninguém escreve a partir do browser (só o service role); a equipa lê tudo; `anon` não lê nada; `billing_events` só a equipa lê.
- Webhook: assinatura errada → 400; evento repetido → ignorado (200); cancelamento → Comunidade, sem apagar dados.
- `setup.mjs` corre duas vezes sem criar duplicados; recusa chaves live sem `--live`.
- Nenhum valor em euros, chave ou segredo no repositório.

## Impacto técnico
- BD: migração `050_billing.sql`, reversão `supabase/rollback/050_billing.sql`, testes `supabase/tests/080_billing.test.sql`.
- Edge functions novas: 4. Partilhado: `_shared/billing.ts` (escalão, preços, mapeamento de eventos), `_shared/stripeSignature.ts`, `_shared/invoicing.ts`.
- Front: `src/lib/billing/plans.ts`, `src/hooks/useEntitlements.ts`, `src/components/billing/*`, `src/pages/Planos.tsx`.
- `export-family-data`: passa a incluir `billing_customers` e `subscriptions` (só da família). `delete-family-account`: cancela a subscrição no Stripe (se houver chave) antes de apagar; as linhas caem em cascata com a família.
- Sem biblioteca nova no frontend (redireciona para o Checkout). `npm:stripe` só nas edge functions.

## Riscos RGPD
- Dados novos: identificador de cliente Stripe, estado da subscrição, escalão (número de crianças, não quem são). Nenhum dado de criança vai para o Stripe: só o email do responsável (o Checkout pede-o para o recibo) e `family_id` em metadados.
- O Stripe passa a ser subcontratante: DPA do Stripe a aceitar e a referir no doc 04 e na Política de Privacidade antes de ligar (ver `docs/STRIPE_LIGAR.md`).
- Faturas: os recibos do Stripe podem não valer como fatura certificada em Portugal (hipótese a validar, Q-22).

## Esforço
L (código), mas o dia de ligar é S (30 minutos, sem código).

## Fora do âmbito
Mudar de escalão a meio (o Customer Portal fica sem troca de plano na v1; ao juntar uma criança, a equipa ajusta), IVA por país, faturação certificada (Q-22), preços no site público.
