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

### Testes NexSeed (entrega 1)
- Secção 1, por baixo da nota sobre o "Para explicar" (g e j): `Resposta (3 dez): feito. Em todas as atividades, a descrição passa a começar por "Objetivo:" e a acabar com "Para explicar:" com a regra e exemplos reais (no teu exemplo: antes de e e i, o g soa como j, gelado, girafa; antes de a, o, u, soa como em gato). Chega à app quando a Vercel voltar a publicar (B-11, à espera do Gil). Teste V-104.`

### NexSeed | Backlog (3 dez, entrega 2: P-43, P-44, T-17)
- Linha nova a seguir à P-45: `P-43 | Ver Mundo em qualquer dia, de manhã, à tarde ou o dia todo, um ou vários dias por semana, em vez de "Sexta-feira" fixa | Elton, nota de 2 dez no Testes NexSeed; especificação de 27 nov (VM_01) | A/A | M | Feito a 3 dez: cartão "Ver Mundo esta semana" no Planeador com cada dia e a parte do dia; "A vossa semana" é o ponto de partida; sem nada escolhido não há Ver Mundo. Chega às famílias quando a Vercel publicar (B-11). V-105 a V-108`
- Linha nova a seguir à P-43: `P-44 | Início › "Ver o dia": ver as atividades de hoje em detalhe, como no guia do email | Elton, nota de 2 dez no Testes NexSeed | A/A | S | Feito a 3 dez: janela com modo, objetivo, como se faz, "Para explicar", materiais, duração e portefólio. Chega às famílias quando a Vercel publicar (B-11). V-109`
- Linha nova a seguir à T-18: `T-17 | "Mostrar à criança": cada atividade ficava com uma palavra por linha e a caixa de marcar saía do cartão | Elton, imagem no Testes NexSeed | A/A | S | Feito a 3 dez: os dias só ficam lado a lado com largura para o texto. Chega às famílias quando a Vercel publicar (B-11). V-110`
- Tabela "Para testar", linhas novas:
  - `V-105 | Planeador › Ver Mundo esta semana (família que nunca mexeu em "A vossa semana") | Abrir o Planeador e gerar o plano | Sem nada escolhido, não há Ver Mundo: a sexta é um dia de estudo como os outros (P-43)`
  - `V-106 | Planeador › Ver Mundo esta semana | Pôr Ver Mundo à quarta "à tarde" e à sexta "o dia todo"; escrever o que está planeado; gerar | A quarta tem estudo de manhã e a Ver Mundo à tarde; a sexta é só a Ver Mundo, com o registo e o encerramento (P-43)`
  - `V-107 | Planeador › Ver Mundo esta semana | Tocar em "Esta semana não" e gerar | Nenhuma saída no plano; na semana seguinte volta o que está em "A vossa semana" (P-43)`
  - `V-108 | Planeador › Descarregar PDFs, com o plano da V-106 | Abrir o Horário | A quarta à tarde e a sexta mostram a Ver Mundo nos dias certos; os planos antigos imprimem como antes (P-43)`
  - `V-109 | Início, num dia de aulas com plano | Tocar em "Ver o dia" | Abre o dia com cada atividade em detalhe: objetivo, como se faz, "Para explicar", materiais e portefólio (P-44)`
  - `V-110 | Início › Mostrar à criança, no portátil e no telemóvel | Abrir a semana | Cada atividade lê-se em linhas normais e a caixa de marcar fica dentro do cartão (T-17)`

### Testes NexSeed (entrega 2)
- Nota "Tira o sexta-feira…": `Resposta (3 dez): feito. No Planeador, o cartão passa a "Ver Mundo esta semana": escolhem o dia (ou os dias) e a parte do dia (manhã, tarde, dia todo). Sem nada escolhido não há Ver Mundo. Chega à app quando a Vercel voltar a publicar (B-11). Testes V-105 a V-108.`
- Nota "No Dashboard, quando clicamos em ver o dia…": `Resposta (3 dez): feito. "Ver o dia" abre as atividades de hoje com o objetivo, como se faz, o que explicar, os materiais e o que guardar para o portefólio. Teste V-109.`
- Nota "Esta página está com erro de leitura da imagem": `Resposta (3 dez): corrigido. Era a página "Mostrar à criança": em ecrãs médios os cinco dias ficavam espremidos. Agora só ficam lado a lado quando há largura. Teste V-110.`

