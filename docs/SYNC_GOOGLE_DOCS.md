# Sincronização com os Google Docs

Desde 3 dez 2026 (modo autónomo), o agente não abre os Google Docs, os Sheets nem o Drive. Tudo o que devia ir para lá fica escrito aqui, no mesmo commit que muda o `BACKLOG.md`. O Elton aplica as alterações e diz no chat o que fez; nessa altura as entradas passam de "Por aplicar" para "Aplicado".

Cada entrada diz em que documento, onde (linha, coluna ou secção) e o texto exato. Edições pontuais: nunca recriar o documento, para não perder comentários nem o link.

| Documento | Link |
|---|---|
| NexSeed \| Backlog (espelho do `BACKLOG.md`) | https://docs.google.com/document/d/1wXtLr3gHcJ5vKpuQ9a0mkORafchokye2dOJDw0dN_Cw/edit |
| Testes NexSeed | https://docs.google.com/document/d/104uet4031oozWlBr10oaEdndpFG8S8FZ0vjePL5kA4M/edit |
| Missões do Gil | https://docs.google.com/document/d/1o1G8ZTF2-7OUiysYe74OAwc4dTfd37IyjiC9hyFHDq8/edit |
| NexSeed \| Registo de proveniência do código (Sheet) | https://docs.google.com/spreadsheets/d/1_DU-AgUHTfi-TxfmJF6mk5M7b-8H9IfYaZV-kmHN0pM/edit |

## Por aplicar

### Sheet de proveniência: 2 linhas novas, no topo (logo abaixo do cabeçalho)
Colunas: Data · Commit · Autor · Descrição · IDs do backlog · Coautoria IA · Modelo IA · Sessão Claude · Tipo · Link · Spec (link) · Aprovado por · Data de aprovação.

O commit tem a mensagem indicada; o identificador curto aparece no GitHub (ou pede-o ao agente na próxima sessão).

1. `2026-12-03` · (merge com a mensagem "Merge: modo autónomo no CLAUDE.md e sincronização dos Google Docs") · Elton Malta · Merge: modo autónomo no CLAUDE.md e sincronização dos Google Docs · — · Sim · Claude Opus 5.5 <noreply@anthropic.com> · — · merge · (link do commit) · CLAUDE.md, secção "Modo autónomo" · Elton ("faz commit e push do CLAUDE.md atualizado (modo autónomo) num ramo chore/modo-autonomo e faz merge para o main", 3 dez 2026) · 2026-12-03
2. `2026-12-03` · (commit com a mensagem "chore: modo autónomo no CLAUDE.md; Google Docs passam por docs/SYNC_GOOGLE_DOCS.md") · Elton Malta · chore: modo autónomo no CLAUDE.md; Google Docs passam por docs/SYNC_GOOGLE_DOCS.md · — · Sim · Claude Opus 5.5 <noreply@anthropic.com> · — · chore · (link do commit) · CLAUDE.md · — · —

### NexSeed | Backlog, Testes NexSeed e Missões do Gil
Nada por aplicar.

## Aplicado

Feito diretamente nos Docs pelo agente, antes do modo autónomo (registo para consulta):

- **3 dez:** Backlog: linhas T-16 e V-103 acrescentadas; I-08 com o convite da Tradição dado à F-01 e à família do Elton; T-15 publicado e B-11 com o site parado. Missões do Gil: convite da Tradição em "Feito"; secção 1 dada como feita; nota de 3 dez no B-11 (secção 6); lembrete de domingo corrigido e sessão no Mac em "Feito". Sheet: commits até `5b53d34ba6` (T-16).
- **2 dez:** Backlog: B-02, B-06, B-10, I-08, P-26, I-03a espelhados; linhas T-15 e V-102. Missões do Gil: missões de 1 dez passadas para "Feito". Sheet: commits de 1 e 2 dez.
