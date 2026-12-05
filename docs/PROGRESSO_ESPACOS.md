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
- [x] Funções publicadas a partir do `main` (`verify_jwt=true`) e testadas na produção com a conta de demonstração: plano enviado (200); lembrete "enviado" com só NexSeed e "só Financinhas" com só Financinhas; exportação com `user_spaces`

## Fase 5 · Manual, ajuda, polimento
- [x] Manual separado por espaço (cada secção é da NexSeed, da Financinhas ou comum) e entrada "Como escolher o que vejo na app"; a frase das Missões que citava a Financinhas deixou de o fazer
- [x] Ajuda "i" nos elementos novos (escolha no arranque e no convite, "O que uso na app", seletor)
- [x] Definições: lembrete de domingo, Tradição da família e preferências da Agenda escondidos a quem usa só a Financinhas
- [x] Quem usa as duas vê as páginas da Financinhas no espaço dela (marca e menu próprios); as páginas comuns ficam no último espaço usado
- [x] Corrida corrigida: guardar o último espaço já não repõe uma escolha antiga de espaços
- [x] Teste ponta a ponta do convite com escolha de espaço (`convite.spec.ts`, convidado fictício, sem emails); a página do convite já não fica parada se a escolha não carregar
- [x] Relatório da manhã (`docs/RELATORIO_ESPACOS_2026-12-05.md`)

## Fase 6 · Revisão (5 dez)
- [x] 1 · Páginas da equipa em qualquer espaço, só para a equipa (`TEAM_ROUTES`, `routeSpace(…, { teamAdmin })`, `shellFor`); entrada "Equipa" no espaço Financinhas (computador e telemóvel); `useCurrentShell()` dado pelos invólucros; testes em `spaces.test.ts` e `e2e/equipa.spec.ts` (a resposta de `team_admins` é simulada no browser, para a conta de demonstração não ganhar acesso ao feedback real)
- [x] 2 · Crianças mínima no espaço Financinhas: só nome, data de nascimento e ano escolar, editar e eliminar; editar grava só esses campos (`childUpdate`, `lib/childProfile.ts`); o aviso de eliminar sai da cascata real da base de dados (16 tabelas apagadas, 6 da Financinhas; 2 ficam sem a criança), com um teste que falha se faltar alguma; `useCurrentShell()` na página; testes de componente nos dois espaços e `e2e/criancas-espacos.spec.ts`. De passagem: a lista de anos ao editar passa a ser a do CHECK (antes faltavam os três anos do pré-escolar)
- [x] 3 · Lembrete de domingo para o responsável e os membros que usam a NexSeed (`nexseedRecipients`, `_shared/spaces.ts`), num só email por família e domingo; mantém preferência, plano, pausa, envio único e hora de Lisboa; ninguém com a NexSeed → "só Financinhas" no resultado e no registo da função; o link das Definições serve a membros (o cartão do lembrete aparece a todos os adultos com a NexSeed e a RLS é por família); texto do cartão atualizado; testes em `emailSpaces.test.ts`
- [x] 4 · Ajuda e visitas guiadas no espaço Financinhas: `helpSlugFor(pathname, shell)` (Crianças e Definições → "Família, conta e privacidade"; o resto → Financinhas; nunca "Como começar"); o menu de ajuda flutuante não oferece visitas da NexSeed nesse invólucro; as visitas não arrancam sozinhas nele (`useShellForRoute`, para quem está fora do AppLayout) e nenhuma arranca a quem não usa a NexSeed; testes em `helpRoutesShell.test.ts`, `TourOverlay.test.tsx` e `e2e/criancas-espacos.spec.ts`