### NexSeed | Backlog (3 dez, entrega 3: P-35, P-42, R-16, R-17, T-19)
- **P-35**, coluna Estado: `Feito a 3 dez: o Rumo do ano abre em "O ano", uma tabela disciplina × período com os temas, os já dados e os primeiros temas; um toque abre "Por disciplina", onde se marca o que foi dado. Chega às famílias quando a Vercel publicar (B-11). V-112`
- **P-42**, coluna Estado: `Feito a 3 dez: o email leva tudo o que se imprime (horário, guia, mapa das crianças, folha da semana, Financinhas e leitura). Função send-weekly-plan publicada a 3 dez (família e destinatários vêm do login, T-19). Os PDF novos seguem quando a Vercel publicar (B-11). V-113`
- Linhas novas a seguir à R-15: `R-16 | Mapa da criança: sugerir as tarefas da casa pela idade | Elton, nota de 2 dez | M/A | S | Feito a 3 dez: três tarefas pela idade, com desenho, e uma linha livre. V-111` e `R-17 | Mapa visual do pré-escolar só com imagens simples, também nas tarefas | Elton, nota de 2 dez (com imagem) | M/A | S | Feito a 3 dez: desenhos grandes com a caixa; a legenda clara é só para o adulto. V-111`
- Linha nova a seguir à T-17: `T-19 | Emails em nome da família: o email do plano aceitava o destinatário e a família do pedido, sem limite; o convite devolvia erros internos e qualquer membro podia convidar | Revisão técnica de 3 dez | A/A | S | Feito a 3 dez: família e destinatários vêm do login; só PDF; limite diário (migração 045); convite só pelo responsável, registado antes de criar a conta. V-114`
- Tabela "Para testar": V-111 a V-114, iguais às do `BACKLOG.md`.

### Testes NexSeed (entrega 3)
- Nota "Quando se abre o rumo ao ano…": `Resposta (3 dez): feito. O Rumo do ano abre em "O ano": uma tabela com as disciplinas e os três períodos, e um toque leva à lista onde marcam o que já deram. Teste V-112.`
- Nota "Sobre o mapa para a criança… tarefas…": `Resposta (3 dez): feito. "As minhas tarefas" já vem com três tarefas da idade de cada criança, com desenho, e uma linha livre para as vossas. Teste V-111.`
- Nota "Sobre o mapa visual da criança que está na pré…": `Resposta (3 dez): feito. No pré-escolar, as atividades e as tarefas são só desenhos grandes com a caixa; há uma legenda pequena e clara, só para vocês. Teste V-111.`
- Nota "Quando geramos o plano… só está a enviar 3 documentos": `Resposta (3 dez): feito. O email passa a levar tudo o que se imprime: horário, guia, mapa das crianças, folha da semana, Financinhas e leitura. Teste V-113.`
- Nota "Fui convidado para me juntar a uma conta…": `Resposta (3 dez): corrigido. A tua conta já está na família certa e a família vazia foi apagada. O convite foi corrigido para não voltar a acontecer: quem é convidado entra logo na família de quem convidou. Testes V-103 e V-114.`

### NexSeed | Backlog (3 dez, entrega 4: T-02, T-03, T-04)
- **T-02**, coluna Estado: `Feito a 3 dez: 0 erros no verificador de tipos (eram 64) e 0 erros de lint (eram 9). Os tipos da base de dados passam a ser gerados a partir da produção. O CI corre o typecheck e o lint.`
- **T-03**, coluna Estado: `Feito a 3 dez: apagados Forum.tsx, Community.tsx, ParentTraining.tsx e o conteúdo que só elas usavam.`
- **T-04**, coluna Estado: `Feito a 3 dez: apagado (já não era usado).`

### NexSeed | Backlog (3 dez, entrega 5: T-20)
- Linha nova a seguir à T-19: `T-20 | Ajuda curta ("i") em toda a app: um só componente, acessível por teclado e leitor de ecrã, que abre ao toque; em conceitos da NexSeed e estados | Pedido do Elton, 2 e 3 dez | M/A | S | Feito a 3 dez: em 18 sítios (Início, Rumo do ano, Planeador, Diário, Portefólio, Fecho da semana, Agenda, Definições). Chega às famílias quando a Vercel publicar (B-11). V-115`
- Tabela "Para testar", linha nova: `V-115 | Rumo do ano, Início e Planeador (também no telemóvel) | Tocar no "i" junto de "Rumo do ano", "Semana leve", "Fechar a semana" e dos PDF | Abre uma explicação curta; fecha ao tocar outra vez ou com Esc (T-20)`

### NexSeed | Backlog (3 dez, entrega 6: Agenda Minha família)
- Tabela "Para testar", linhas novas (trabalho de 27 nov, agora publicado):
  - `V-116 | Agenda › Minha família (com um desporto ou atelier ao sábado ou ao domingo, em Extracurriculares) | Abrir o mês | O desporto aparece em todos os sábados (ou domingos) do mês, a laranja; antes só apareciam de segunda a sexta (P-24)`
  - `V-117 | Agenda › Minha família | Ver uma semana com plano guardado que tenha Ver Mundo (ou uma saída) e uma semana sem saídas | A Ver Mundo aparece a roxo no dia em que o plano a pôs, uma vez (não uma por criança), com o título da saída; uma semana sem saídas no plano não mostra nenhuma; sem plano, também não (P-24)`
  - `V-118 | Agenda › Perto de nós › encontro semanal (só depois da migração 041) | Tocar em "Todas as semanas" | O encontro aparece em "Minha família" em todas as semanas até ao fim da repetição; "Só esta vez" põe só o próximo (I-03a)`

