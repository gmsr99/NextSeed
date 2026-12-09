# NexSeed — Ponto de situação
**Atualizado:** 10 de dezembro de 2026, noite 3 (I-55: navegação essencial atrás da flag nav_v2, só a equipa; I-04: matriz final e retenção em ensaio, migração 055; I-58: arranque curto atrás de onboarding_v2 e semana de experiência, migração 056; testes de equipa no Supabase local do CI). Antes, 9 de dezembro de 2026, noite 2 (I-54: Para ti com rascunho/revisto e Caixa de ferramentas; I-47 fase B: pesquisa e proteção no Fórum, migração 054 aplicada, Fórum ainda fechado; I-53: feedback da Financinhas, migração 053 aplicada; pendentes da noite 1: só Financinhas testado, apagar conta com o Stripe simulado, job WebKit no CI). Antes, 8 de dezembro de 2026, noite (I-52: agenda na Google Calendar, só a equipa; migração 052 aplicada; função `calendar-feed` publicada). Antes, no mesmo dia (I-51: programa de arranque, migração 051 aplicada, cartão no Início e página da equipa). Antes, no mesmo dia (I-04: Stripe pronto a ligar e desligado; migração 050 aplicada; funções `billing-checkout`, `billing-portal`, `billing-prices`, `stripe-webhook`, `export-family-data` e `delete-family-account` publicadas). Antes, 8 de dezembro de 2026 (P-49: áreas do pré-escolar; R-18: nova atividade para várias crianças). Antes, 8 de dezembro de 2026 (P-48 publicado: em Manuais, "Como seguem este livro?" passa a duas opções claras, "A NexSeed marca o ritmo" e "Vocês marcam o ritmo", sem mudar a lógica nem os dados; sem migrações nem funções. Antes, P-47 publicado: o plano da semana mostra "Manuais desta semana" com as páginas ou a lição de cada manual, feito pela app a partir do rumo e guardado com o plano em `weekly_content._manuais`, no Planeador, no "Ver o dia" e no guia em PDF; sem migrações nem funções. Antes, T-24 e T-25 publicados: num manual sem páginas, o tema onde vão fica guardado com o manual, também quando é o 1.º, e a janela volta a mostrá-lo ao reabrir; num índice com páginas só em algumas linhas, a janela usa o tema; mudar só o nome do manual já não apaga as marcas do "Já demos"; nas Missões do Mundo, "N missões encontradas"; sem migrações nem funções). Antes, 5 de dezembro de 2026 (I-49 e I-50 publicados: o interruptor "Personagens preferidas pelo nome" passa a estar disponível para qualquer família, desligado por defeito, e com ele ligado o prompt deixa de pedir personagens originais; os slides do prompt da apresentação deixam de ter título (texto corrido e, às vezes, uma frase em destaque); sem migrações nem funções. Antes, migrações 048 e 049 aplicadas na produção; a fotografia do esquema para os testes de BD passa a carregar funções fora de ordem e a ter as permissões exatas da produção, incluindo por coluna (antes, nos testes, anon e authenticated tinham mais permissões do que na produção); a verificação do GitHub, que falhou no merge 7c1fd03, volta a passar. Antes, I-48 publicado: novo logótipo da Financinhas, mealheiro com uma moeda a branco num círculo verde-azulado, em vez da moeda cor de laranja com rebento; a Financinhas sai da barra lateral da NexSeed e entra-se só pelo interruptor do topo; sem migrações nem funções. Antes, P-46 fase 4 publicada: cobertura das Aprendizagens Essenciais na vista Áreas, fechada por omissão e só com o que já foi tocado, reutilizando o relatório de Crianças, sem chamar a IA; "A família" → Áreas abre a última criança escolhida; sem migrações nem funções. Antes, I-45, revisão de 5 dez, publicada: páginas da equipa em qualquer espaço só para a equipa, com a entrada "Equipa" no espaço Financinhas; Crianças mínima no espaço Financinhas sem apagar os campos da NexSeed, com o aviso de eliminar tirado da cascata real; lembrete de domingo para o responsável e os membros que usam a NexSeed, função `send-sunday-reminder` publicada a 5 dez e testada na produção com a família de demonstração; ajuda e visitas guiadas certas no espaço Financinhas; link `node_modules` tirado do repositório; sem migrações. Antes, I-47, Fórum fase A publicado no main a 5 dez, escondido; migração 049 por aplicar: ver a secção "Fórum". Antes, T-22, publicado a 5 dez: a app já não mostra "Sem acesso à família" enquanto a família carrega nem quando a rede falha; quando há uma versão nova, recarrega sozinha em vez de mostrar "Failed to fetch dynamically imported module"; sem migrações nem funções. Antes, I-45, correção: o email de boas-vindas sai depois da escolha do arranque e fala da NexSeed, da Financinhas ou das duas, uma só vez; função `send-welcome-email` publicada a 5 dez. Antes, P-46, Rumo do ano e Áreas de Aprendizagem num só separador, fases 1 a 3 publicadas a 5 dez: separador único com vistas Calendário e Áreas, faixa do ritmo, painel por conteúdo, visita guiada, manual e contador de aberturas; relatório em `docs/RELATORIO_RUMO_2026-12-05.md`; sem migrações nem funções. Antes, I-45, separação NexSeed / Financinhas, fases 1 a 5 publicadas; migração 047 aplicada; funções `send-weekly-plan`, `send-sunday-reminder` e `export-family-data` publicadas a 5 dez (emails da NexSeed só para quem a usa; exportação com as escolhas); manual por espaço; relatório em `docs/RELATORIO_ESPACOS_2026-12-05.md`. Fases 1 a 3: definições "O que uso na app", espaço Financinhas próprio com seletor e guardas, arranque com escolha e caminho só-Financinhas, escolha ao aceitar convite; ver `docs/PROGRESSO_ESPACOS.md`). Antes: 3 de dezembro de 2026, ao fim do dia (relatório completo em `docs/IMPLEMENTATION_REPORT.md`): migrações 043 a 046 aplicadas (convite sem família própria, índices e RLS, quota de IA, limite de envios, títulos do plano num só pedido); funções `generate-weekly-plan`, `send-weekly-plan`, `invite-family-member` e `delete-family-account` publicadas; publicados P-35, P-36, P-37, P-39, P-41 a P-45, R-16, R-17, T-02 a T-04, T-16 a T-20, Agenda Minha família e melhorias da Tradição (abertura a todos atrás de interruptor); site a publicar de novo (B-11). Antes: 3 de dezembro de 2026 (migração 043 aplicada: quem entra por convite fica na família do convite, T-16; convite da Tradição da família dado à F-01 e à família do Elton; merge `4984c5a` a 2 dez: lembrete de domingo corrigido e função `send-sunday-reminder` publicada, T-15; ajuda `InfoTip` nos ecrãs das missões, que ainda não chegou a nexseed.pt porque a Vercel não publicou, B-11). A 1 de dezembro (produção: migrações 036 a 041 aplicadas; funções `analyze-curriculum-coverage`, `export-family-data`, `send-sunday-reminder` e `send-weekly-plan` publicadas; lembrete de domingo agendado). A 30 de novembro de 2026 (publicados: Rumo do ano com "Já demos" nos manuais e marcação das matérias do currículo, P-34; lição seguinte sem partes que repetiam, P-33; janela "A nossa semana" sem cortes, P-32). A 29 de novembro, à noite (publicados: correções do Financinhas T-14, I-36, I-37, I-38, I-40; caminho de títulos das Missões até janeiro, ponte do I-29). De manhã (publicados: Missões do Mundo sem pontos nem prémios, I-29 versão mínima; escola opcional na ficha, Q-06). Antes, 28 de novembro de 2026 (publicados: kit do Financinhas com o desenho original, I-30; importação do histórico do Financinhas lê o ficheiro do arquivo, V-42). Antes, 27 de novembro de 2026 (publicados: mapa da criança v2, "Mostrar à criança" e perguntas orientadoras; R-13, R-14, P-31). Antes, no mesmo dia (publicada a Agenda da comunidade, I-03a 1B: separador "Perto de nós", à espera da migração 041). Antes, 26 de novembro de 2026 (publicados: blocos fixos no Planeador, Diário a partir do plano, várias áreas por atividade (precisa da 039), guardar plano regenerado (V-31; versões voltam com a 040) e atividades em A semana; Agenda sem eventos inventados, só o calendário da família (I-03a, 1A)). Versão anterior: 12 de novembro de 2026 (auditoria ao código de 4 nov)

