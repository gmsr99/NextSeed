# Relatório da noite 1 · 8 para 9 de dezembro de 2026

## Resumo para o Elton

1. As três missões estão publicadas em nexseed.pt e na base de dados: pagamentos (I-04), programa de arranque (I-51) e agenda na Google Calendar (I-52).
2. **Nada é cobrado.** Os pagamentos estão construídos e desligados; as famílias continuam com tudo e não veem nada de novo.
3. Na tua conta (equipa) aparecem três coisas novas: o cartão "Plano e pagamento" em Definições (e a página /planos), "Programa de arranque" no menu, e "Ver na Google Calendar" na Agenda e em Definições.
4. Os preços aparecem como "Preço por definir": falta a **chave de teste do Stripe** no Mac (pede ao Gil, ou cria-a no Stripe em modo teste). Com ela, corro o script e o Checkout fica pronto a experimentar.
5. Antes de cobrar a sério: o **contabilista** tem de dizer que programa emite as faturas (nova pergunta Q-22) e o **jurista** tem de ver o Stripe e a agenda no doc 04. A lista do dia de ligar está em `docs/STRIPE_LIGAR.md`.
6. O programa de arranque já funciona: quando uma família entrar com o cupão, o cartão "Como correu este mês?" aparece no Início nos últimos 5 dias de cada mês. Até lá, a equipa inscreve à mão.
7. A agenda na Google Calendar está só para a equipa: experimenta (V-163) e, se gostares, digo-te a linha para abrir a todas as famílias.
8. Os testes para ti estão em baixo (V-159 a V-164), prontos a colar no Doc "Testes NexSeed".
9. Ficou a meio: o teste no Safari (a ferramenta automática não funciona neste Mac; testa tu no iPhone) e o token da Vercel (dá erro 403: pede um novo ao Gil).
10. A matriz do que é grátis e do que é pago é **provisória**; a final da noite 3 muda só um ficheiro.

---

## a) O que foi feito, por ID

### I-04 · Stripe pronto a ligar, sem cobrar nada
- Spec: `docs/specs/I-04_stripe.md`. Lista do dia: `docs/STRIPE_LIGAR.md`.
- **Matriz** provisória num só ficheiro, `src/lib/billing/plans.ts` (14 chaves; grátis: fórum, agendas da família e da comunidade, Para ti, Diário, exportar, um plano de experiência; pago: plano semanal, rumo, portefólio, relatórios, Financinhas, agenda na Google, fotos no Diário acima de um limite configurável). Escalão pelas crianças (1, 2, 3+), sem 5.º e 6.º ano.
- **BD (050)**: `app_config` (`billing_enabled = false`, `free_features`), `billing_customers`, `subscriptions`, `billing_events`; `family_plan()` e `has_feature()` (SECURITY DEFINER, `search_path` fixo, sem EXECUTE para anon) devolvem "familia" a todos enquanto estiver desligado.
- **Edge functions**: `billing-checkout` (só o responsável; escalão calculado no servidor; preço por `lookup_key`; cupão `ARRANQUE50` só no mensal, com inscrição ativa e vaga), `billing-portal`, `billing-prices` (cache de 5 min), `stripe-webhook` (exceção ao `verify_jwt`: assinatura verificada antes de tudo, 400 genérico, idempotente; trata os 6 eventos pedidos; cancelar → Comunidade sem apagar nada). Recusam chaves live sem `STRIPE_LIVE_OK=sim`.
- `_shared/invoicing.ts` com `issueInvoice()` vazio (Q-22). `scripts/stripe/setup.mjs` idempotente (só teste sem `--live`; valores em `stripe.config.local.json`, fora do git).
- Ecrãs só para a equipa: cartão "Plano e pagamento", página `/planos`; `useEntitlements()` e `<FeatureGate>` deixam tudo aberto.
- Exportação inclui as tabelas novas (só da família); apagar a conta cancela a subscrição no Stripe antes.