### NexSeed | Backlog (3 dez, entrega 7: I-08)
- **I-08**, coluna Estado, acrescentar no fim: `3 dez: trabalho de 28 nov publicado (celebrações "por confirmar", entrada discreta em Metodologias e Definições), mas abrir a todas as famílias fica atrás de um interruptor desligado até ao parecer do jurista (pergunta 12, Art. 9.º) e ao parágrafo da Política de Privacidade, que não foi publicado. Para ligar: o jurista revê, o Elton aprova o texto, muda-se o interruptor.`

### Testes NexSeed (entrega 8: Missão desta semana)
- Por baixo de V-68, V-69, V-70 e V-71: `Nota (3 dez): este teste passou a ter um teste automático que reproduz o "Deve acontecer"; o V-68 corre também na app, com uma conta de demonstração. Continua a valer a pena confirmares na tua conta.`
- Por baixo de V-69: `Atualização (3 dez): desde o P-43, todas as saídas são Ver Mundo. Em vez de "Saída (tarde)" e "Saída (manhã)", o horário mostra a Ver Mundo nesses dias; o resumo diz "Ver Mundo à terça à tarde, à quarta de manhã".`

### NexSeed | Backlog (3 dez, entrega 9: T-13, B-05)
- **T-13**, coluna Estado: `Feito a 3 dez: tag selo-2026-11 no commit 51350ea (último de novembro no main), no GitHub. O git bundle completo está em Desktop/Projetos/NexSeed App/Proveniencia/NexSeed_selo-2026-11_2026-12-03.bundle: falta copiá-lo para a pasta Proveniência do Drive e marcá-lo só de leitura.`
- **B-05**, coluna Estado, acrescentar: `3 dez: o script tem o modo ./scripts/backup-semanal.sh --verificar, que confirma ferramentas, variáveis e pasta sem exportar nada. Continua à espera do Gil (pg_dump 17, gpg, .env.backup com a password da BD e a frase de cifra).`

### Sheet de proveniência
- Linha nova para o selo: `2026-12-03 · selo-2026-11 · Claude · Tag anotada do selo mensal de novembro (commit 51350ea) e bundle completo · T-13 · Sim · Claude Opus 5.5 · — · selo · https://github.com/gmsr99/NextSeed/releases/tag/selo-2026-11 · CLAUDE.md (proveniência) · Elton (modo autónomo, 3 dez) · 2026-12-03`

### NexSeed | Backlog (3 dez, fim do dia: B-11)
- **B-11**, coluna Estado: `Resolvido a 3 dez (à tarde): o repositório voltou a abrir sem login e a Vercel publicou o main; nexseed.pt já mostra o trabalho de 3 dez. Continua por decidir a solução de fundo (Vercel Pro ou repositório na organização da NexSeed), Q-12.`
- Onde o Estado diz "Chega às famílias quando a Vercel publicar (B-11)" (P-35, P-36, P-39, P-41, P-43, P-44, P-45, R-16, R-17, T-17, T-20): trocar por `Publicado a 3 dez.`

### Missões do Gil (3 dez, fim do dia)
- Secção 3, "Experimentar com uma família", acrescentar: `3 dez: experimentado com a família de demonstração (fictícia, conta da equipa): a função respondeu "enviado" e o modo de teste não gastou o envio da semana. Pode passar para Feito.`
- Secção 4, "Montar e fazer o primeiro backup", acrescentar: `3 dez: antes do primeiro backup, ./scripts/backup-semanal.sh --verificar diz o que falta (pg_dump 17, gpg, .env.backup) sem exportar nada.`
- Secção 6, B-11, acrescentar: `3 dez à tarde: o repositório voltou a abrir e a Vercel publicou o main. Obrigado. Falta decidir a solução de fundo (Pro ou organização).`
- Secção 7, Feito, linhas novas: `Migrações 043 a 046 aplicadas e verificadas · feito a 3/12 pelo Claude` · `Funções generate-weekly-plan, send-weekly-plan, invite-family-member e delete-family-account publicadas · feito a 3/12` · `Selo de novembro (tag selo-2026-11) · feito a 3/12; bundle por copiar para o Drive`

### NexSeed | Backlog (3 dez: decisão)
- **T-19**, coluna Estado, acrescentar: `Decisão do Elton (3 dez): o email do plano continua a seguir em cópia oculta para os emails da equipa, com os PDF.`

## Aplicado

- **3 dez (sincronização pelo Claude com os conectores Google):** Sheet de proveniência: linhas `b22b4d2921` (merge do modo autónomo) e `395957bf52` (chore do modo autónomo), no topo.

Feito diretamente nos Docs pelo agente, antes do modo autónomo (registo para consulta):

- **3 dez:** Backlog: linhas T-16 e V-103 acrescentadas; I-08 com o convite da Tradição dado à F-01 e à família do Elton; T-15 publicado e B-11 com o site parado. Missões do Gil: convite da Tradição em "Feito"; secção 1 dada como feita; nota de 3 dez no B-11 (secção 6); lembrete de domingo corrigido e sessão no Mac em "Feito". Sheet: commits até `5b53d34ba6` (T-16).
- **2 dez:** Backlog: B-02, B-06, B-10, I-08, P-26, I-03a espelhados; linhas T-15 e V-102. Missões do Gil: missões de 1 dez passadas para "Feito". Sheet: commits de 1 e 2 dez.