O que falta fazer está em `BACKLOG.md`. Este ficheiro descreve o que **existe**.

## Erros de entrada em português (T-27, 9 dez)
- `src/lib/authErrors.ts` traduz os erros do Supabase Auth em Entrar e Criar conta (limite de emails, conta existente, password errada, email por confirmar, password fraca, sem rede). Sem migração.
- ⚠️ Os emails de confirmação de conta ainda saem pelo serviço de testes do Supabase (~2 por hora para o projeto todo). Falta ligar o SMTP do Resend (B-13, Gil).

## Navegação essencial (I-55, 10 dez; só a equipa)
- Flag `nav_v2`: `NAV_V2_FAMILIAS = false` em `src/lib/navV2.ts`; a equipa vê a nova e pode voltar à antiga em Definições. Cinco entradas (Hoje, Semana, Ano, Registo, Comunidade) e Para ti; barra inferior no telemóvel; menu do perfil; separadores em Registo, Ideias para a semana e Comunidade; atalhos `/semana`, `/ano`, `/registo`, `/comunidade`, `/hoje`; `/digital-literacy` leva às Ideias para a semana (só com a flag). Visita de boas-vindas e secção do manual próprias, só com a flag. Nada apagado.
- Para todos: a saudação do Início já não repete "família"; os botões flutuantes sobem acima da barra quando ela existe.

## Matriz final e retenção em ensaio (I-04, 10 dez)
- Migração 055 aplicada a 10 dez de 2026: `app_config.free_features` com a matriz final; `app_config.retention_enabled = false`; `retention_candidates()` (só a equipa). Página `/equipa/retencao` (ensaio: sem emails nem apagar). Etiqueta "Família" e pontos de conversão prontos e desligados com a faturação.

## Arranque curto e semana de experiência (I-58, 10 dez)
- Flag `onboarding_v2`: equipa e contas `@exemplo.invalid`; as famílias têm o arranque de sempre. Três ecrãs e o plano gerado logo (`/weekly-planner?primeiro=1`); convites para afinar.
- Migração 056 aplicada a 10 dez de 2026: `family_trials`, `trial_take`, `family_plan` com os 7 dias de experiência (só com a faturação ligada), `funnel_metrics`. `generate-weekly-plan` publicada com o teto no servidor; `export-family-data` com `family_trials`. Página `/equipa/funil`.

## Testes com o papel de equipa (10 dez)
- Job `e2e-equipa` no CI: Supabase local (Docker) com a estrutura da produção e utilizadores fictícios (equipa e família) criados em cada execução. Cobre o Fórum (RLS real), as páginas da equipa e a navegação nova. A fotografia do esquema passou a incluir extensões, configurações de pesquisa e colunas calculadas.

## Fórum, fase B (I-47, 9 dez; o Fórum continua fechado às famílias)
- Migração 054 aplicada a 9 dez de 2026: extensões `unaccent` e `pg_trgm` (esquema `extensions`), configuração `public.pt_unaccent`, colunas `search_tsv` geradas e índices GIN em `forum_topics` e `forum_posts`, `forum_search` e `forum_similar` (SECURITY INVOKER: RLS do Fórum), `forum_unread_count_for` (só service role). Verificado: pesquisa sem acentos, sem acesso para anon, `forum_config.aberto = false`.
- Ecrãs: caixa "Procurar no Fórum" com excerto e paginação; "Já se falou disto?" ao escrever o título; aviso do nome da criança (no browser, `src/lib/childNameGuard.ts`) com "Trocar pela idade"; filtro de região e concelho em Perto de nós; concelho opcional ao abrir conversa; linha de novidades no Início.
- Função `send-sunday-reminder` publicada a 9 dez com a linha do Fórum (só com novidades e Fórum aberto ou equipa). Não foi chamada ao vivo (enviaria um email).
- Sementeira (`supabase/seeds/049_forum_sementeira.sql`) completa e pronta; não corrida.

## "Para ti" pronto a crescer (I-54, 9 dez)
- Conteúdo em `src/content/para-ti/` (tipos, palavras, um ficheiro por percurso). Estado `rascunho`/`revisto` em cada palavra, percurso e leitura: as famílias só veem o revisto; a equipa vê o rascunho com a etiqueta. Caixa de ferramentas em `/para-ti/caixa-de-ferramentas`. Calendário das palavras por semana (as 8 atuais nas mesmas semanas de antes). 5 percursos novos em rascunho, sem leituras. Guia: `docs/conteudos/para-ti-guia.md`. Sem migração.

## Feedback da Financinhas (I-53, 9 dez)
- Migração 053 aplicada a 9 dez de 2026 (ensaio em `begin; … rollback;`, depois `commit`): `fin_feedback_responses` (respostas com o escalão e a sessão; estrutura validada na BD; só inserir), `fin_feedback_state` (o que já se mostrou a cada adulto), `fin_lesson_discards` (contador sem família de aulas por dar apagadas), `my_last_survey_at()`, `fin_note_discard()`, `fin_usage_metrics()` (só a equipa). RLS verificada.
- Inquéritos I1 a I4 em `src/lib/financinhas/feedback/instruments.ts` (só dados, D-030); mostrados pela página que hospeda o espaço (`FinFeedbackHost`, regras em `src/lib/finFeedback.ts`). Limite de um inquérito por semana por adulto, também aplicado aos pulsos A, B e C da NexSeed. O cartão do programa de arranque (I-51) aparece sempre.
- Página da equipa `/equipa/financinhas`. Exportação (`export-family-data`, publicada a 9 dez) inclui respostas e estado.

## Apagar a conta com subscrição (pendente da noite 1, 9 dez)
- A ordem passou para `supabase/functions/_shared/accountDeletion.ts`, com testes e o Stripe simulado: subscrição ativa → cancelada antes de apagar; Stripe a falhar → não se apaga nada e a pessoa lê "Não conseguimos cancelar a subscrição, por isso não apagámos nada…". Função `delete-family-account` publicada a 9 dez (sem os erros de tipos antigos).