### I-51 · Programa de arranque e feedback mensal (ARR-01)
- Spec: `docs/specs/I-51_programa_arranque.md`.
- **BD (051)**: `program_enrollments`, `program_feedback` (estrutura validada na BD; uma resposta por ronda; só depois de a ronda abrir).
- Cartão no Início, por baixo do Hoje, nos últimos 5 dias de cada mês (3 rondas); mensagem do prazo uma vez; textos e perguntas exatamente como pedidos, com o motor de feedback e o `SurveyDialog` (ganhou escala 0–10, máximo de escolhas, obrigatórias, mínimo de caracteres, nota própria e erro visível sem rede ou com sessão expirada).
- Página da equipa `/equipa/programa`: código `P-XXXXXX`, entrada, mês, estado de cada ronda, respostas, resumo (médias das perguntas 1 e 3, contagem da 2, respostas abertas), CSV sem nomes nem emails, aviso "Retirar cupão no Stripe" até "Feito", paginação, inscrição à mão.
- O webhook do Stripe (I-04) cria a inscrição quando chega uma subscrição paga com o cupão.

### I-52 · Agenda da família na Google Calendar
- Spec: `docs/specs/I-52_agenda_google.md`; fase 2 só especificada em `docs/specs/I-52_fase2.md`.
- **BD (052)**: `calendar_feeds` (só o hash do token; um ativo por adulto; desligar é para sempre), `app_config.calendar_sync_open = false`, `calendar_feed_hit` (60 pedidos/hora por token; quem sai da família perde o acesso).
- **Edge function** `calendar-feed` (segunda exceção ao `verify_jwt`): 404 genérico, limites por token e por IP, sem cookies da função.
- Gerador iCalendar próprio (`_shared/ics.ts`): CRLF, linhas dobradas a 75 octetos, `VTIMEZONE` Europe/Lisbon, dias inteiros com fim exclusivo, `RRULE` semanal, `UID` estáveis. Iniciais das crianças por omissão; sem notas.
- Cartão "Ver na Google Calendar" na Agenda e em Definições, com "Copiar", "Abrir na Google Calendar", a nota das horas, os interruptores e "Desligar".
- RGPD: nota para o doc 04, linha para a Política e pergunta para o jurista (Q-04) em `docs/SYNC_GOOGLE_DOCS.md`.

### Outros
- `scripts/secret-scan.mjs`: procura segredos e emails nas linhas acrescentadas (o gitleaks não está instalado). Passou sem alertas em todos os merges.
- `E2E_BROWSER=webkit` no `playwright.config.ts`.
- IDs: I-51, I-52, Q-22, V-159 a V-164 e migrações 050 a 052 estavam livres como previsto; não houve trocas.

## b) Migrações aplicadas e edge functions publicadas

Todas a partir do `main`, cada uma ensaiada em `begin; … rollback;` e depois aplicada em `begin; … commit;`; testadas antes com `npm run db:test` (aplicadas duas vezes, e também aplicar → reverter → aplicar). Depois de cada uma: `db:snapshot` e `db:types`.

| Migração | Aplicada | Verificado na produção |
|---|---|---|
| 050 faturação | 8 dez | RLS ligada nas 4 tabelas, só políticas de leitura, anon sem acesso, funções com `search_path` fixo e sem EXECUTE para anon, `billing_enabled = false` |
| 051 programa de arranque | 8 dez | RLS ligada, políticas por operação, anon sem acesso, código da família igual ao do browser |
| 052 agenda | 8 dez | RLS ligada, sem DELETE nem mudança do hash a partir do browser, `calendar_feed_hit` só para o service role, `calendar_sync_open = false` |

