# Progresso · P-46 Rumo do ano unificado (5 dez 2026)

## Passo 0 · Levantamento
- [x] main atualizado (I-45 fechado no main, sem ramos `feat/espacos-*` por publicar)
- [x] Mapa de rotas, páginas, marcação, ritmo, menu, Início, ajuda, links, cobertura, analytics
- [x] Spec `docs/specs/P-46_rumo_do_ano_unificado.md`

## Fase 1 · Página única
- [x] `lib/rumo.ts` (vistas, caminhos, última vista, redirecionamento) com testes
- [x] Página com sub-rotas `/roteiro-anual/calendario` e `/roteiro-anual/areas`; `/roteiro-anual` abre a última vista
- [x] `/learning-areas` e `/curriculum` redirecionam com os parâmetros
- [x] Seletor de criança partilhado (parâmetro `crianca`)
- [x] Faixa "Ritmo do ano" com o detalhe do Início, partilhado
- [x] Menu: só "Rumo do ano" (grupo Aprender)
- [x] Caixa "O ano" do Início abre a página nova
- [x] e2e: redirecionamento, sub-rotas, voltar, criança mantida, caixa do Início

- [x] Melhorias com luz verde: Áreas cabem a 375 px (disciplinas numa fila deslizante); botões de estado com nome para leitores de ecrã; faixa passa à linha no telemóvel

## Fase 2 · Painel e estado
- [x] `useContentStatus` + `lib/contentStatus.ts` (um caminho de gravação, invalida todas as consultas do estado); a ficha da criança e o fecho da semana usam o mesmo módulo
- [x] `ContentPanel` nas duas vistas (título, disciplina, período e semanas, estado, "precisa de mais", nota); a marcação rápida do Calendário e os botões 1–3 das Áreas passam a abrir o painel
- [x] Estados vazios: sem ano escolar (convite com botão para a ficha), fora do âmbito (aviso T-09), nada marcado (para que serve e onde se marca)
- [x] Testes: `contentStatus.test.ts` (estados e mapeamento do fecho iguais, chaves invalidadas, onde fica no rumo); e2e marcar nas Áreas → Calendário e ao contrário; painel por teclado
- [x] Corrigido de passagem: a confirmação "Guardado" num aviso flutuante roubava o primeiro Escape; agora aparece dentro do painel (`aria-live`)
- [x] O gerador do plano semanal não mudou: lê `child_content_progress` como antes; os estados são os mesmos

## Fase 3 · Tour, manual, ajuda, analytics, polimento
- [x] Visita guiada do Rumo do ano (faixa, vistas, painel), com arranque na primeira visita ao Calendário
- [x] Manual: secção "Rumo do ano" com as duas vistas, o painel, os estados e a faixa; "Onde estão as Áreas de Aprendizagem?" no endereço antigo da ajuda; `helpRoutes` com as sub-rotas
- [x] Ajuda "i" nas vistas, na faixa e no "precisa de mais" (InfoTip: teclado, toque e leitor de ecrã)
- [x] Evento `rumo_opened` (vista, origem: menu, inicio, link, redirect, vista); verificado na base de dados, só com estas duas chaves
- [x] 375 px, teclado e leitor de ecrã (e2e); menu destacado nas sub-rotas
- [x] Links em emails e PDFs: nenhum aponta para estas rotas; funções sem alterações
- [x] T-21 resolvido: ajuda "i" reabria sozinha depois do Escape com o rato parado por cima
- [x] Relatório `docs/RELATORIO_RUMO_2026-12-05.md`