## Agenda na Google Calendar (I-52, fase 1, 8 dez; só a equipa)
- Migração 052 aplicada a 8 dez de 2026 (ensaio em `begin; … rollback;`, depois `begin; … commit;`): `calendar_feeds` (só o hash SHA-256 do token; um endereço ativo por adulto; desligar é para sempre), `app_config.calendar_sync_open = false` (só a equipa vê o cartão) e `calendar_feed_hit` (só service role; 60 pedidos por hora e por token; quem sai da família perde o acesso). RLS verificada: cada adulto vê e gere só os seus; a equipa também não vê os das famílias; anon nada; ninguém apaga nem muda o hash a partir do browser.
- Função `calendar-feed` publicada a 8 dez com `--no-verify-jwt` (exceção registada no `CLAUDE.md`). Testada na produção: sem token ou com token inventado → 404 "not found"; com o endereço da conta de demonstração → 200 `text/calendar`, lido sem erros pelo ical.js, sem nomes das crianças; depois de "Desligar" → 404. A Cloudflare à frente do Supabase acrescenta o cookie `__cf_bm` a todas as funções (não é nosso).
- Gerador próprio `supabase/functions/_shared/ics.ts` e construtor `_shared/calendarFeed.ts` (eventos da família, comunidade juntada com cancelados, extracurriculares semanais com `RRULE`, pausas, dias de estudo opcionais; iniciais por omissão; sem notas).
- Cartão "Ver na Google Calendar" na Agenda (Minha família) e em Definições. Abrir às famílias: `update public.app_config set calendar_sync_open = true where id;`. Fase 2 (dois sentidos) só especificada em `docs/specs/I-52_fase2.md`.

## Programa de arranque (I-51 / ARR-01, 8 dez)
- Migração 051 aplicada a 8 dez de 2026 (ensaio em `begin; … rollback;`, depois `begin; … commit;`): `program_enrollments` (uma por família; ativo, terminado, saiu; `coupon_removed_at`) e `program_feedback` (uma resposta por ronda, estrutura validada pela BD com `program_answers_valid`; só se responde depois de a ronda abrir). RLS verificada na produção: família lê a sua inscrição e lê/insere as suas respostas; equipa gere as inscrições e lê tudo; anon nada. Sem inscrições na produção (a de teste do e2e foi apagada).
- Início: `ProgramFeedbackCard` por baixo do Hoje, só nos últimos 5 dias de cada mês do programa (`src/lib/programa.ts`); mensagem do prazo uma vez por ronda (guardada no browser). Formulário com o motor de feedback (`programInstrument`), gravado em `program_feedback`.
- Equipa: `/equipa/programa` (menu da equipa nos dois espaços): resumo por ronda, lista paginada com o código `P-XXXXXX` (SHA-256 do id, igual a `program_family_code`), respostas por família, CSV sem nomes nem emails, aviso "Retirar cupão no Stripe" com "Feito", inscrição à mão.
- A inscrição nasce no webhook do Stripe quando chega uma subscrição paga com `ARRANQUE50` (I-04, já publicado). Exportação e apagamento da conta já incluem as tabelas.

## Pagamentos com o Stripe (I-04, 8 dez, desligado)
- **Desligado:** `app_config.billing_enabled = false` na produção. Ninguém paga, todas as famílias têm tudo (`family_plan()` devolve "familia"; `useEntitlements()` e `<FeatureGate>` não escondem nada). Ligar: só com a lista `docs/STRIPE_LIGAR.md`.
- Migração 050 aplicada a 8 dez de 2026 (ensaio em `begin; … rollback;`, depois `begin; … commit;`): `app_config`, `billing_customers`, `subscriptions`, `billing_events`, com RLS (família lê o seu, equipa lê tudo, só o service role escreve, anon nada) e as funções `family_plan()` e `has_feature(text)`. Verificado na produção: RLS ligada, só políticas de leitura, anon sem acesso.
- Funções publicadas a 8 dez a partir do `main`: `billing-checkout`, `billing-portal`, `billing-prices` (`verify_jwt=true`) e `stripe-webhook` (`--no-verify-jwt`, exceção registada no `CLAUDE.md`; assinatura verificada antes de tudo). Testadas na produção: webhook sem assinatura ou com assinatura errada → 400; checkout e portal com a conta de demonstração → 403 "Os pagamentos ainda não estão disponíveis."; preços → `configured: false` (falta a chave de teste do Stripe).
- `export-family-data` leva as tabelas novas só da família de quem pede; `delete-family-account` cancela a subscrição no Stripe antes de apagar (as linhas caem em cascata).
- Ecrãs (só a equipa enquanto estiver desligado): Definições › "Plano e pagamento"; `/planos`. Matriz provisória em `src/lib/billing/plans.ts`.
- Configuração do Stripe como código: `scripts/stripe/setup.mjs` (valores em `stripe.config.local.json`, fora do git). **Falta a chave de teste** `nexseed-stripe-test-key` na Keychain para correr em modo teste.
- Faturas certificadas: `supabase/functions/_shared/invoicing.ts` ainda não faz nada (Q-22).

## Áreas do pré-escolar (8 dez, P-49)
- `src/lib/childDisciplines.ts`: `disciplinesForChild` (pré-escolar: `personal_social`, `expression_communication`, `world_knowledge`; 1.º ciclo: as áreas de sempre, sem os blocos fixos do dia), `disciplinesForChildren`, `planDisciplineForChild` (plano → área das OCEPE), `manualsApply`. Etiquetas e cores novas em `DISCIPLINE_LABELS`/`DISCIPLINE_COLORS`.
- Nova Atividade usa estas áreas; Manuais no pré-escolar mostram uma frase em vez de "Adicionar manual" (os guardados ficam); Rumo do ano › Áreas com texto próprio. No Planeador, "Ajustar os conteúdos desta semana" do pré-escolar tem as três áreas (`PRESCHOOL_CONTENT_FIELDS`) e as atividades mostram a área das OCEPE (`planLabelForChild`, só a etiqueta). O mesmo no "Ver o dia", no diálogo do dia e nos PDF do plano (guia e folha da semana). Sem migração.

## Nova atividade para várias crianças (8 dez, R-18)
- Diário › Nova Atividade: com mais de uma criança, o campo Criança passa a caixas ("Todas" e o nome de cada uma). `activityRowsForChildren` (`src/lib/activityMulti.ts`) faz um registo por criança; `useActivities.createActivities` comprime as fotos uma vez e carrega-as para cada registo com paths próprios (`<family>/<activity>/…`), por isso apagar um não mexe no outro. Devolve o resultado por criança; `saveSummary` diz quais ficaram e deixa marcadas as que faltam. Se o registo falhar depois do upload, as fotos desse registo são apagadas do bucket. Sem migração.

## Fase do projeto
Beta com famílias convidadas, sem pagamentos. Lançamento comercial da coorte fundadora previsto para janeiro de 2027. Último trabalho de código antes desta auditoria: julho de 2026 (FASES 1 a 5); setembro só teve um commit de teste.

## Stack
React + TypeScript + Vite + Tailwind + shadcn/ui · TanStack Query · Supabase (Postgres/RLS, Auth, Storage privado, 8 edge functions) · Gemini 2.5 Flash via edge function · PDFs no browser · PWA · Vercel → nexseed.pt (branch `main`).

## Funcionalidades disponíveis (rotas)
| Área | Rotas |
|---|---|
| Planear | `/` (dashboard "Hoje" com conclusão de atividades e "Mostrar à criança"), `/semana-da-crianca` (a semana no ecrã para a criança, R-14), `/weekly-planner` (gerador com regeneração por atividade), `/roteiro-anual`, `/creative-engine` (Ideias Rápidas), `/projects`, `/calendar` |
| Aprender | `/learning-areas`, `/curriculum`, `/world-missions` (sem pontos nem prémios; caminho de títulos que sobe com missões diferentes feitas e conversadas, `src/lib/missionPath.ts`, ponte até janeiro; qualidades e missões feitas, sem números. As tabelas `mission_rewards` e `reward_redemptions` ficam na BD, sem uso, e os componentes `src/components/missions/*` ficam no código, sem uso), `/financinhas` (só equipa por agora; `/financial-literacy` redireciona), `/digital-literacy` |
| Registar e provar | `/activities` (com fotos), `/portfolio`, `/reports` (PDF trimestral) |
| Sistema | `/children`, `/metodologias`, `/extracurricular`, `/settings` (exportar dados, eliminar conta), `/onboarding`, `/ajuda` (manual), `/admin/feedback` (equipa) |
| Públicas | `/login`, `/privacidade`, `/termos`, `/accept-invite` |

