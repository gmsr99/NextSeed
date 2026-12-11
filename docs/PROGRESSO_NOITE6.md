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
