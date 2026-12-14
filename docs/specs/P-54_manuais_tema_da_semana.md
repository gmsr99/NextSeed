# P-54 · Manuais: as atividades nascem do tema do índice dessa semana

Origem: Elton, nota no Testes NexSeed, até 11 dez (nota 4). Missão: Plano à medida de cada criança.

**Problema.** Com um manual com índice, o plano recebia os temas da semana como contexto, mas a IA podia escolher outro assunto, misturar os temas ou não dizer a página.

**Proposta** (`src/lib/manualTopics.ts`, `src/lib/geminiPlanner.ts`):
1. **Tema por bloco, pela ordem.** Os temas da semana já vêm do índice a partir de "Onde vão neste manual?" (I-16, `buildAnnualPlan`). Agora cada bloco dessa disciplina recebe o seu tema, pela ordem dos dias: o 1.º bloco de Matemática leva o 1.º tema, o 2.º o seguinte; com mais blocos do que temas, os últimos consolidam o último. Vários manuais na mesma disciplina: cada um com o seu índice (já era assim na repartição; os temas entram pela ordem em que estão).
2. **Página.** Quando o índice tem páginas, o pedido diz "a ficha ou o exercício é a página N" e a descrição diz "página N". Nunca se copia o texto do manual.
3. **Confirmação depois da resposta.** Cada atividade com tema do manual tem de ter uma palavra do tema (ou a raiz, para plurais) ou a página. As que fugirem pedem-se outra vez, só esses blocos, como no T-26. Fica registado só em contagens (`manual_blocos`, `manual_fora_do_tema`, `manual_fora_no_fim`, no evento `plan_join_repaired`).
4. **Semana seguinte.** Continua onde esta acabou: a repartição já parte do que falta (e do que a família confirma no fecho da semana); o teste confirma que, de uma semana para a outra, cada manual avança sem saltar nem repetir.

**Fica igual.** "Lição seguinte" sem índice: a atividade continua a chamar-se "Lição seguinte do manual" (não há tema para seguir).

**Testes.** Unitários com índices de exemplo (`manualTopics.test.ts`); plano real na conta de demonstração, verificado à mão depois de publicar (relatório da noite 6, exemplo antes e depois). Sem migração; a IA recebe só os títulos e as páginas do índice (como antes). Esforço M.