As páginas de maqueta do Fórum, da Comunidade e da Formação para Pais foram apagadas a 3 dez (T-03).

## Fórum (I-47, fase A, publicado a 5 dez, escondido; migração 049 aplicada a 5 dez)
- Rotas `/forum` (lista única com os espaços como filtros e "Por responder"), `/forum/conversa/:id`, `/forum/moderacao` (equipa). `/direitos` leva ao espaço "Lei e escola", onde vive o guia "Direitos e deveres" (I-13, continua só para a equipa até à revisão jurídica).
- Migração 049 aplicada na produção a 5 dez de 2026 (ensaio em `begin; … rollback;` e depois `begin; … commit;`, a seguir à 048): 7 tabelas `forum_*` com RLS ligada, 14 funções, `forum_config.aberto = false` (fechado: só a equipa vê). Sem fotos de crianças nem dados novos de famílias.
- Migração 049 (aplicada a 5 dez): `forum_config` (interruptor: fechado = só a equipa), `forum_profiles`, `forum_topics`, `forum_posts`, `forum_thanks`, `forum_follows`, `forum_reports`. RLS por autor (a única parte da app entre famílias). Aviso "dados de uma criança" esconde logo; dois avisos de famílias diferentes também. 20 mensagens por adulto e dia. Apagar a conta apaga o perfil e as respostas; as conversas abertas ficam sem texto ou saem.
- Sem fotos, sem IA. A exportação de dados leva só o Fórum de quem pede: função `export-family-data` publicada a partir do `main` a 5 dez (versão 5, `verify_jwt=true`); testada com a conta de demonstração (200, com `forum_profiles`, `forum_topics`, `forum_posts`, `forum_thanks` e `forum_follows`, vazias; sem sessão, 401).
- Sementeira: `supabase/seeds/049_forum_sementeira.sql` (9 conversas da equipa, a partir de perguntas reais anonimizadas). **Por correr:** a 5 dez ainda não havia nenhum perfil da equipa no Fórum (0 conversas); corre-se depois de alguém da equipa entrar no Fórum e escolher o nome.
- Teste em nexseed.pt a 5 dez, com a conta de demonstração (não é da equipa): o menu não mostra "Comunidade" nem "Fórum"; `/forum` mostra "Fórum: em breve"; `/direitos` leva ao mesmo aviso (`/forum?espaco=lei-e-escola&guia=1`); Início, Planeador e Para ti abrem, sem erros. Produção confirmada: `forum_config.aberto = false`.
- Verificação automática do GitHub a 5 dez: typecheck, lint, vitest, build e testes de BD (com a 049) passam. ⚠️ Falta o teste no browser com uma conta da equipa (V-136 a V-141), agora possível com a 049 aplicada; depois, a sementeira (o Elton escolhe o nome no Fórum e revê os textos).

## "Para ti" (I-46 / CUI-01; publicado a 5 dez, aberto a todas as famílias)
- Último separador do menu ("Cuidar de quem cuida › Para ti"): palavra da semana (roda à segunda; uma linha discreta no Início até a abrirem ou dispensarem) e percursos de leituras curtas com visto. v1: "Cuidar de ti" (5 leituras + "Quando é demais") e "Os dois papéis" (6 leituras).
- Aberto a todas as famílias desde 5 dez (`PARA_TI_REVISTO = true` em src/lib/paraTi.ts). "Quando é demais" sem linhas de aconselhamento psicológico (decisão do Elton, 5 dez).
- Conteúdo fixo em `src/content/paraTi.ts`; sem IA e sem dados de crianças.
- Migração 048 (`para_ti_leituras_lidas`, por adulto) aplicada na produção a 5 dez de 2026 (ensaio em `begin; … rollback;`, depois `begin; … commit;`): RLS ligada, 3 políticas (SELECT, INSERT e DELETE, cada adulto só as suas linhas). O visto passa a ficar guardado em todos os dispositivos.

## A criança autora do seu percurso (D-027, D-028; publicado a 27 nov)
- Lógica em `src/lib/childWeek.ts` (fase da criança, título com interesses, tema da semana, linhas de abertura e de fecho, perguntas orientadoras P-31), testes em `src/lib/__tests__/childWeek.test.ts`.
- Mapa da criança em PDF (`ChildWeekMapPDF.tsx`, R-13): título com os interesses, grande pergunta ou tema, "o que quero descobrir" ou "o meu objetivo", canto "aprendi… e construí…".
- `/semana-da-crianca` (R-14): a mesma semana no ecrã do adulto; as caixas escrevem `weekly_plan_items.completed_at`, o mesmo do Início. Nada novo guardado.
- Prompt do plano (regra 9): títulos escritos para a criança ler. Sem campo novo.
- GitHub Actions (`.github/workflows/testes.yml`): `npm test` e `npm run build` em cada push.

## Financinhas (publicado a 22 nov, aberto a todas as contas; migração 031 aplicada a 25 nov)
- O protagonista nunca é o primeiro nome de uma criança da família (`avoidNames` no motor); a lista de nomes não tem nomes do piloto.
- Substitui a antiga página estática de Literacia Financeira (tinha juros e investimento, contra as regras do módulo). Sai também a barra "Literacia Financeira" dos Relatórios.
- Lógica em `src/lib/financinhas/`: `catalog.ts` (26 competências, 23 temas, 12 sessões do trilho × 3 escalões, 8 modos de descoberta, protagonistas, fotografia, ritual), `engine.ts` (motor determinístico), `levels.ts` (níveis derivados dos eventos; uma observação nunca faz descer), `generator.ts` (pedido ao Gemini com resposta estruturada; a app monta o prompt da apresentação ≤ 5000 caracteres, valida slides, quiz e termos proibidos, e repete com correção), `ritual.ts`, `importer.ts`, `access.ts`. Testes em `src/lib/__tests__/financinhas.test.ts`.
- BD: migração 031 (`fin_profiles`, `fin_lessons`, `fin_signals`, `fin_skill_events`, `fin_rituals`, `fin_snapshots`, RLS por família, cascata com a criança). As tabelas entram no export de dados (edge function `export-family-data`, a publicar à parte).
- Ao Gemini vai: escalão etário, interesse, situação escrita pelo adulto, plano do motor e protagonista fictício. Nunca o nome nem a data de nascimento.
- Visível só para a equipa (`FINANCINHAS_FOR_ALL = false`) até à Q-03 e à Q-19.
- Por fazer: kit em PDF (I-20), ligação ao plano semanal (I-21) e aos relatórios (I-22).

## Plano semanal: o que o pedido ao Gemini leva (publicado a 13 nov)
- Sem conteúdos marcados como "em progresso": os conteúdos dessa semana no Rumo do ano (desde 13 nov, P-12). Em pausas, semanas de balanço e fora do ano letivo: os conteúdos do período atual (set–dez 1.º, jan–mar 2.º, abr–ago 3.º). Antes ia o ano inteiro, duas vezes.
- Com conteúdos marcados como "em progresso", o plano parte desses, como antes.
- Contexto "por dominar": período atual e seguinte.
- Com várias crianças, o "Ver Mundo" de sexta é uma só saída para a família.

