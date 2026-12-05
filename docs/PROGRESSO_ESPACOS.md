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
- [x] Layout Financinhas (marca própria) e seletor de espaço
- [x] Guardas de rota com redirecionamento e mensagem
- [x] Entrada no espaço preferido (`last_space`)
- [x] Cor principal da Financinhas em todo o espaço (também janelas e avisos)
- [x] Testes e2e perfis A a D (conta de demonstração); a fase 1 confirmada em nexseed.pt

## Fase 3 · Onboarding e convites
- [x] "O que querem usar?" (NexSeed, Financinhas, as duas) e caminho só-Financinhas (nome da família, crianças, entra na Financinhas)
- [x] Onboarding da NexSeed em falta quando é ativada mais tarde (`/onboarding?completar=nexseed`: só os passos que faltam)
- [x] Convite: escolha de espaços depois de aceitar
- [x] Conta de demonstração do arranque (`teste.arranque@nexseed.pt`, `scripts/e2e-repor-arranque.mjs`) e e2e dos três caminhos + "juntar a NexSeed depois"
- [x] Corrigido de passagem: a ajuda "i" aberta pelo rato não fechava ao primeiro Escape (InfoTip)

## Fase 4 · Emails e export
- [x] `send-weekly-plan` e `send-sunday-reminder` só para quem tem a NexSeed (regra única em `supabase/functions/_shared/spaces.ts`, igual à da app; testes em `emailSpaces.test.ts`)
- [x] `export-family-data` com os campos novos (`user_spaces`; `families.financinhas_enabled` já vinha)
- [x] Links dos emails: o plano não tem links; o lembrete abre o Planeador (só vai a quem tem a NexSeed) e as Definições (comum); boas-vindas e convite abrem o arranque e o convite (comuns), onde se escolhe o espaço
- [ ] Funções publicadas

## Fase 5 · Manual, ajuda, polimento
- [ ] Manual separado por espaço e "Como escolher o que vejo na app"
- [ ] Ajuda "i" nos elementos novos
- [ ] Relatório da manhã
