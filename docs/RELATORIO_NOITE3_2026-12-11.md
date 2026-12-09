# Relatório da noite 3 · 10 para 11 de dezembro de 2026

## Resumo para o Elton

**As 3 maiores mudanças**
1. **Navegação nova** (só a equipa a vê): cinco sítios, Hoje, Semana, Ano, Registo e Comunidade, com uma barra em baixo no telemóvel. Crianças, Definições e Ajuda passam para o círculo com as iniciais. Nada foi apagado e os links antigos continuam a funcionar.
2. **Primeiro plano em menos de um minuto** (só a equipa e contas de teste): o arranque passa a três perguntas (crianças, a semana, um interesse) e o plano aparece logo. Hoje, a mediana da conta ao primeiro plano é de cerca de 1 dia e 4 em cada 9 contas nunca chegaram a gerar um.
3. **Matriz grátis/pago final** no código e no servidor, com a semana de experiência de 7 dias e a retenção das contas grátis **em ensaio** (uma lista para a equipa; nenhum email, nada apagado). Tudo desligado enquanto a faturação estiver desligada.

**O que testar primeiro, na tua conta**
- V-172 e V-173: a navegação nova no telemóvel (barra em baixo, Registo com separadores).
- V-178: pede-me no chat uma conta de teste e faz o arranque curto até ao primeiro plano.
- V-175: em Definições, desliga a navegação nova para veres a app como as famílias a veem hoje.

Para abrir a nova navegação a todos, diz "abre a nav_v2" no prompt da noite 5.

Ficou a meio: o polimento visual mais profundo do Planeador (hierarquia dos 5 botões) e os testes do Safari com login (faltam os segredos da conta de demonstração no GitHub). A pergunta Q-23 vai para o jurista.

---

## a) O que foi feito, por ID

### Pendentes da noite 2
- **Safari:** os jobs WebKit dos merges da noite 2 ficaram todos verdes. O job "testes" do último merge da noite 2 tinha falhado no `db:test`: a fotografia do esquema não trazia as extensões, a configuração de pesquisa nem as colunas calculadas da 054. Corrigido no gerador da fotografia (`scripts/db-test/snapshot.sql`).
- **Inquérito "depois da aula" (I-53), ponta a ponta:** o teste prepara os próprios dados na família de demonstração (perfil da Financinhas e sessões do Trilho por dar), marca as aulas como dadas pelo ecrã e apaga tudo no fim. Confirma que pergunta na 1.ª e 3.ª aula e não na 2.ª, e que respeita o limite semanal com dados reais.
- **Testes com o papel de equipa:** novo job `e2e-equipa` no CI do GitHub, contra um **Supabase local** (Docker no Linux; no Mac não há Docker) com a estrutura da produção e dois utilizadores fictícios (equipa e família) criados com palavras-passe aleatórias em cada execução. Cobre o Fórum com a RLS real (entrar, regras, conversa, resposta, pesquisa, semelhantes, aviso do nome), as páginas da equipa e a navegação nova. Nenhuma credencial real no GitHub.

### I-55 · Navegação essencial (UX-01)
- Investigação na spec (`docs/specs/I-55_navegacao_essencial.md`): inventário das rotas, uso real (agregados de 60 dias: a vida acontece no Início, no Planeador e no Rumo do ano; Projetos, Missões, Portefólio, Literacia Digital, Extracurriculares e Metodologias sem eventos), toques e ecrãs das cinco tarefas antes e depois, avaliação heurística por gravidade, referências e a lista manter/fundir/esconder/cortar com a razão de cada linha.
- Capturas antes e depois: `docs/ux/antes/` e `docs/ux/depois/` (19 páginas, 375 px e computador, conta de demonstração).
- Implementação atrás da flag `nav_v2` (só a equipa): barra lateral curta, barra inferior no telemóvel, menu do perfil, separadores (Registo; Ideias para a semana; Comunidade), atalhos curtos, Literacia Digital fora do caminho, visita e manual próprios, escolha da equipa em Definições.
- Para todos (correções): a saudação "família Família…", os botões flutuantes acima da barra.
- **Decisão registada:** os endereços de sempre continuam canónicos (estão em emails, PDFs e favoritos); a navegação nova agrupa-os e acrescenta atalhos.
- **Por fazer:** o polimento visual mais profundo das páginas das cinco tarefas (sobretudo a hierarquia dos 5 botões do Planeador e os estados vazios); ficou registado como problema de gravidade média na spec.

### I-04 · Matriz grátis/pago final
- `src/lib/billing/plans.ts` com a matriz final (16 chaves, 30 fotos por mês, 1.ª sessão da Financinhas, pré-visualização do Rumo, semana de experiência de 7 dias e 20 gerações) e a lista grátis no servidor (migração 055).
- Etiqueta "Família" na navegação nova e pontos de conversão (6.º dia da experiência, outra semana, Portefólio, Relatórios, 3 semanas antes do fim do período), desligados com a faturação, sempre com "Agora não".
- Retenção das contas grátis **em ensaio**: atividade definida na spec, lista em `/equipa/retencao`, texto do aviso e exportação a partir dele (`/settings?exportar=1`). Sem emails nem apagar nada. Pergunta Q-23 para o jurista.
- Testes da matriz, da conversão e do `FeatureGate` com a faturação ligada **só no teste**.

