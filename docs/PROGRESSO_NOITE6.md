# Progresso da noite 6 (11–12 dez 2026)

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Se os créditos acabarem, o chat seguinte começa com "Continua a noite 6 a partir de docs/PROGRESSO_NOITE6.md".

## Arranque
- Token do Supabase: 200. Token da Vercel: **403** (pedido ao Gil). Sem `gh` neste Mac: o CI e os deploys veem-se pela API pública do GitHub.
- Sem chave do Resend guardada neste Mac (B-13 fica para o Gil).

## Estado
| Passo | Estado | Notas |
|---|---|---|
| Passo 0 | feito | IDs confirmados; T-32, I-57, T-33 no backlog; CI verde; produção = main |
| M1 · T-32 | feito: merge 350a7a1, 059 aplicada, 12 edge functions publicadas, cabeçalhos em nexseed.pt | CSP ainda em Report-Only (0 avisos em 10 páginas); passa a obrigatória depois do e2e do M4 |
| M2 · I-57 | feito: merge 563eb0b, 057 aplicada, /r/CODIGO confirmado em nexseed.pt | — |
| M3 · I-56 | CI verde depois do f094afc; 6 decisões confirmadas pelo Elton (11 dez); 058 ensaiada na produção (desfeita) | o e2e apanhou o botão "Registar" por baixo do "Conta-nos" (corrigido: bottom-20). Falta: CI verde, merge, aplicar 058, publicar crm-weekly-digest, agendar o cron (SQL no fim da 058) |
| M4 · T-33 | em curso no ramo feat/T-33-testes-situacoes (commit wip 2449cfc, em cima do I-56; enviado para o GitHub na continuação) | feito: situacoes.test.ts, cobertura mínima no CI, famílias fictícias (e2e/situacoes/familias.ts), testes de famílias, falhas e datas. Falta: conteúdo (fotos/HEIC/PDF no browser), axe e teclado, projetos por browser e ecrã no playwright.config, workflow noturno, docs/TESTES_MATRIZ.md; depois M5, M6 e Parte 2 |

## Continuação (12 dez)
O Elton pediu "Continua a noite 6". Esta continuação corre no mesmo histórico de chat; a proveniência usa o id `c516263e-65d1-4966-a00d-3edaa930f964` (é o id que o ambiente dá a esta sessão).

## Estado a 14 dez (continuação)
| Passo | Estado |
|---|---|
| M3 · I-56 | **feito**: merge 153c1be, 058 aplicada, `crm-weekly-digest` publicada e agendada (segunda 08:00 Lisboa, só equipa); CSV fictício ensaiado na produção numa transação desfeita. O teste com a conta da equipa fica para o Elton (V-193 a V-196) |
| M4 · T-33 | ramo `feat/T-33-testes-situacoes`: CI rápido verde; matriz noturna num passo por browser (Chromium 5 ecrãs: 158 passaram; faltavam 7 no Firefox/WebKit por navegação cancelada pelo redirecionamento do login, corrigido em 2a5a4ec, a confirmar). **CSP obrigatória** no mesmo ramo (com `'wasm-unsafe-eval'` e `data:` em `connect-src`, que os PDFs precisam; teste `e2e/situacoes/csp.spec.ts`) |
| M5 | ramo `feat/M5-notas-elton` (P-51 a P-54, R-07, spec P-04, T-35 no backlog, SYNC do T-33 e da parte 2): CI verde; merge depois do T-33 |
| M6 | produção verificada (só leitura, 14 dez): as 19 tabelas das migrações 050–059 com RLS e políticas; 0 funções SECURITY DEFINER executáveis por anon; 15 edge functions ativas, só `stripe-webhook` e `calendar-feed` sem JWT. Falta: bateria 3×, relatório da semana |
| Parte 2 | R-07 feito; P-04 spec; B-05 verificado; B-13 não feito (sem chave do Resend; lista para o Gil no SYNC); P-05 parado (Q-25) |

Falta, por ordem: matriz verde → merge T-33 → confirmar CSP em nexseed.pt (0 avisos e um PDF) → merge M5 → capturas "depois" e plano real na conta de demonstração (P-54) → bateria 3× → `docs/RELATORIO_SEMANA_2026-12-13.md` e `docs/RELATORIO_NOITE6_2026-12-12.md` → RESOLVIDO (T-33, P-51 a P-54, R-07) → `npm run db:snapshot` e `db:types`.

## Fecho (14 dez)
Tudo publicado: T-33 e CSP obrigatória (`12635b4c0c`), M5, R-07 e spec do P-04 (`3360b33ef8`), fix do P-54, testes sem depender da data e relatórios (merge "P-54 lição seguinte; relatórios"). CI noturno verde; em nexseed.pt, 75 testes a passar e 0 falhas. Relatórios: `docs/RELATORIO_NOITE6_2026-12-12.md` e `docs/RELATORIO_SEMANA_2026-12-13.md`. Para a próxima sessão: `npm run db:snapshot` e `db:types`; P-04 (spec pronta); T-34 até 31 jan; T-35.
