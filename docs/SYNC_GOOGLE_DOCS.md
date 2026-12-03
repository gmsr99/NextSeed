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

### NexSeed | Backlog (3 dez, entrega 1: P-36, P-37, P-39, P-41, P-45, T-18)
- "Última atualização": 3 de dezembro de 2026.
- **P-36**, coluna Estado: `Publicado a 3 dez (função e pedido no main; o pedido é montado na app, por isso chega às famílias quando a Vercel publicar, B-11): regra de simplicidade no plano e no regenerar (uma ação, até 3 passos, cabe nos minutos da idade). V-100`
- **P-37**, coluna Estado: `Publicado a 3 dez: a app espera e tenta outra vez quando o limite é por minuto e explica em linguagem simples; a função generate-weekly-plan tenta a 2.ª chave e o Flash-Lite (publicada a 3 dez). Solução de fundo: Gemini pago (Q-03). V-101`
- **P-39**, coluna Estado: `Feito a 3 dez: o pedido ao Gemini (plano e regenerar) obriga a descrição a começar por "Objetivo: …". Chega às famílias quando a Vercel publicar (B-11). V-104`
- **P-41**, coluna Estado: acrescentar no fim `No main a 3 dez; chega às famílias quando a Vercel publicar (B-11).`
- Linha nova a seguir à P-41 (E3): `P-45 | "Para explicar" tem de ensinar o conteúdo (ex.: a diferença entre o g e o j), em todas as atividades e matérias, e não só uma comparação | Elton, nota de 2 dez no Testes NexSeed (com imagem) | A/A | S | Feito a 3 dez: em todas as atividades (menos a leitura), a descrição acaba com "Para explicar:" com a regra concreta e 2 ou 3 exemplos reais; uma comparação só depois da regra. Chega às famílias quando a Vercel publicar (B-11). V-104`
- Linha nova a seguir à T-16 (Qualidade técnica): `T-18 | Base de dados mais rápida e mais fechada: 31 chaves estrangeiras sem índice, políticas RLS a recalcular o login em cada linha, funções SECURITY DEFINER abertas a quem não tem sessão, e o assistente sem limite por família | Revisão técnica de 3 dez | A/A | S | Feito a 3 dez: migração 044 (índices, políticas com "(select …)", sem execução anónima, quota diária de IA por família, 300 pedidos) e função generate-weekly-plan sem detalhes internos nas respostas.`
- Tabela "Para testar", linha nova: `V-104 | Plano Semanal | Gerar um plano novo e abrir duas atividades de Português e uma de Matemática | Cada descrição começa por "Objetivo: …" e acaba com "Para explicar: …", que diz a regra com exemplos (ex.: quando o g soa como j: gelado, girafa), não só uma comparação (P-39, P-45) |`

### Testes NexSeed
- Secção 1, por baixo da nota sobre o "Para explicar" (g e j): `Resposta (3 dez): feito. Em todas as atividades, a descrição passa a começar por "Objetivo:" e a acabar com "Para explicar:" com a regra e exemplos reais (no teu exemplo: antes de e e i, o g soa como j, gelado, girafa; antes de a, o, u, soa como em gato). Chega à app quando a Vercel voltar a publicar (B-11, à espera do Gil). Teste V-104.`

## Aplicado

- **3 dez (sincronização pelo Claude com os conectores Google):** Sheet de proveniência: linhas `b22b4d2921` (merge do modo autónomo) e `395957bf52` (chore do modo autónomo), no topo.

Feito diretamente nos Docs pelo agente, antes do modo autónomo (registo para consulta):

- **3 dez:** Backlog: linhas T-16 e V-103 acrescentadas; I-08 com o convite da Tradição dado à F-01 e à família do Elton; T-15 publicado e B-11 com o site parado. Missões do Gil: convite da Tradição em "Feito"; secção 1 dada como feita; nota de 3 dez no B-11 (secção 6); lembrete de domingo corrigido e sessão no Mac em "Feito". Sheet: commits até `5b53d34ba6` (T-16).
- **2 dez:** Backlog: B-02, B-06, B-10, I-08, P-26, I-03a espelhados; linhas T-15 e V-102. Missões do Gil: missões de 1 dez passadas para "Feito". Sheet: commits de 1 e 2 dez.
