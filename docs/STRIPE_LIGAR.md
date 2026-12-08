# Ligar os pagamentos (Stripe): a lista do dia

Para o dia do pré-lançamento. Tudo o que é código já está feito e publicado (I-04, 8 dez 2026): só falta configurar e ligar. Conta com 30 minutos, depois de os passos 1 a 3 estarem tratados (esses levam dias, não minutos: começar antes).

Quem faz: o Elton (passos 1 a 3 e 9), com o Claude ou o Gil ao lado para os passos técnicos (4 a 8).

## Antes do dia (com tempo)

**1. A conta do Stripe em nome de quem fatura.** A conta tem de estar em nome da entidade que vende (empresa ou empresário em nome individual), com o NIF e o IBAN dessa entidade. Não usar uma conta pessoal. O Stripe pede documentos e pode demorar alguns dias a verificar.

**2. Faturas.** Em Portugal, o recibo do Stripe pode não valer como fatura certificada (pergunta Q-22). Antes de cobrar, decidir com o contabilista que programa emite as faturas e em nome de quem. Sem isso, não ligar.

**3. Proteção de dados.** Aceitar o acordo de tratamento de dados do Stripe (DPA, nas definições da conta). Acrescentar o Stripe à lista de subcontratantes no doc 04 e à Política de Privacidade (o que vai para o Stripe: o email do responsável e um identificador da família; nunca dados das crianças).

## No dia

**4. Chaves live na Keychain.** No Mac:
```
security add-generic-password -U -a "$USER" -s nexseed-stripe-live-key -w '<sk_live_…>'
```
Nunca colar a chave no chat, em ficheiros ou em commits.

**5. Valores dos preços.** Copiar `stripe.config.example.json` para `stripe.config.local.json` (fica fora do git) e pôr os 6 valores em cêntimos, com IVA incluído. Correr:
```
node scripts/stripe/setup.mjs --live --dry-run   # ver o que vai fazer
node scripts/stripe/setup.mjs --live             # fazer
```
Cria o produto, os 6 preços (`familia_1_mensal` … `familia_3_anual`), o cupão `ARRANQUE50` e o Customer Portal. Pode correr-se outra vez sem criar duplicados.

**6. O endpoint do webhook.** No Stripe (modo live) › Developers › Webhooks › Add endpoint:
- URL: `https://lqznbdfgyeikeepxgeoo.supabase.co/functions/v1/stripe-webhook`
- Eventos: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`
- Copiar o "Signing secret" (`whsec_…`).

**7. Os segredos no Supabase** (a partir do `main`, com o token da Keychain):
```
export SUPABASE_ACCESS_TOKEN=$(security find-generic-password -s nexseed-supabase-token -w)
npx supabase secrets set --project-ref lqznbdfgyeikeepxgeoo \
  STRIPE_SECRET_KEY="$(security find-generic-password -s nexseed-stripe-live-key -w)" \
  STRIPE_LIVE_OK=sim \
  STRIPE_WEBHOOK_SECRET='<whsec_…>' \
  SITE_URL=https://nexseed.pt
```
`STRIPE_LIVE_OK=sim` é a trava: sem ela, as funções recusam chaves live.

**8. A matriz final.** Se a matriz de funcionalidades mudou (noite 3), confirmar que `src/lib/billing/plans.ts` está no `main` e acertar a lista do servidor (é configuração, não são dados de famílias):
```sql
update public.app_config set free_features = array['forum', 'agenda_comunidade', …], updated_at = now() where id;
```
O teste `billingPlans.test.ts` mostra a lista certa.

**9. Ligar.** Só depois de 1 a 8:
```sql
update public.app_config set billing_enabled = true, updated_at = now() where id;
```
A partir daqui, as famílias veem "Plano e pagamento" em Definições e a página `/planos`, e quem não tiver subscrição passa ao Comunidade (sem perder nada).

## Confirmar (com dinheiro real)

10. Com a conta do Elton: Definições › Plano e pagamento › Escolher plano › Escolher o Família › pagar com um cartão real.
11. Voltar à app: o cartão diz "Plano atual: Família" e a data de renovação. No Stripe, o webhook mostra os eventos com resposta 200.
12. "Gerir pagamento" abre o Customer Portal. Cancelar a subscrição e fazer o **reembolso** no Stripe (Payments › o pagamento › Refund).
13. No fim do período (ou ao cancelar já, no Stripe), o cartão volta a "Comunidade". O Diário, o portefólio e a exportação continuam lá.

## Se correr mal

Desligar é uma linha: `update public.app_config set billing_enabled = false where id;` Todas as famílias voltam a ter tudo e os ecrãs de pagamento desaparecem. Nenhum dado se perde. As subscrições no Stripe continuam: pausar ou reembolsar lá.
