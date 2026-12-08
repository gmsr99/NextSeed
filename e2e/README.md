# Testes ponta a ponta

Correm a app local ligada à produção, com a **conta de demonstração** (família fictícia, crianças C1 e C2). Nunca com contas de famílias reais.

```
E2E_EMAIL=teste.automatico@nexseed.pt \
E2E_PASSWORD="$(security find-generic-password -s nexseed-demo-password -w)" \
npx playwright test
```

Precisam de `.env.local` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (públicas). Sem as variáveis `E2E_*`, os testes são ignorados (é o caso do CI).

## Espaços NexSeed / Financinhas (I-45)

Três contas fictícias, todas na Keychain ou criadas pelos scripts (nunca contas reais):

| Conta | Para quê | Como se prepara |
|---|---|---|
| `teste.automatico@nexseed.pt` | perfis A a D (`espacos.spec.ts`); no fim fica só NexSeed, com a Financinhas da família desligada | os próprios testes repõem |
| `teste.arranque@nexseed.pt` (`nexseed-demo2-password`) | os caminhos do arranque (`arranque.spec.ts`) | `node scripts/e2e-repor-arranque.mjs` (os testes chamam-no) |
| `teste.convite@nexseed.pt` | aceitar um convite e escolher o espaço (`convite.spec.ts`), na família da conta de demonstração | `scripts/e2e-convite.mjs`, chamado pelo teste; não envia emails |
| (família de demonstração, as duas contas acima) | o lembrete de domingo na produção (`scripts/e2e-lembrete.mjs`): responsável só Financinhas com membro NexSeed → "enviado (1)"; ninguém com a NexSeed → "só Financinhas" | o próprio script repõe as escolhas; envia um email de teste ao membro fictício |

```
E2E_EMAIL=teste.automatico@nexseed.pt \
E2E_PASSWORD="$(security find-generic-password -s nexseed-demo-password -w)" \
E2E_ARRANQUE_EMAIL=teste.arranque@nexseed.pt \
E2E_ARRANQUE_PASSWORD="$(security find-generic-password -s nexseed-demo2-password -w)" \
npx playwright test
```

Os scripts usam a chave do Supabase da Keychain (`nexseed-supabase-token`) e só tocam nestas contas.

**Equipa (`equipa.spec.ts`):** a conta de demonstração não é da equipa e não deve passar a ser (veria o feedback real das famílias). O teste simula no browser a resposta de `team_admins`; a RLS no servidor não muda.

## Programa de arranque (I-51, `programa.spec.ts`)

O teste cria uma inscrição de teste no programa **só na família fictícia da conta de demonstração** (`node scripts/e2e-programa.mjs aberta|prazo`) e apaga-a no fim (`apagar`), com as respostas de teste. Precisa da migração 051 na produção. Não toca em nenhuma outra família.

## Pagamentos (I-04, `planos.spec.ts`)

Com a faturação desligada, o cartão "Plano e pagamento" e `/planos` só aparecem à equipa (simulada no browser, como em `equipa.spec.ts`). Nada é cobrado.

## Motor do Safari

`E2E_BROWSER=webkit` corre os testes no WebKit do Playwright (`npx playwright install webkit`). Nota de 8 dez 2026: neste Mac (macOS 26) o WebKit do Playwright não consegue clicar em nada (o `html` "interceta" todos os cliques, até no separador do login), embora a página responda bem; é um problema da ferramenta. O Safari testa-se no iPhone.

## Agenda na Google Calendar (I-52, `agenda-google.spec.ts`)

Cria um endereço da agenda para o adulto da conta de demonstração, lê o `.ics` sem login, confirma o 404 com um token errado e depois de "Desligar". No fim, `node scripts/e2e-agenda.mjs` apaga os endereços de teste desta conta. Precisa da migração 052 e da função `calendar-feed` na produção.

## Só Financinhas (`so-financinhas.spec.ts`) e público (`publico.spec.ts`)

`so-financinhas` troca a conta de demonstração para "só Financinhas", confirma que Planos, Programa e Agenda na Google não aparecem a uma família (e que à equipa abrem no espaço dela) e repõe a conta no fim. `publico` não faz login: corre em qualquer browser e contra o site publicado (`E2E_BASE_URL=https://nexseed.pt`).

## WebKit no CI

O job `e2e-webkit` do GitHub (só no `main`) corre o `publico.spec.ts` no WebKit contra nexseed.pt. Com os segredos `E2E_EMAIL` e `E2E_PASSWORD` (conta de demonstração) no repositório, corre também `planos.spec.ts` e `espacos.spec.ts`. Os testes que precisam da Keychain (`programa`, `agenda-google`) saltam no CI.
