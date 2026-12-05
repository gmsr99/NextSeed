# P-46 · Rumo do ano e Áreas de Aprendizagem num só separador

Pedido e aprovação: Elton, 5 dez 2026, 01:54, no chat ("Excelente. Concordo e vamos avançar."). Modo autónomo. Epic E3 · Rumo do ano.

## Problema
Dois separadores para a mesma lista (os conteúdos do currículo de cada criança): o Rumo do ano (no tempo) e as Áreas de Aprendizagem (por disciplina, com o estado). Custos: as famílias não descobrem onde se marca o que já foi dado (INS-06, doc 10), e sem marcação o plano semanal é gerado às cegas (doc 03 §5.3); a resposta a "o que dou?" e "vou no ritmo certo?" está em dois ecrãs (INS-11); o estado está numa página e o calendário noutra; o menu tem entradas a mais.

## Decisões (da mensagem; não se reabrem)
- Um separador "Rumo do ano", com duas vistas: **Calendário** (o Rumo do ano de hoje) e **Áreas** (as Áreas de Aprendizagem de hoje). A entrada "Áreas de Aprendizagem" sai do menu.
- Faixa "Ritmo do ano" no topo (o indicador P-14 do Início), numa linha, sem alarme; um clique abre o detalhe do ritmo que já existe.
- Um conteúdo, um painel: o mesmo painel de detalhe nas duas vistas; é lá que se muda o estado.
- Seletor de criança único, partilhado pelas duas vistas.
- A caixa "O ano" do Início continua com esse nome e abre o Rumo do ano.
- Endereços antigos funcionam (redirecionam com os parâmetros).
- Sem mudanças na base de dados: estados `a_aprender`, `em_progresso`, `dominado`; mapeamento do fecho (dado → `dominado`, dado + "precisa de mais" → `em_progresso`) igual.

## Levantamento (5 dez)
| Coisa | Onde | Nota |
|---|---|---|
| Rumo do ano | `/roteiro-anual`, `src/pages/RoteiroAnual.tsx` | Separadores internos O ano / Semana a semana / Por disciplina; marca com `markContent` (alterna dominado ↔ a_aprender) |
| Áreas de Aprendizagem | `/learning-areas` (e `/curriculum` → aqui), `src/pages/LearningAreas.tsx` | Estado 1–3 por conteúdo; grava com `useChildCurriculum.upsertProgress`; não lê parâmetros do endereço; barra de disciplinas de largura fixa (aperta no telemóvel) |
| Fecho da semana | `src/components/WeekCloseDialog.tsx` | Grava em lote (`closeStatus`) e invalida `children-progress`, `child_content_progress`, `progress-dates`, `review-counts` |
| Ritmo (P-14 / DASH) | `src/lib/dashboard.ts` (`paceState`, `paceSentence`, `disciplinePaces`), `useDashboardYear` | Mostrado na caixa "O ano" do Início, com detalhe por disciplina |
| Menu | `src/components/AppSidebar.tsx` (desktop e telemóvel, o mesmo menu) | "Áreas" em Aprender; "Rumo do ano" em Sistema |
| Ajuda | `src/lib/helpRoutes.ts`, manual `areas-aprendizagem` e `roteiro-anual` | |
| Visita guiada das Áreas (INS-07) | não existe | a do Rumo do ano é nova (fase 3) |
| Links | Início (2), Planeador (`PlannerForm`, 2), manual | Nenhum email, PDF ou função aponta para estas rotas |
| Cobertura (`analyze-curriculum-coverage`) | Portefólio (`usePortfolio`) e Crianças (`CurriculumCoverageReport`) | Fica onde está |
| Analytics | `src/lib/analytics.ts` → `analytics_events` | `event` sem CHECK: evento novo sem migração |

Duas lógicas de marcação (Rumo: alterna; Áreas: escolhe o estado), três caminhos de gravação com invalidações diferentes. Ficam num só hook (`useContentStatus`), que grava e invalida todas as consultas que leem o estado. O fecho da semana continua a gravar em lote (é outra ação), com as mesmas invalidações.

## Rotas
| Antes | Depois |
|---|---|
| `/roteiro-anual` | `/roteiro-anual` → última vista usada neste dispositivo (por omissão `/roteiro-anual/calendario`), com os parâmetros |
| — | `/roteiro-anual/calendario`, `/roteiro-anual/areas` |
| `/learning-areas` | → `/roteiro-anual/areas`, com os parâmetros e a âncora |
| `/curriculum` | → `/roteiro-anual/areas` |
Parâmetros: `crianca` (id), `disciplina` (Áreas), `origem` (analytics; tirado do endereço depois de contado).

## Componentes
- `src/lib/rumo.ts`: vistas, caminhos, última vista (localStorage com try/catch), redirecionamento antigo. Testado.
- `src/pages/RumoDoAno.tsx`: cabeçalho, seletor de criança, faixa do ritmo, separadores das vistas (links, para o "voltar" funcionar).
- `src/components/rumo/CalendarView.tsx` (ex-RoteiroAnual) e `AreasView.tsx` (ex-LearningAreas), sem o invólucro da página.
- `RhythmBanner` + `YearPaceDetail` (o detalhe do Início, extraído e partilhado).
- `ContentPanel` + `useContentStatus` (fase 2).

## Critérios de aceitação
Os da mensagem (§6): mesmo estado nas duas vistas e a partir do Hoje e do fecho; redirecionamentos sem 404; sub-rota certa ao recarregar e "voltar"; criança mantida ao mudar de vista; caixa "O ano" abre a página nova; estados vazios; gerador com os mesmos estados; 375 px; teclado e leitor de ecrã; quem só usa a Financinhas não chega cá.

## Decisões tomadas pelo agente
- A caixa "O ano" abre a vista **Calendário**: responde a "o que dou esta semana?", que é a pergunta mais frequente (INS-11); o ritmo fica na faixa do topo, a um clique do detalhe.
- "Rumo do ano" passa para o grupo Aprender do menu, no lugar das Áreas.
- "A família" (vista de todas as crianças) só existe no Calendário; nas Áreas, escolhida a família, mostra-se a primeira criança.
- Tooltips com o `InfoTip` da app (decisão T-20: o Tooltip do shadcn não abre ao toque), que cumpre teclado e toque.

## Riscos
- Regressão no plano semanal: o gerador lê `child_content_progress` diretamente; não se mexe nele.
- Favoritos e PWA com a rota antiga: cobertos pelo redirecionamento.
- Duas vistas pesadas na mesma página: só a vista ativa é montada.