### I-58 · Semana de experiência e caminho até ao 1.º plano
- Medição na spec (`docs/specs/I-58.md`): 5 de 9 contas chegaram a um plano; mediana de cerca de 1 dia da conta ao 1.º plano; quase ninguém regenera o plano inteiro.
- Arranque curto atrás de `onboarding_v2` (equipa e contas `@exemplo.invalid`): crianças, semana, interesses, e o plano gera-se sozinho; convites para afinar depois.
- Semana de experiência (só com a faturação ligada): migração 056, `family_plan()` com os 7 dias, teto de 20 gerações e "outra semana" verificados no servidor (`generate-weekly-plan`), linha discreta no Início e lembrete do 6.º dia.
- Funil em `/equipa/funil`, só agregados.
- **Teste e2e com uma conta nova fictícia, criada e apagada pelo teste:** 4 ecrãs, 2 campos obrigatórios por criança, plano visível em cerca de 30 segundos (meta: menos de 10 minutos).

## c) Bloqueado ou a meio

| O quê | Motivo | Quem |
|---|---|---|
| Abrir a navegação nova às famílias | Espera pelos teus testes (V-172 a V-175) | Elton ("abre a nav_v2") |
| Abrir o arranque curto às famílias | Espera pelo teu teste na semana de 14 dez (V-178) | Elton |
| Retenção das contas grátis | Prazo, base legal e o que se apaga (Q-23); depois, envio de emails e a tarefa que apaga (com backup e OK explícito) | Jurista, depois Elton |
| Semana de experiência a contar | Só tem efeito com a faturação ligada (Q-22, chave do Stripe, DPA) | Elton, contabilista, jurista |
| WebKit com login no CI | Faltam os segredos `E2E_EMAIL`/`E2E_PASSWORD` (conta de demonstração) no GitHub | Gil |
| Polimento do Planeador | Hierarquia dos botões e estados vazios (gravidade média) | Próxima sessão |
| Token da Vercel | Continua a dar 403; publicações confirmadas pelos ficheiros em nexseed.pt | Gil |

Situações-limite cobertas: famílias sem crianças e com 4 (arranque), pré-escolar e 6.º ano (data aproximada), membro convidado e responsável (RLS da 056), só Financinhas, textos com acentos e emoji, sem rede (mensagens do arranque e do Planeador), 375 px e computador, Chromium local, equipa real no Supabase local do CI, WebKit no CI (teste público).

## d) Testes para o Elton (para colar no Doc "Testes NexSeed")

- V-172 · Navegação nova, no telemóvel · Abrir a app · Barra em baixo com Hoje, Semana, Ano, Registo, Comunidade; o círculo das iniciais abre Crianças, Metodologias, Extracurriculares, Definições, Ajuda, Para ti e a Equipa; os botões "Conta-nos" e de ajuda ficam acima da barra
- V-173 · Navegação nova, Registo e Semana · Passar por Diário, Portefólio e Relatórios; abrir "Ideias para a semana" · Separadores no mesmo sítio; Projetos, Ideias rápidas e Missões do Mundo nas Ideias para a semana
- V-174 · Endereços antigos · Abrir nexseed.pt/portfolio e nexseed.pt/semana, /registo, /comunidade · Abrem a página certa
- V-175 · Definições › Navegação nova · Desligar e voltar a ligar · Desligada, a app como as famílias a veem hoje
- V-176 · nexseed.pt/planos · Ver as listas · A matriz final; nenhuma etiqueta "Família" nem lembrete (faturação desligada)
- V-177 · Equipa › Contas inativas · Abrir · "Modo de ensaio…"; só códigos P-XXXXXX; o texto do aviso com a ligação para exportar
- V-178 · Arranque curto (pede-me uma conta de teste) · Seguir o arranque · 3 ecrãs e o plano gerado sozinho, com os convites para afinar
- V-179 · Equipa › Funil até ao 1.º plano · Mudar entre 30, 90 e 365 dias · Só números, da conta criada ao plano Família

## b) Migrações aplicadas e edge functions publicadas

Ambas a partir do `main`, depois de `npm run db:test` (duas vezes e com reversão), ensaiadas em `begin; … rollback;` e aplicadas em `begin; … commit;`; depois, `db:snapshot` e `db:types`.

| Migração | Aplicada | Verificado na produção |
|---|---|---|
| 055 matriz final e retenção em ensaio | 10 dez | lista grátis final (9 chaves); `retention_enabled = false`; `retention_candidates` sem EXECUTE para anon; `billing_enabled = false` |
| 056 semana de experiência | 10 dez | `family_trials` com RLS (só leitura), sem escrita do browser, anon sem acesso; `trial_take` e `funnel_metrics` sem EXECUTE para anon |

| Edge function | Publicada | Nota |
|---|---|---|
| `generate-weekly-plan` | 10 dez | conta as gerações do plano (`purpose: "plano"`); só trava com a faturação ligada; testada com uma conta nova (plano gerado) |
| `export-family-data` | 10 dez | inclui `family_trials` |

## e) Registo de proveniência (merges da noite)

Coautoria IA: `Claude Opus 5.5`; sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`; Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`; Data de aprovação `2026-12-10`. As linhas de cada commit estão em `docs/SYNC_GOOGLE_DOCS.md` (entrada da noite 3).

| Data | Commit | Descrição | Spec |
|---|---|---|---|
| 2026-12-10 | `1bf96cb` | Merge: fotografia do esquema completa | I-47 fase B |
| 2026-12-10 | `e5ec07e` | Merge: teste do inquérito "depois da aula" | I-53 |
| 2026-12-10 | `e412d79` | Merge: testes com o papel de equipa no Supabase local do CI | I-47, I-51, I-53 |
| 2026-12-10 | `168c22f` | Merge: I-55, navegação essencial (flag nav_v2) | I-55 |
| 2026-12-10 | `19a2097` | Merge: I-04, matriz final, conversão e retenção em ensaio | I-04 |
| 2026-12-10 | `f763025` | Merge: I-58, semana de experiência e caminho curto | I-58 |
