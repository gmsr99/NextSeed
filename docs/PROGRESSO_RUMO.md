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
- [ ] `useContentStatus` (um hook, invalida tudo) e `ContentPanel` nas duas vistas
- [ ] Estados vazios (sem rumo, nada marcado, fora do âmbito)
- [ ] Testes: marcar numa vista e ver na outra; fecho da semana; gerador

## Fase 3 · Tour, manual, ajuda, analytics, polimento
- [ ] Visita guiada do Rumo do ano
- [ ] Manual: uma secção "Rumo do ano" e "Onde estão as Áreas de Aprendizagem?"; `helpRoutes`
- [ ] Ajuda "i" nas vistas, na faixa e no "precisa de mais"
- [ ] Evento `rumo_opened` (vista, origem)
- [ ] 375 px, teclado e leitor de ecrã
- [ ] Relatório `docs/RELATORIO_RUMO_2026-12-05.md`