| Edge function | `verify_jwt` | Teste na produção |
|---|---|---|
| `billing-checkout` | sim | sem login 401; conta de demonstração 403 "Os pagamentos ainda não estão disponíveis." |
| `billing-portal` | sim | conta de demonstração 403 |
| `billing-prices` | sim | `configured: false` (sem chave) |
| `stripe-webhook` | **não** (exceção) | sem assinatura, assinatura errada e GET → 400 |
| `calendar-feed` | **não** (exceção) | sem token e token inventado → 404; endereço real → 200 `text/calendar`, lido sem erros, sem nomes; depois de desligar → 404 |
| `export-family-data` | sim | inclui as tabelas novas, vazias para a conta de demonstração |
| `delete-family-account` | sim | publicada (cancela a subscrição no Stripe antes de apagar); não testada a apagar uma conta (só `deno check`) |

Inscrições e endereços de teste da conta de demonstração foram apagados no fim de cada teste (produção: 0 inscrições, 0 respostas).

## c) O que ficou bloqueado ou a meio

| O quê | Motivo | Quem desbloqueia |
|---|---|---|
| Experimentar o Checkout e o Portal em modo teste | Falta a chave `nexseed-stripe-test-key` na Keychain; sem ela o `setup.mjs` não corre e os preços dizem "Preço por definir". Tudo o resto foi testado com o Stripe simulado | Elton ou Gil (criar a chave restrita de teste no Stripe e guardá-la na Keychain) |
| Faturas certificadas | Q-22: que programa emite as faturas e em nome de quem | Contabilista (e Elton) |
| Ligar os pagamentos | DPA do Stripe, doc 04 e Política de Privacidade; conta Stripe em nome de quem fatura | Jurista e Elton (lista em `docs/STRIPE_LIGAR.md`) |
| Matriz final (grátis/pago) | Provisória; a final chega na noite 3 | Elton e Andrea |
| Abrir a agenda na Google às famílias | Espera pelo teste do Elton (V-163) e pela pergunta ao jurista (Q-04) | Elton (e jurista) |
| Testes no Safari (WebKit) | O WebKit do Playwright neste Mac (macOS 26) não consegue clicar em nada, nem no login; a página responde bem. Problema da ferramenta | Elton testa no iPhone; Gil pode tentar outra versão do Playwright |
| Token da Vercel | Dá 403; confirmei a produção pelos ficheiros publicados em nexseed.pt | Gil (criar um token novo) |
| Testes de "só Financinhas" | Os cartões novos de Definições estão no bloco da NexSeed e as páginas novas são comuns ou da equipa, mas não corri o e2e com a conta só-Financinhas | Fica para a próxima sessão |
| `delete-family-account` | Os 6 erros de tipos do `deno check` já existiam no `main` (padrão do tipo `Admin`); a função publica e funciona. A parte nova (cancelar no Stripe) não foi exercitada | Próxima sessão (corrigir os tipos) |

Situações-limite cobertas pelos testes: família sem crianças e com 4 (escalão), pré-escolar e 6.º ano, membro convidado e responsável (RLS das três tabelas novas, nas quatro operações, mais anon, outra família e equipa), textos com acentos, apóstrofos e emoji (formulário, `.ics`, CSV), sem rede e sessão expirada (mensagens no formulário e nos pagamentos), telemóvel 375 px e computador, Chromium.

## d) Testes para o Elton (para colar no Doc "Testes NexSeed")

Conta do Elton (equipa). Se a app instalada não mostrar as novidades, fecha-a e volta a abrir.

