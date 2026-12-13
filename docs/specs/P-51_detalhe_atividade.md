# P-51 · Planeador: tocar numa atividade abre o detalhe completo

Origem: Elton, nota no Testes NexSeed, até 11 dez (nota 1). Missão: Plano à medida de cada criança.

## Problema
No Planeador (vista da semana da família e horário de cada criança) só se vê o título e um resumo. Para saber como se faz, é preciso abrir o PDF ou o email.

## Proposta
Tocar no título de qualquer atividade (computador e telemóvel, nas duas vistas) abre uma janela com o detalhe completo, igual ao "Ver o dia" do Início: disciplina, duração e modo; objetivo; como se faz; "Para explicar"; materiais; o que guardar para o portefólio; os manuais da semana dessa criança (página ou lição), quando a disciplina tem manual. Reutiliza o cartão do "Ver o dia" (`ActivityDetailArticle`).

## Critérios de aceitação
- O título é um botão: abre com rato, toque, Enter ou Espaço; o leitor de ecrã anuncia "Ver o detalhe de <título>" e a janela tem título.
- Escape fecha (com a reserva do T-23); o foco volta ao botão.
- Funciona com o plano ainda por guardar (os dados vêm do próprio plano, não da BD).
- Os blocos fixos (almoço, ritual) não abrem.

## Impacto
Só cliente: `DayDetailDialog.tsx` (cartão exportado), `ActivityDetailDialog.tsx` (novo), `PlanPreview.tsx`. Sem BD, sem IA, sem dados novos.

## Esforço
S.
