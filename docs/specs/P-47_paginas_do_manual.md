# P-47 · Páginas do manual no plano da semana

Origem: nota do Elton de 7 dez no Doc "Testes NexSeed": "Porque é que agora o plano da semana já não indica quais as páginas dos manuais/PDFs que são para fazer? Ele está a seguir o plano de estudos tendo em conta os índices facultados e o ponto em que estamos nos manuais?"

## Problema
O rumo do ano reparte cada manual pelas semanas (`annualPlan.ts`, `sliceLabel`) e o plano semanal passa essas linhas à IA com o pedido de citar as páginas. As páginas só aparecem se o modelo se lembrar. Desde as regras de 3 dez (P-36, P-39, P-45), deixou de se lembrar.

Confirmado a 8 dez com a conta de demonstração (C1, 2.º ano; Matemática "Pelo índice" com páginas, Português em "Lição seguinte" sem índice, Estudo do Meio em "Lição seguinte" com índice):
- semana de 7 dez: semana de balanço no rumo (fim do 1.º período), por isso sem linhas de manual;
- semana de 4 jan: o rumo dá "Tema 1 (pp. 6–10)", "Lição seguinte" e "Lição 1". Das 23 atividades geradas, nenhuma refere páginas, o manual ou a lição.

## Proposta (a versão mais pequena)
- A app faz, a partir das linhas do rumo da semana (`fromManual`), uma linha por manual: `📖 <manual>: <tema> (pp. 24–27)`; "Lição seguinte" sem índice: `📖 <manual>: lição seguinte`; com índice: `📖 <manual>: lição seguinte (previstas: …)`. Função `manualWeekLines` em `src/lib/manualWeek.ts`.
- Guarda-se com o plano, em `weekly_plans.weekly_content`, na chave reservada `_manuais` (`{ <child_id>: "linha\nlinha" }`), sem migração. O plano de uma semana passada mostra as páginas dessa semana, mesmo que o manual mude.
- Aparece no Planeador (quadro "Manuais desta semana", por cima dos separadores), no "Ver o dia" do Início e no guia de atividades em PDF (quadro "Manuais desta semana", sem o emoji, porque a fonte do PDF não o tem). O email leva os mesmos PDF.
- A instrução à IA para citar as páginas mantém-se.

## Critérios de aceitação
- Manual "Pelo índice" com páginas: o Planeador e o guia em PDF dizem que páginas fazer nesta semana, em todas as disciplinas com manual.
- "Lição seguinte": aparece "lição seguinte" (e as lições previstas, se houver índice).
- Planos guardados antes abrem sem erro, sem o quadro.
- Testes unitários da função que monta a linha.

## Impacto e riscos
- Ecrãs: Planeador, Início ("Ver o dia"), guia em PDF. BD: nenhuma migração (campo jsonb que já existe). Edge functions: nenhuma. IA: sem mudança no pedido.
- RGPD: não envia nada de novo à IA nem a terceiros. INS-05: só nome do manual, título do tema e números de página.
- Regressões: o `weekly_content` que a família escreve continua igual (a chave `_manuais` é separada ao carregar e junta ao guardar).

Esforço: S/M.
