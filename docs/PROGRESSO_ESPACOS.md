# Progresso · I-45 separação de espaços (5 dez 2026)

## Fase 0 · Levantamento
- [x] main atualizado; CLAUDE.md, BACKLOG (E11) e estado lidos; FIN_13 não está no repositório (spec = mensagem de 5 dez)
- [x] Mapa: rotas (`App.tsx`), menu (`AppSidebar`), `FINANCINHAS_FOR_ALL` (`lib/financinhas/access`), pontes (Planeador I-21, Relatórios I-22, email P-42, manual), onboarding, convites (043), emails, export
- [x] Produção: 8 famílias, 1 membro convidado, 1 família com Financinhas usada; próxima migração 047
- [x] Spec `docs/specs/I-45_separacao_espacos.md`

## Fase 1 · Dados, hook, definições, pontes
- [x] Migração 047 (testada localmente duas vezes, reversão, testes RLS)
- [x] `useSpaces` (contexto único) e remoção de `FINANCINHAS_FOR_ALL`
- [x] Definições › "O que uso na app"
- [x] Pontes condicionais: menu, Planeador, Relatórios, PDF do email, manual
- [x] Aplicada em produção e verificada: 1 família ligada, 7 desligadas; 9 adultos com linha (2 com as duas, 7 só NexSeed)
- [x] Testes: lógica (`spaces.test.ts`), RLS (`050_espacos`), e2e perfis A e B

## Fase 2 · Layouts, guardas, entrada, seletor
- [ ] Layout Financinhas (marca própria) e seletor de espaço
- [ ] Guardas de rota com redirecionamento e mensagem
- [ ] Entrada no espaço preferido (`last_space`)

## Fase 3 · Onboarding e convites
- [ ] "O que quer usar?" e caminho só-Financinhas
- [ ] Onboarding da NexSeed em falta quando é ativada mais tarde
- [ ] Convite: escolha de espaços

## Fase 4 · Emails e export
- [ ] `send-weekly-plan` e `send-sunday-reminder` só para quem tem a NexSeed
- [ ] `export-family-data` com os campos novos
- [ ] Funções publicadas

## Fase 5 · Manual, ajuda, polimento
- [ ] Manual separado por espaço e "Como escolher o que vejo na app"
- [ ] Ajuda "i" nos elementos novos
- [ ] Relatório da manhã