### Guia da semana no formato da F-02 (P-22, publicado a 14 nov)
- O Guia de Atividades (PDF) passa a abrir com "A semana em resumo" (conteúdos do Rumo do ano por criança, com as páginas do manual quando há) e "Domingo: preparar a caixa da semana" (materiais, sem imprimir nada), seguidos do portefólio.
- No fim: guião de perguntas por dia, versão curta para dias difíceis (45 minutos), registo de 2 minutos por dia e balanço da semana com os conteúdos para assinalar.
- Textos fixos em `src/lib/weekGuide.ts`. Sem alterações na BD nem na IA. Ficou de fora o "fio condutor" escrito no topo: a IA escolhe-o, mas ainda não o devolve à parte.
### Atividades mais variadas e mais fáceis de dar (P-06 a P-09, publicado a 14 nov)
- P-06: a app atribui um formato a cada bloco (`src/lib/activityFormats.ts`), a rodar ao longo da semana por criança e disciplina; irmãos à mesma hora têm formatos diferentes, exceto nos blocos em conjunto. Substitui a regra que pedia à IA para não repetir.
- P-07: nas atividades com o adulto (ou na primeira de cada disciplina, com uma criança), a descrição acaba com "Para explicar:", uma forma simples de explicar diferente da do manual.
- P-08: episódios de leitura curtos (até 120 palavras) e concretos.
- P-09 (parcial): regra de dificuldade por ano e ritmo. Ainda não usa o progresso marcado nas Áreas de Aprendizagem.
- Só instruções à IA e código da app; sem BD. P-07, P-08 e P-09 dependem de a IA seguir as regras.
### Ritmo do ano e fecho da semana (P-14, P-19, P-20, publicado a 14 nov)
- "Fechar a semana" (Rumo do ano, cartão Esta semana): os conteúdos dessa semana, tema a tema, com "Ficou aprendido" ou "Precisa de mais". Grava nas Áreas de Aprendizagem (`child_content_progress`).
- Ao guardar um plano novo, a mesma janela pergunta pela semana anterior. Substitui o diálogo antigo, que mostrava todos os conteúdos do ano por dominar.
- Ritmo: no cartão de cada criança, quantos conteúdos das semanas passadas estão aprendidos e quantos a retomar, sem linguagem de atraso.
- Atraso sem culpa: numa semana com rumo, o plano leva os conteúdos da semana e, por cima, até 2 por disciplina marcados "Precisa de mais" (`src/lib/weekClose.ts`). Antes, qualquer conteúdo "em progresso" substituía o rumo inteiro.
- Sem BD nova.

### Folha para imprimir (R-07, publicado a 14 nov)
- No plano gerado, botão "Folha para imprimir": uma página A4 com a semana toda (hora, disciplina, título e modo por criança), os materiais e o que guardar para o portefólio (`src/components/pdf/WeekSheetPDF.tsx`). O Guia de Atividades fica como versão detalhada para ler no ecrã.
- Não vai no email do plano. Relatórios e portefólio compactos ficam por fazer.

### Sugestões para o portefólio (R-10, publicado a 14 nov)
- Em cada plano, a app marca 3 a 4 atividades por criança como boas para o portefólio e diz o que guardar. A IA propõe (campo `portfolio` na resposta); a app limita a 4, prefere disciplinas diferentes e completa até 3 com dicas por disciplina (`src/lib/portfolioHints.ts`). A leitura nunca é sugerida.
- A sugestão fica no fim da descrição (" | Portefólio: …"). Aparece em cada atividade e num resumo "Para o portefólio esta semana" na vista de cada criança e no topo do Guia de Atividades (PDF).
- Sem alterações na base de dados. Planos antigos não mudam.
- Por fazer do R-10: o registo de 2 minutos por dia e ligar a sugestão ao ecrã de registo da atividade.
- Por testar: a qualidade das sugestões com a IA real.

### Semana em família e menos preparação (P-10, P-23, publicado a 14 nov)
- Com duas ou mais crianças, cada bloco tem um modo, calculado pela app (`src/lib/familyWeek.ts`) e escrito no início da descrição: "Em conjunto:", "Com o adulto:" ou "Sozinho(a):". Nunca há duas crianças com o adulto à mesma hora; o adulto alterna de bloco para bloco.
- Em conjunto: Estudo do Meio, Expressão, Projeto, Leitura e a sexta-feira. O título é o mesmo para todas (garantido por código); a descrição diz o que cada uma faz. A leitura é uma só história por episódio, com uma pergunta por criança.
- Para todas as famílias: a IA escolhe um fio condutor para a semana a partir dos conteúdos, usa os interesses em no máximo uma em cada três atividades e só pede materiais que já existem em casa (nada para imprimir ou fabricar).
- Sem alterações na base de dados nem em edge functions. Planos antigos não mudam.
- Por testar: a geração com a IA real. O que depende da IA (fio condutor, materiais, interesses, atividades realmente autónomas) só se confirma a gerar planos. O PDF de leitura ainda imprime a história uma vez por criança.
- O Plano Semanal mostra, por criança, o que o Rumo do ano traz para a semana, e não pede à família que escolha conteúdos (P-21, P-12).

## Rumo do ano (publicado a 13 nov)
- Página `/roteiro-anual`, no menu como "Rumo do ano" (antes "Currículo Anual"). Mostra o ano letivo semana a semana por criança (1.º ao 4.º ano), um cartão "Esta semana" com todas as crianças e uma vista por disciplina.
- O plano é calculado, não guardado: `src/lib/annualPlan.ts` distribui os `curriculum_contents` (período, domínio, ordem) pelas semanas. Sem alterações na BD.
- Calendário: o escolar oficial do 1.º ciclo, à semana, com pausa no Natal e na Páscoa (37 semanas em 2026/27). A última semana de cada período é de balanço. Ainda não há calendário por família (P-24, P-04).
- Limite conhecido: a ordem dentro de cada período vem do currículo carregado (por domínio). Não foi validada por uma família.

### PDF do ano (P-24, publicado a 14 nov)
- No Rumo do ano, "Descarregar o ano (PDF)": o ano da criança escolhida, semana a semana, por período, com datas, conteúdos por disciplina (ou unidades e páginas do manual), semanas de balanço e uma caixa para assinalar. Gerado no browser (`src/components/pdf/AnnualPlanPDF.tsx`).
- Um PDF por criança. A vista de família (várias crianças lado a lado) continua por fazer.

## Índices dos manuais (I-01, publicado a 14 nov)
- No Rumo do ano, cada criança tem a caixa "Manuais": a família escreve o índice (uma unidade por linha, com a página no fim se quiser). Um manual por disciplina (Português, Matemática, Estudo do Meio, Inglês, Artes).
- Nessa disciplina, o rumo deixa de usar o currículo e reparte as unidades do manual pelas semanas (mais semanas para unidades com mais páginas), a partir da semana em que o manual é adicionado ou desde o início do ano letivo. O plano semanal envia à IA a unidade e as páginas da semana, com a regra de nunca inventar nem reproduzir o conteúdo do manual.
- Crianças sem currículo na app (pré-escolar, 5.º e 6.º ano) passam a ter rumo se tiverem um manual.
- **Base de dados:** o Gil aplicou a migração `026_child_manuals.sql` e voltou a publicar `export-family-data` a 14 nov (a tabela entra na exportação de dados; a eliminação de conta já a apaga em cascata). Sem a migração, a caixa mostra só um aviso e tudo o resto funciona.
- Fronteira: só títulos e páginas, escritos pela família e visíveis só para ela (RLS). A questão de direitos de autor A-09 (doc 10) não foi validada por um jurista.
- Por testar: geração real com a IA e gravação na base de dados real (só testado com dados simulados).
- Onde vão (T-24, 8 dez): com páginas, guarda-se a página (`done`/`from`); sem páginas, os temas antes ficam `done` e o tema escolhido fica com `current: true`, dentro do jsonb `entries` (sem migração). O rumo do ano ignora o `current`.

