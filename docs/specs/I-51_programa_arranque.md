# I-51 · Programa de arranque e feedback mensal (ARR-01)

Pedido do Elton (missão da noite 1, 8 dez 2026). No projeto claude.ai chama-se **ARR-01**; no backlog, **I-51**. Liga-se ao I-04 (cupão `ARRANQUE50`).

## Problema
O programa de arranque troca metade do preço por feedback: 50 % durante 3 meses, para até 20 famílias, em troca de um formulário curto no fim de cada mês. Hoje a app não sabe quem está no programa, não pede as respostas na altura certa e a equipa não tem onde as ler nem como saber a quem retirar o cupão.

## Proposta
1. **Inscrição** (`program_enrollments`): nasce quando o webhook do Stripe recebe uma subscrição paga com o cupão `ARRANQUE50` (I-04); até lá, a equipa cria-a à mão (SQL ou página da equipa). Estado `ativo`, `terminado` ou `saiu`.
2. **Rondas**: o mês *k* do programa (1, 2, 3) termina em `entered_at + k meses`. O cartão aparece no Início **5 dias antes** do fim de cada mês e fica até ao fim desse mês. Depois de responder, desaparece até à ronda seguinte. Uma família fora do programa nunca o vê.
3. **Prazo passado**: se o mês acaba sem respostas, o cartão mostra **uma vez** a mensagem do prazo (com "Responder agora": ainda se pode responder). Na página da equipa aparece "Retirar cupão no Stripe" até a equipa marcar "feito".
4. **Formulário** com o motor de `src/lib/feedback` e o `SurveyDialog` (perguntas e textos exatamente como no pedido). Respostas em `program_feedback.answers` (jsonb), validadas no cliente **e** na base de dados (`program_answers_valid`).
5. **Página da equipa** `/equipa/programa` (só `team_admins`, também protegida pela RLS): lista paginada com o código da família (nunca nome nem email), entrada, mês atual, estado e data de cada ronda; respostas por família; resumo por ronda (média das perguntas 1 e 3, contagem da 2, respostas abertas); "Exportar CSV" sem nomes nem emails; aviso do cupão.

### Textos (exatos)
- Título: "Como correu este mês?"
- Texto: "São 3 minutos. É com as tuas respostas que decidimos o que melhorar a seguir, e é isto que mantém o teu preço do programa no próximo mês."
- Botão: "Responder agora"
- Depois de responder: "Obrigado. Lemos tudo. O preço do programa mantém-se no próximo mês."
- Prazo passado: "Este mês não recebemos as tuas respostas, por isso o próximo mês já vai ao preço normal. Continuas com tudo: o teu plano, o teu portefólio e os teus registos. Se quiseres, responde na mesma; ajuda-nos muito."
- Por baixo das caixas de texto: "Não escrevas nomes nem dados das crianças; basta dizeres o que aconteceu."

### Perguntas
1. Este mês, a NexSeed poupou-te tempo? Nada · Um pouco · Bastante · Muito (`q1`)
2. O que te foi mais útil? (até 2) Plano semanal · Rumo do ano · Diário · Portefólio e relatórios · Financinhas · Comunidade e agenda · Outra (`q2`)
3. De 0 a 10, quanto recomendavas a NexSeed a uma família amiga? (`q3`)
4. Se pudesses mudar uma coisa no próximo mês, o que seria? (obrigatória, mínimo 10 caracteres) (`q4`)
5. Rondas 1 e 2: Mais alguma coisa que nos queiras dizer? (opcional) (`q5`). Ronda 3: Vais continuar depois do programa? Sim · Ainda não sei · Não (`q5_continuar`), Porquê? (opcional, `q5_porque`).

## Critérios de aceitação
- Família fora do programa: nenhum cartão, nenhuma consulta pesada (uma leitura pequena, tolerante à falta da tabela).
- Cartão só entre `fim do mês − 5 dias` e o fim do mês; desaparece depois de responder; mensagem do prazo uma só vez por ronda (por dispositivo).
- O cartão fica **depois** do "Hoje" e não atrasa o Início (carrega à parte; enquanto carrega, não ocupa espaço).
- Não se responde a uma ronda antes de ela abrir (BD); cada ronda uma vez por família (BD); respostas fora da estrutura recusadas (BD).
- Equipa: lê tudo, gere inscrições, marca "cupão retirado"; família: lê a sua inscrição, lê e escreve só as suas respostas; anon nada.
- CSV sem nomes nem emails (só o código da família `P-XXXXXX`).

## Impacto técnico
- BD: **051** `program_enrollments`, `program_feedback`, funções `program_answers_valid`, `program_round_opens_at`, `program_family_code`. Reversão em `supabase/rollback/051_programa_arranque.sql`; testes `supabase/tests/090_programa.test.sql`.
- Lógica: `src/lib/programa.ts` (datas, rondas, validação, CSV, resumo); instrumento em `src/lib/feedback/instruments.ts` (`ARR`).
- Motor de feedback: tipos novos `scale_0_10`, `maxChoices`, `required`, `minLength`, nota própria por instrumento; o `SurveyDialog` ganha um modo sem gravação em `feedback_answers` (o programa grava em `program_feedback`).
- Ecrãs: `ProgramFeedbackCard` no Início; página `/equipa/programa` (rota da equipa, entrada "Programa de arranque" no menu da equipa).
- Exportação (`export-family-data`) já inclui as duas tabelas (I-04); apagar a conta: caem em cascata com a família.
- Webhook (I-04): cria a inscrição quando chega uma subscrição paga com o cupão.

## Riscos RGPD
- Dados novos: opiniões do adulto sobre a app e a decisão de continuar. Nenhum dado de criança é pedido; a nota por baixo das caixas pede para não escrever nomes. A equipa vê só um código da família, nunca nome nem email.
- Texto livre pode trazer dados de crianças por engano: a equipa trata como sensível e não copia para fora da app sem anonimizar.
- Acrescentar ao doc 04: "respostas do programa de arranque (opinião do adulto), guardadas enquanto a conta existir".

## Esforço
M.