- V-159 · Definições · Ver o cartão "Plano e pagamento" · Diz "Só a equipa vê este cartão. Os pagamentos ainda não estão ligados: nada é cobrado." e "Hoje todas as famílias têm tudo, sem custos."; numa conta de família normal o cartão não aparece (I-04)
- V-160 · nexseed.pt/planos · Abrir a página; trocar entre Mensal e Anual · Dois planos, Comunidade (grátis) e Família, cada um com o que inclui; no Família, o escalão pelas crianças ("2 crianças") e "Preço por definir" até haver a chave de teste do Stripe; no fim, "Cancelas quando quiseres. Os teus registos ficam sempre contigo." Numa conta normal, /planos volta ao Início (I-04)
- V-161 · Menu › Programa de arranque · Abrir a página · "Resumo por ronda" com as três rondas, a lista "Famílias no programa" (vazia), "Exportar CSV" e "Inscrever uma família à mão"; famílias só pelo código P-XXXXXX. Numa conta normal, a entrada não aparece (I-51)
- V-162 · Início (antes, pede-me no chat "inscreve a minha família no programa, para teste") · Tocar em "Responder agora" e responder às 5 perguntas · O cartão "Como correu este mês?" aparece por baixo do Hoje; a pergunta 2 deixa escolher só 2; a 4 pede pelo menos 10 caracteres e tem a nota "Não escrevas nomes nem dados das crianças…"; no fim, "Obrigado. Lemos tudo. O preço do programa mantém-se no próximo mês." e o cartão desaparece (I-51)
- V-163 · Agenda › Minha família (no computador) · Descer até "Ver na Google Calendar"; "Criar endereço"; "Abrir na Google Calendar"; aceitar · A Google Calendar mostra "NexSeed · Agenda da família" com os eventos; as crianças só pela inicial (ex.: "C. · Natação"); a Google pode demorar algumas horas a atualizar (I-52)
- V-164 · Agenda › Ver na Google Calendar · Tocar em "Desligar"; no dia seguinte, ver a Google Calendar · O cartão volta a "Criar endereço" e a Google deixa de receber novidades. Ligar "Mostrar os nomes das crianças" pede confirmação e explica que os nomes ficam também na conta Google (I-52)
- (Safari) · iPhone, nexseed.pt · Repetir V-159, V-160 e V-163 no Safari · Igual ao computador; nada sai do ecrã para o lado (I-04, I-52)

## e) Registo de proveniência do código (linhas para o Sheet)

Coautoria IA: `Claude Opus 5.5`; sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`; Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`; Data de aprovação `2026-12-08`.

| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-08 | `a90385c` | I-04 Stripe pronto a ligar, sem cobrar nada | I-04 (docs/specs/I-04_stripe.md) | feat |
| 2026-12-08 | `637ee94` | I-04 spec, lista para ligar o Stripe e exceção ao verify_jwt | I-04 | docs |
| 2026-12-08 | `f8a6d29` | Testes ponta a ponta também no motor do Safari | I-04 | chore |
| 2026-12-08 | `2372296` | Merge: I-04, Stripe pronto a ligar | I-04 | merge |
| 2026-12-08 | `b264f90` | I-04 no backlog, SYNC, estado e esquema | I-04 | docs |
| 2026-12-08 | `57cf23b` | Merge: I-04 no backlog, SYNC, estado e esquema | I-04 | merge |
| 2026-12-08 | `4657ea5` | I-51 programa de arranque e feedback mensal | I-51 (docs/specs/I-51_programa_arranque.md) | feat |
| 2026-12-08 | `49c23ad` | I-51 spec, migração 051 no CLAUDE.md e e2e | I-51 | docs |
| 2026-12-08 | `38a703d` | Merge: I-51, programa de arranque | I-51 | merge |
| 2026-12-08 | `e0a99d7` | I-51 no backlog, SYNC, estado e esquema | I-51 | docs |
| 2026-12-08 | `234aada` | Merge: I-51 no backlog, SYNC, estado e esquema | I-51 | merge |
| 2026-12-08 | `d2417b4` | I-52 agenda da família na Google Calendar | I-52 (docs/specs/I-52_agenda_google.md) | feat |
| 2026-12-08 | `81167a5` | I-52 spec (fases 1 e 2), exceção calendar-feed | I-52 | docs |
| 2026-12-08 | `fbb60d1` | Merge: I-52, agenda na Google Calendar | I-52 | merge |
| 2026-12-08 | `8b95085` | I-52 no backlog, SYNC (jurista, doc 04, Política), estado e esquema; teste do cookie | I-52 | docs |
| 2026-12-08 | `85b4c2f` | Merge: I-52 no backlog, SYNC, estado e esquema | I-52 | merge |

O commit deste relatório e o seu merge entram no SYNC seguinte.