- Páginas no plano da semana (P-47, 8 dez): `src/lib/manualWeek.ts` faz uma linha "📖 manual: tema (pp. …)" por manual a partir das linhas do rumo; guarda-se com o plano em `weekly_plans.weekly_content` na chave `_manuais` (sem migração) e aparece no Planeador, no "Ver o dia" e no guia em PDF (sem o emoji). A IA continua a ser pedida para citar as páginas, mas já não se depende dela.
## Calendário da família (P-24, publicado a 14 nov)
- No Rumo do ano, "Ajustar as semanas": data de início e de fim do ano, lista de pausas (vem com o Natal e a Páscoa do calendário escolar) e semanas de balanço ligadas ou desligadas. Uma linha por família; sem linha, vale o calendário escolar.
- O rumo (currículo e manuais) e o plano semanal passam a usar estas semanas. Uma semana conta se tiver pelo menos três dias de aulas.
- Períodos: num ano que começa entre agosto e outubro e dura até 12 meses, seguem as datas habituais (até dezembro, até à Páscoa, depois); noutros casos, o ano divide-se em três partes iguais.
- Limite: o calendário vale para um ano; no ano seguinte a família volta a ajustá-lo (até lá a app usa o escolar). Dias da semana e minutos por dia continuam por fazer (P-04).
- **Base de dados:** o Gil aplicou a migração `027_family_calendars.sql` a 14 nov.
- Por testar: gravação na base de dados real.

## Metodologias, pré-escolar e fecho da semana (publicado a 15 nov)
- Cada metodologia tem um papel (`src/lib/methodologyRoles.ts`): percurso próprio (Montessori, Charlotte Mason, Clássica), ritmo (Waldorf, Forest School, Pikler) ou forma de trabalhar (as restantes). Só a principal organiza; as outras duas temperam a forma. A página Metodologias explica isto.
- Pré-escolar (P-16): a semana segue um fio condutor pelas três áreas das Orientações Curriculares, o mesmo dos irmãos. Com Montessori como principal, organiza pelas cinco áreas; a app não inventa a sequência de materiais (I-02, à espera da F-03).
- A IA devolve o tema da semana; aparece no plano e no guia e fica guardado em `weekly_plans.reading_theme` quando a família não escreveu um tema de leitura.
- Fechar a semana: além de "Ficou aprendido" e "Precisa de mais", duas linhas opcionais por criança (o que ganhou, onde teve dificuldade), guardadas no Diário como "Fecho da semana". Não são enviadas à IA (Gemini ainda no gratuito, B-01).
- A IA recebe até três conteúdos "[já domina]" por disciplina em foco, para ajustar o nível (P-09).
- Sem alterações à base de dados.
- Por testar: geração real com a IA (só o texto do pedido foi verificado) e gravação da entrada do Diário na base de dados real.
- Por decidir: referência por criança em vez do currículo nacional como base (P-25, Q-14).

## Manuais: vários por disciplina e página onde vão (17 nov)
- O cartão de manuais grava por id. Com a migração **029** (aplicada a 25 nov) pode haver mais do que um manual na mesma disciplina (ex.: manual e caderno de fichas); cada um segue o seu índice e o nome do manual aparece à frente de cada tema. Antes da 029 o segundo manual não grava e a família vê uma mensagem clara.
- "Já fizeram até à página": marca como feitos os temas anteriores e retoma o tema começado na página seguinte (marcas `done`/`from` dentro de `entries`, sem coluna nova). O rumo passa a repartir o que falta a partir desta semana.
- Testado com dados simulados num browser; não testado na base de dados real.

## Correções dos testes de 16 nov
- **Plano Semanal não se perde (T-11):** a app recarregava o ecrã sempre que voltava ao primeiro plano (evento de sessão do Supabase) e apagava o plano por guardar. Corrigido no `AuthContext`. Além disso, o formulário e o plano por guardar ficam num rascunho neste dispositivo (`src/lib/planDraft.ts`), por família e semana; apaga-se ao guardar e ao terminar a sessão.
- Erros ao guardar passam a mostrar o motivo. A falha "não deixa guardar" não foi reproduzida como erro da base de dados; a causa provável era o recarregamento acima. Por confirmar (V-31).
- **Manuais, cursos e PDF (I-01):** uma linha por tema; a unidade repetida no início da linha é reconhecida ("3 temas, em 2 unidades"). O cartão serve também para cursos e PDF comprados: cola-se o índice, o ficheiro fica com a família. Carregar o ficheiro não está feito (I-14, Q-17).

## Lição seguinte com índice, Tradição em Metodologias e lembrete de domingo (22 nov, ramo `feat/licao-indice-e-domingo`)
- **Lição seguinte (I-16):** o modo guarda-se como uma linha marcadora no fim de `child_manuals.entries` (`{ next: true, lessonDays }`), a seguir ao índice, se houver. `indexEntries()` tira-a; as posições das outras linhas não mudam. Com índice, as lições por dar repartem-se pelas semanas que faltam **a contar da semana atual** (`buildAnnualPlan(..., now)`), e cada uma aparece como "Lição seguinte · <título>". Sem pergunta sobre a duração da lição: o ritmo acerta-se com o que a família marca no fecho. No Início, o previsto até hoje destes manuais é a fração do ano já passada.
- **Tradição (I-08):** o cartão aparece também em Metodologias (`#tradicao`); no Início, uma linha discreta, uma vez, só para quem tem o convite.
- **Lembrete de domingo (DASH fase 5):** migração **033**, aplicada a 25 nov (`family_notification_prefs`, `sunday_reminders_sent`), função `send-sunday-reminder` (só aceita a service role key; envia às 20h de Lisboa, uma vez por família e semana, ao `families.email`; não envia em pausas nem a quem já tem plano), cartão em Definições. O agendamento (pg_cron + pg_net + Vault) está comentado no fim da 033 e foi feito a 1 dez: extensões ligadas, `project_url` e `service_role_key` no Vault, job `lembrete-domingo` (`0 19,20 * * 0`). Função publicada a 1 dez. `?teste=<family_id>` envia já, só para essa família.
- **Não testado:** browser e base de dados real; a função não foi executada.

## Início redesenhado, DASH (22 nov)
- `src/pages/Index.tsx`: Hoje (sem cor) com os itens de cada criança e caixa (`weekly_plan_items.completed_at`); caixas **A semana** (em dia, quase lá, por preparar) e **O ano** (ritmo até 30 de junho, folga até 31 de julho). Fim de semana sem plano: "A próxima semana" com o rumo. Sem Missões.
- `src/lib/dashboard.ts`: regras da semana e do ritmo (testes em `dashboard.test.ts`). Dado = `dominado`; dado + precisa de mais = `em_progresso` (sem migração). O ritmo conta os dois; o recente usa `updated_at` das últimas 4 semanas.
- `WeekCloseDialog` refeito: dado, precisa de mais e nota (Diário, nunca para a IA); manuais marcam a unidade feita na última parte. Popup à sexta depois das 12h, uma vez (localStorage).
- Planeador: os temas da semana anterior que não foram dados voltam com os "em progresso" (até 2 por disciplina), só para quem marcou algum tema nos últimos 14 dias. `?semana=proxima` abre a semana seguinte.
- **Não testado num browser** (sem conta de demonstração nem pré-visualização acessível). Por fazer: fase 5 (email de domingo).

