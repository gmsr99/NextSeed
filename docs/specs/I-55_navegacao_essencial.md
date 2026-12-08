# I-55 · Navegação essencial (UX-01)

Pedido do Elton (missão da noite 3, 10 dez 2026). Objetivo: uma navegação clara, intuitiva e agradável, só com o essencial. **Atrás da flag `nav_v2`**: ligada só para a equipa (`NAV_V2_FAMILIAS = false` em `src/lib/navV2.ts`); as famílias não veem nada de novo.

## 1. Inventário (antes)

Menu lateral (computador; no telemóvel, o mesmo menu escondido atrás do ícone do canto), 4 grupos e 14 entradas, mais "Para ti", "Comunidade" (só com o Fórum ligado) e 3 entradas de equipa:

| Grupo | Entradas | Rota |
|---|---|---|
| Planear | Dashboard · Planeador Semanal · Agenda | `/` · `/weekly-planner` · `/calendar` |
| Aprender | Rumo do ano · Projetos · Ideias Rápidas · Missões do Mundo | `/roteiro-anual` · `/projects` · `/creative-engine` · `/world-missions` |
| Registar & Provar | Diário · Portfólio · Relatórios | `/activities` · `/portfolio` · `/reports` |
| Sistema | Crianças · Metodologias · Ajuda / Manual · Definições (+ equipa) | `/children` · `/metodologias` · `/ajuda` · `/settings` |
| Comunidade | Fórum (só com o Fórum aberto ou para a equipa) | `/forum` |
| Cuidar de quem cuida | Para ti | `/para-ti` |

**Sem entrada no menu:** `/digital-literacy` (Literacia Digital), `/extracurricular` (só a partir da Agenda), `/curriculum` e `/learning-areas` (redirecionam para o Rumo do ano), `/semana-da-crianca` (a partir do Início, "Mostrar à criança"), `/direitos` (leva ao Fórum), `/agenda/propor`, `/agenda/propostas`, `/onboarding`, `/accept-invite`, páginas da equipa (`/admin/feedback`, `/agenda/triagem`, `/equipa/*`, `/forum/moderacao`), `/planos`.

## 2. Uso real (analytics_events, últimos 60 dias, só agregados)

1 944 eventos de **7 pessoas** (inclui a equipa e a conta de demonstração dos testes automáticos, que sozinha tem 565 das 714 sessões: os números servem para ver o que nunca se usa, não para comparar o resto).

| Ecrã | Eventos | Pessoas |
|---|---|---|
| `/` (Início) | 1 249 | 6 |
| `/roteiro-anual/calendario` | 290 | 3 |
| `/roteiro-anual/areas` | 157 | 3 |
| `/weekly-planner` | 132 | 5 |
| `/financinhas` | 50 | 3 |
| `/activities` | 19 | 2 |
| `/onboarding` | 15 | 3 |
| `/creative-engine` | 3 | 1 |
| `/reports` | 2 | 1 |
| `/calendar` | 1 | 1 |
| **Projetos, Missões do Mundo, Portefólio, Literacia Digital, Extracurriculares, Metodologias** | **0** | **0** |

Eventos: `plan_generated` 23, `plan_viewed` 20, `activity_logged` 13, `report_generated` 1, `ai_idea_generated` 3. **Limitação:** a app não regista visualizações de página, só eventos; uma página sem eventos pode ter sido aberta sem ação. Ainda assim, o padrão é claro: a vida acontece no Início, no Planeador e no Rumo do ano; o grupo "Aprender" (fora o Rumo) quase não é usado.

## 3. As cinco tarefas (toques e ecrãs)

Contagem a partir de uma sessão aberta, até à ação principal (sem contar o preenchimento).

| Tarefa | Hoje · telemóvel | Hoje · computador | Nova · telemóvel | Nova · computador |
|---|---|---|---|---|
| 1. Preparar a semana | 3 toques (menu, Planeador, Gerar), 2 ecrãs | 2 toques | **2** (Semana, Gerar) | 2 |
| 2. Ver o que fazer hoje | 0 (abre no Início) | 0 | 0 | 0 |
| 3. Registar o que se fez | 3 (menu, Diário, Guardar) | 2 | **2** (Registo, Guardar) | 2 |
| 4. Portefólio e relatório para a escola | 3 (menu, Relatórios, Exportar) | 2 | 3 (Registo, Relatórios, Exportar) | 3 |
| 5. Falar com outras famílias | 3 (menu, Agenda, Perto de nós); Fórum: 2 | 2 | **1** (Comunidade abre no Fórum) ou 2 (Agenda, Perto de nós) | 1 a 2 |

O ganho maior no telemóvel não é o número de toques: é que **as cinco entradas estão sempre à vista** (hoje, o menu está escondido atrás de um ícone sem texto). A tarefa 4 fica com mais um toque, em troca de o Diário, o Portefólio e os Relatórios estarem juntos.

## 4. Capturas
Antes: `docs/ux/antes/375/*.jpg` e `docs/ux/antes/computador/*.jpg` (19 páginas, conta de demonstração, família fictícia). Depois: `docs/ux/depois/`.

## 5. Avaliação heurística (por gravidade)

**Alta**
1. *Visibilidade (Nielsen 1, 6):* no telemóvel, toda a navegação está atrás de um ícone sem rótulo no canto; as famílias usam sobretudo o telemóvel.
2. *Correspondência com o mundo real (2):* grupos "Planear / Aprender / Registar & Provar / Sistema" e nomes como "Dashboard" e "Portfólio" não são a linguagem das famílias ("hoje", "a semana", "o ano", "o registo").
3. *Minimalismo (8):* 14 entradas + grupos para 5 tarefas; Projetos, Ideias Rápidas e Missões do Mundo competem com o Planeador sem uso que o justifique.
4. *Microtexto:* a saudação dizia "Boa noite, família Família de demonstração" (corrigido para todos: não repete "família").