## Notas do Elton nos testes de 26 nov (publicado a 26 nov)
- **V-23**: `PlanPreview` recebe `fixedItems` (`getFixedScheduleBlocks`, com "Orações e liturgia" se a Tradição estiver ligada) e mostra-os em cinzento entre as atividades de cada criança.
- **R-12** (`PlanActivityPicker`): no Diário, escolher um item do plano da semana (ou da anterior, ao fim de semana) preenche criança, título (sem prefixos), área, descrição (sem o JSON da leitura) e dia; "Observações" junta-se à descrição (`withObservations`).
- **R-04**: `activities.extra_disciplines` (migração **039**); `activityAreas()` usado no Portfólio (badges e filtro), nos Relatórios (contagens) e no PDF trimestral ("Também trabalhou"). Sem a coluna, `createActivity` guarda só a principal e devolve `extrasSaved=false`.

## Dia livre e semana difícil (26 nov, publicado; sem migração)
- **P-29**: `DayMode` ganha `"free"` (`familyRoutine.ts`): num dia livre `applyWeekRoutine` deixa só `ritual`, `lunch` e `reading`; sexta livre não tem saída; `dropReadingDay(items, routine)` mantém a leitura de terça se a terça for livre. Sem migração (os dias são jsonb sem restrição de valores).
- **P-30**: `OutingPart` por dia (`routineOutings`, `serializeRoutine`, `otherOutings`, `outingBlocks`). Em `family_week_routines.days` um dia com saída fica `{"m": modo, "o": parte}`; `outing` continua a ser a "Ver Mundo" de sexta (dia todo). `applyWeekRoutine` tira o currículo da parte do dia da saída (manhã < 12:30, tarde ≥ 14:00, dia todo); `getFixedScheduleBlocks` junta os blocos "Saída". Sem migração.
- **P-28**: `LIGHT_WEEK_PREFIX = "Semana leve · "` (`essentialPlan.ts`), contado por `isOptional`; `lightWeekChanges` e `setLightWeek` (em `useTodayDashboard`) atualizam os títulos de `weekly_plan_items` de hoje até sexta, menos a leitura e a saída; desfaz-se tirando o prefixo.

## Catecismo em família (26 nov, publicado; migração 038 aplicada a 1 dez)
- I-08 fase 2: `src/lib/tradicao/catechism.ts` (lê a lista colada, pergunta da semana, cinco etapas seg–sex), `useFamilyCatechism` (sem a migração **038**, `available=false` e a tradição funciona como antes), `CatechismSettings` dentro do cartão da Tradição em Definições, linha no `LiturgyWeekCard` do Planeador e caixa no Guia de Atividades. Só números e títulos; as respostas ficam no livro. Nada vai para a IA. Desligar a tradição apaga a linha e o catecismo.

## Revisões curtas e "com atenção" (26 nov)
- Publicado: `mergeWeekContents` separa [retomar] (não dado, até 2 por disciplina) de [rever] (precisa de mais, `pickReviews`, até 2 por criança); regra no pedido à IA: revisão de ~10 min, outro formato, título "Rever · …".
- Publicado (migração 037 aplicada a 1 dez): `child_content_progress.review_count` (migração **037**), `nextReviewCount`/`isOnHold` em `dashboard.ts`, `useReviewCounts` (sem a coluna, `available=false` e nada muda). Ao fim de 3 revisões seguidas a precisar de mais, o tema sai do plano e do fecho e aparece "Com atenção" no Rumo do ano, com "Voltar a propor" (repõe 0).

## Rumo em família, Financinhas no plano, kit e Direitos (26 nov, publicado)
- **P-24** (`src/lib/familyYear.ts`): "A família" no seletor do Rumo do ano (com 2+ crianças com rumo). Semanas alinhadas pela segunda-feira; "Para fazerem juntos" quando 2+ crianças têm Estudo do Meio, Artes ou FPS na mesma semana, com o domínio quando coincide. Português, Matemática e Inglês nunca são comuns. Sem BD.
- **I-21** (`src/lib/financinhas/weekSession.ts`, `FinancinhasWeekCard`, `FinancinhasWeekPDF`): no Plano Semanal, por criança com perfil, o dia da semanada e a aula `por_dar` mais antiga, com "Copiar o prompt"; em Descarregar PDFs sai `nexseed-financinhas-*.pdf` (guia, quiz, atividades, desafio; emojis dos mealheiros trocados por palavras). Não gera aulas nem mexe no horário.
- **I-20 / I-30**: botão "Kit de arranque (PDF)" abre uma lista de PDFs prontos (`public/financinhas/kit`): caderninho, etiquetas, folha de contas, folha do sonho, página da semana, Mapa de Moedas e fotografia inicial, mais o kit completo. São o desenho original do Financinhas (I-30, 28 nov, publicado a 28 nov), gerados por `scripts/financinhas-kit/build.py`; o antigo `FinancinhasKitPDF` (react-pdf) sai.
- **I-13** (`/direitos`, `src/content/direitos.ts`, acesso em `src/lib/direitosAccess.ts`): o essencial do DL 70/2021 (e DL 8/2025) com o artigo em cada ponto e 5 modelos de requerimento. **Só a equipa vê** até à revisão jurídica (Q-20).
- **Não testado num browser nem com PDFs gerados** (sem node_modules nesta sessão e sem conta de demonstração): build e testes da Vercel por confirmar no ramo.

## Plano essencial e mapa da criança (26 nov, publicado; migração 036 e `send-weekly-plan` aplicadas a 1 dez)
- **P-27** (`src/lib/essentialPlan.ts`): a leitura de terça sai (`dropReadingDay`), os blocos da tarde (≥ 14:00, menos leitura e saída) levam o prefixo "Se houver tempo · " no título (`markOptional`, nos dois geradores e ao regenerar), o pedido à IA leva "~N min" por bloco (`targetMinutes`: pré 8/10/12, 1.º 15, 2.º 18, 3.º 20, 4.º 25) e a regra 17 (duração). Horário sem horas por omissão: `SchedulePDF` mostra a ordem dos blocos, `WeekSheetPDF`, `ActivityGuidePDF` e o Planeador mostram a duração (`slotText`). A opção vive em `family_week_routines.schedule_mode` (migração **036**); sem a 036, lê-se e grava-se sem a coluna e fica sem horas. No Início, as opcionais não contam para "Em dia".
- **R-11** (`ChildWeekMapPDF`): uma página por criança, com desenhos SVG simples por disciplina (sem imagens externas), caixas, tarefas da casa e autocolantes. Nos PDF descarregados e no email (`send-weekly-plan` aceita `mapB64`/`mapName`; precisa de ser publicada de novo).
- Corrigido também: o Hoje mostrava a disciplina pela chave interna ("language"); o fecho da semana comparava chaves com nomes e não pré-marcava.

## Financinhas no relatório trimestral (26 nov, ramo `feat/financinhas-relatorio`)
- `src/lib/financinhas/report.ts`: três competências fortes (nível ≥ 2) e três a trabalhar, só com eventos observados até ao fim do período; sem secção com menos de duas observadas. `TrimesterReportPDF` mostra a secção antes da declaração; em Relatórios há a opção "Incluir Financinhas" (ligada por omissão). Nada vai para a IA.
- A capa do relatório citava o Decreto-Lei 55/2018 e o Despacho Normativo 10-B/2018 (regime antigo); passa a citar o Decreto-Lei n.º 70/2021, que aprova o regime jurídico do ensino individual e do ensino doméstico.