**Média**
5. *Consistência (4):* "Portfólio" no menu, "portefólio" no texto (PT-PT); "Ajuda / Manual" e o "?" do cabeçalho levam ao mesmo sítio.
6. *Hierarquia:* no Planeador, cinco botões com o mesmo peso (Regenerar, Atualizar, Descarregar, Folha, Enviar); a ação principal não se distingue.
7. *Botões flutuantes:* "Conta-nos" e Ajuda ocupam o canto inferior direito, onde vai a barra do telemóvel (resolvido: sobem acima da barra).
8. *Acessibilidade (WCAG 2.4.4, 2.4.7):* o ícone do menu no telemóvel não tem texto visível; itens ativos sem `aria-current`.

**Baixa**
9. Páginas sem entrada no menu e sem uso (Literacia Digital).
10. Estados vazios que não dizem o passo seguinte em algumas páginas (Portefólio sem atividades, Agenda sem eventos).

## 6. Referências (padrões gerais, sem marcas)
- Apps de família e de planeamento de estudo para telemóvel: **barra inferior com 4 a 5 destinos** de topo, rótulo sempre visível por baixo do ícone; o resto (conta, definições, ajuda) num menu de perfil.
- Material Design e Human Interface Guidelines: 3 a 5 destinos na barra inferior; a barra não se esconde; o destino ativo destaca-se por cor e peso.
- Ferramentas de planeamento de aulas: organizar por **tempo** (hoje, semana, ano) em vez de por tipo de conteúdo; as bibliotecas de ideias vivem dentro do planeamento.
- Diários/portefólios escolares: registo, coleção e relatório como **separadores do mesmo sítio**.

## 7. Proposta (confirmada com os dados)

| Item | Decisão | Razão e evidência |
|---|---|---|
| Início (Dashboard) | **Manter** como "Hoje" | Ecrã mais usado (1 249 eventos, 6 pessoas); é onde a app abre |
| Planeador Semanal | **Manter** como "Semana" | 2.º sítio mais usado; tarefa 1 |
| Projetos, Ideias Rápidas, Missões do Mundo | **Fundir** em "Ideias para a semana", dentro da Semana (atalho no Planeador e separadores) | 0, 3 e 0 eventos; servem o plano da semana |
| Rumo do ano | **Manter** como "Ano" | 447 eventos, 3 pessoas |
| Diário, Portefólio, Relatórios | **Fundir** em "Registo", com separadores | Tarefas 3 e 4 juntas; Portefólio sem uso direto pelo menu |
| Agenda e Fórum | **Fundir** em "Comunidade", com separadores (o Fórum só quando a pessoa o pode usar) | Tarefa 5; o Fórum abre em janeiro |
| Para ti | **Manter**, no fim (no telemóvel, no menu do perfil) | Cuidado com quem cuida; fora das tarefas |
| Crianças, Metodologias, Extracurriculares, Definições, Ajuda | **Esconder** no menu do perfil | Configuração, não uso diário (Metodologias e Extracurriculares: 0 eventos) |
| Páginas da equipa | **Esconder** no menu do perfil, em "Equipa" | Só team_admins |
| Literacia Digital | **Cortar** do caminho: sem entrada; com a flag, o endereço leva às Ideias para a semana | Sem entrada no menu e 0 eventos; a página fica (nada se apaga) |
| Endereços | **Manter** os de sempre como canónicos; **acrescentar** atalhos `/semana`, `/ano`, `/registo`, `/comunidade`, `/hoje` | Estão em emails, PDFs, favoritos e na app instalada; mudar URLs não traz valor às famílias e parte ligações |

No telemóvel: barra inferior com as 5 entradas; cabeçalho com o logótipo, o interruptor NexSeed/Financinhas, a ajuda e o menu do perfil. No computador: barra lateral curta (5 entradas, Para ti, perfil em baixo).

## 8. Implementação (fase 2, atrás de `nav_v2`)
- `src/lib/navV2.ts` (estrutura, separadores, atalhos, cortes; testado), `src/hooks/useNavV2.ts`, `src/components/nav/*` (barra lateral, barra inferior, menu do perfil, separadores, "Ideias para a semana", escolha da equipa em Definições), integração no `AppLayout` (a navegação antiga fica igual com a flag desligada).
- Visita de boas-vindas nova (só com a flag) e secção do manual "Onde está cada coisa" (só com a flag). As antigas ficam.
- Nada se apaga: páginas e dados ficam; o que sai do menu continua a abrir pelo endereço.
- Polimento: saudação sem "família" repetida (para todos); botões flutuantes acima da barra; `aria-current` nas entradas ativas; rótulos visíveis.

## 9. Critérios de aceitação
- Família (flag desligada): menu, rotas e visitas exatamente como antes (teste e2e).
- Equipa: 5 entradas + Para ti; separadores em Registo, Ideias para a semana e Comunidade; atalhos curtos levam às páginas certas; endereços antigos abrem; teclado: todas as entradas com foco visível.
- No telemóvel (375 px), a barra não tapa conteúdo nem botões.

## 10. Abrir a todos
Mudar `NAV_V2_FAMILIAS` para `true` em `src/lib/navV2.ts` (o Elton diz "abre a nav_v2"). Antes: testes V-172 a V-175 na conta da equipa.

## Esforço
L (investigação M, implementação M).