## Financinhas aberto a todas as contas (22 nov)
- `FINANCINHAS_FOR_ALL = true` em `src/lib/financinhas/access.ts`, por decisão do Elton (só duas famílias em teste). Antes de entrarem famílias novas: Gemini pago (Q-03) e documento 04. O convite por família (`pilot_features` 'financinhas') fica no código para quando se voltar a fechar.

## Lição seguinte e Tradição da família (publicado a 22 nov)
- **Lição seguinte (I-16):** cada manual pode ser seguido pelo índice ou em "lição seguinte". Guarda-se como uma entrada marcadora em `child_manuals.entries` (`NEXT_LESSON_ENTRIES`, sem migração); o rumo põe "Lição seguinte" em todas as semanas de aulas a partir do arranque e o pedido ao Gemini sabe que não conhece a lição.
- **Tradição da família (I-08, fase 1, piloto só da F-01):** `src/lib/tradicao/` calcula o ano litúrgico (Páscoa, Advento, Epifania e Batismo em Portugal, tempos, antífona mariana) nos calendários atual e de 1962, e as pausas do Natal e da Semana Santa. `celebrations.ts` tem as celebrações do Advento ao Batismo, todas por rever: a app só mostra fichas com `revisto: true`. Migração **032** (`family_traditions` com o consentimento, `pilot_features` para o convite). O cartão vive em Definições e só aparece a quem tem o convite ou é da equipa. Planeador: "Esta semana na liturgia"; Guia de Atividades: a mesma caixa; horário: "Orações e liturgia". Nada vai para a IA.
- Verificado: testes das bibliotecas (substituto do vitest) e verificação de tipos com declarações simplificadas. **Não testado:** browser e base de dados real.

## Manuais e "A nossa semana" (publicado a 22 nov)
- **Onde vão no manual (I-16):** o cartão pergunta "Onde vão neste manual?" (ainda não começámos / já começámos). Já começámos pede a última página feita (índice com páginas) ou o tema onde vão (sem páginas); sem resposta não guarda. O rumo reparte o que falta a partir da semana que estão a preparar: ao sábado e ao domingo, a seguinte (`planningMonday` em `annualPlan.ts`). Os manuais já guardados ao fim de semana ficam corrigidos sem os editar. Saiu a opção "Desde o início do ano".
- **A nossa semana (P-18, parte do P-04):** tabela `family_week_routines` (migração **030**, aplicada a 25 nov): para cada dia, dia completo, dia curto (só a manhã, antes das 10:42) ou sem estudo, e se há saída à sexta. `src/lib/familyRoutine.ts` aplica-a ao esqueleto do plano com IA, ao plano sem IA, aos blocos fixos do horário e às perguntas do guia. Sexta sem saída fica com a estrutura de segunda (sem leitura); os episódios de leitura renumeram-se. Sem linha na tabela (ou antes da 030), tudo fica como antes.
- Verificado: testes das bibliotecas (corridos com um substituto do vitest, sem dependências instaladas) e verificação de tipos com declarações simplificadas. **Não testado:** num browser e na base de dados real.

## Segurança e dados: estado verificado no código
| Tema | Estado |
|---|---|
| Chaves do Gemini fora do cliente | Feito (julho). Gemini só via `generate-weekly-plan`, chaves rodadas |
| Fotos de crianças | Bucket privado, signed URLs de 1 h. Desde 5 nov: compressão no cliente (~≤350 KB) que também remove a localização GPS |
| Edge functions | Todas com autenticação (`verify_jwt`) |
| Exportar e apagar dados | Feito (edge functions `export-family-data`, `delete-family-account`) |
| Gemini em faturação paga | **Por confirmar** (B-01). É o bloqueante de RGPD nº 1 |
| Proteção de passwords comprometidas | **Por ativar** no Supabase (B-02): só existe no plano Pro (a API recusa no gratuito, 1 dez) |
| Nomes das crianças no pedido ao Gemini | Substituídos por pseudónimos ("Criança A") no plano semanal, na regeneração e nas Ideias Rápidas; o nome é reposto no resultado (P-03, publicado a 5 nov). A análise de cobertura não envia nomes de crianças, mas envia os títulos e descrições das atividades tal como a família os escreveu |
| Análise de cobertura | Família vem do login (B-10), função publicada a 1 dez |
| Privacidade e Termos | Páginas existem mas faltam: subcontratantes (Gemini), cessão da posição contratual, reembolso, consentimentos (B-07 a B-09) |

## Limites desta auditoria
- **Base de dados:** desde 25 nov o Claude tem acesso à produção (ver "Acesso ao Supabase" no CLAUDE.md). A 25 nov aplicou as migrações 029 a 033 (verificadas: tabelas, RLS e políticas). A 034 (cascata dos convites ao apagar a conta) foi aplicada no mesmo dia, junto com a nova `delete-family-account`, que deixa de responder "ok" quando a eliminação falha. Falta a 028 (consentimentos). A 1 dez o Claude aplicou as migrações 036, 037, 038, 039 e 040 (verificadas as colunas e as restrições; na 040, a regra nova já existia na produção como `weekly_plans_family_week_version_unique`, por isso a 040 passou a só criar a regra quando não houver uma igual, e saiu apenas a antiga `weekly_plans_family_id_week_start_key`), publicou `analyze-curriculum-coverage` (B-10), `export-family-data`, `send-sunday-reminder` e `send-weekly-plan` (todas com `verify_jwt=true`) e fez o agendamento do lembrete de domingo. Regiões (B-06): Supabase em `eu-west-1` (Irlanda); a Vercel só serve a app estática (sem funções; a região de funções por omissão é `iad1`, sem uso). A 041 (Agenda da comunidade) foi aplicada no mesmo dia, com o OK do Gil: três tabelas com RLS (`municipalities` com os 308 concelhos, `community_events` com 4 políticas e o trigger de proteção, `family_event_settings`) e `calendar_events.community_event_id`. No mesmo dia: o Elton e a Andrea entraram em `team_admins` (abrem a triagem da Agenda) e correu a sementeira (10 eventos pendentes, em nome da conta do Elton). Por fazer: convite da F-01 em `pilot_features`, Elton e Andrea em `team_admins`.
- **Repositório público temporariamente** (desde 5 nov à noite) para a Vercel Hobby aceitar publicações de colaboradores; volta a privado no fim desta ronda de trabalho (B-11). O histórico do git ainda contém nomes da família piloto (removidos dos ficheiros atuais).

## Famílias no beta
Ver documento 10 (base de conhecimento do projeto). Aqui não se registam nomes.

## Agenda da comunidade (I-03a, 1B, publicada a 27 nov; migração 041 aplicada a 1 dez)
- Agenda com dois separadores: "Minha família" (igual) e "Perto de nós": encontros e eventos por blocos de distância a partir de um concelho (escolhido na hora, guardado nas Definições, ou pela localização calculada no aparelho). Ordem em cada bloco: "O que preferimos", idades, data. Encontros (rosa) e eventos (azul-petróleo) com etiqueta e ícone.
- Rotas novas: `/agenda/propor`, `/agenda/propostas`, `/agenda/triagem` (só `team_admins`). Definições: secção "Agenda da comunidade".
- Migração 041 (`municipalities`, `community_events`, `family_event_settings`, `calendar_events.community_event_id`) aplicada a 1 dez. Sementeira em `supabase/seeds/041_agenda_sementeira_dez2026.sql` (10 eventos, pendentes), corrida a 1 dez.
- Antes de as famílias guardarem o concelho: texto da Política de Privacidade à espera de aprovação do Elton (Testes NexSeed).
