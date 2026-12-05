# Relatório · Rumo do ano e Áreas de Aprendizagem num só separador (P-46)

5 de dezembro de 2026 · para o Elton

## 1. O que mudou na app

- O menu tem agora uma só entrada, **Rumo do ano**, no grupo Aprender. As Áreas de Aprendizagem saíram do menu: são a vista **Áreas** do Rumo do ano.
- O Rumo do ano tem duas vistas, em separadores no topo da página. O **Calendário** mostra o ano por períodos e semanas, como antes. As **Áreas** mostram cada disciplina com os conteúdos e o estado de cada um.
- A criança escolhida no topo mantém-se ao mudar de vista. A página abre na última vista usada naquele dispositivo.
- No topo há a faixa **Ritmo do ano**: uma linha, sem alarme, por exemplo "Bom ritmo · faltam cerca de 2 temas por semana até 30 de junho". Ao tocar, abre o mesmo detalhe por disciplina que o Início mostrava.
- **Um conteúdo, um painel:** tocar numa matéria, em qualquer das vistas, abre o mesmo painel. É lá que se muda o estado (a aprender, em progresso, dominado), e a mudança vê-se logo na outra vista.
- A caixa **O ano** do Início abre o Rumo do ano, no Calendário.
- Links e favoritos antigos (`/learning-areas`) continuam a funcionar e levam à vista Áreas.
- Quando falta alguma coisa, a página diz o que fazer, sem culpa: sem ano escolar (com um botão para a ficha da criança), um ano fora do currículo (o aviso que já existia) ou nada marcado (para que serve marcar e onde se faz).
- Há uma visita guiada nova ao Rumo do ano e o manual foi atualizado, com a entrada "Onde estão as Áreas de Aprendizagem?".
- Sem mudanças na base de dados. Os estados e o que querem dizer são os mesmos, e o plano semanal lê-os como antes.

## 2. Testes, por ordem (para ti e para a Andrea)

| Teste | Quem | O que fazer | O que deve acontecer |
|---|---|---|---|
| V-126 | Andrea | Menu › Rumo do ano; escolher outra criança; passar entre "Calendário" e "Áreas"; usar o "voltar" do browser | Uma só entrada no menu; a criança mantém-se; o "voltar" regressa à vista anterior; a faixa "Ritmo do ano" abre o detalhe |
| V-127 | Andrea | Início › tocar na caixa "O ano"; abrir um favorito antigo de nexseed.pt/learning-areas | A caixa abre o Calendário; o favorito abre a vista Áreas, sem erro |
| V-128 | Andrea | Áreas › tocar num conteúdo › "Em progresso"; depois Calendário › Por disciplina › o mesmo conteúdo | O mesmo painel e o mesmo estado nas duas vistas; no fim, repor o estado que tinha |
| V-129 | Andrea | Abrir o Rumo do ano pela primeira vez num dispositivo; depois Ajuda › "Onde estão as Áreas de Aprendizagem?" | Aparece a visita guiada (faixa, vistas, painel); a entrada da ajuda leva à vista Áreas |

Tu ficaste só com a Financinhas (relatório do I-45). Para ti, o teste é o contrário: o Rumo do ano não aparece, e um link para ele volta à Financinhas.

## 3. O que ficou por fazer, e porquê

- **Links nos emails:** nenhum email nem PDF aponta para o Rumo do ano ou para as Áreas. Não foi preciso mexer em funções, e por isso a origem "email" do novo contador ainda não aparece.
- **"Hoje" no Início:** marcar uma atividade como feita no Hoje nunca mudou o estado dos conteúdos. Quem o muda é o fecho da semana, e esse continua igual: grava os mesmos estados e atualiza as duas vistas (testado).
- **A cobertura do currículo** (a análise por criança) continua em Crianças e no Portefólio. Não entrou nas Áreas, para não alargar a missão.

## 4. Decisões que tomei sozinho (confirma, por favor)

1. **A caixa "O ano" abre o Calendário**, porque responde à pergunta mais frequente ("o que dou esta semana?"). O ritmo continua na faixa do topo, a um toque do detalhe. O detalhe do ritmo saiu do Início e passou para essa faixa.
2. **Marcar passa a ser no painel:** a marcação rápida no círculo do Calendário e os botões 1–3 das Áreas passaram a abrir o painel. Custa mais um toque, mas o sítio para marcar é sempre o mesmo, como pediste ("um conteúdo, um painel").
3. **Rumo do ano no grupo Aprender** do menu, no lugar das Áreas.
4. **"A família"** (todas as crianças lado a lado) só existe no Calendário. Nas Áreas aparece a primeira criança.
5. **Ajuda "i"** com o componente da app, e não com o Tooltip do shadcn: o do shadcn não abre ao toque no telemóvel (decisão do T-20). Cumpre teclado, toque e leitor de ecrã.
6. **Sem cor no ritmo** nas primeiras 4 semanas, e também quando o rumo ainda não previa nada até hoje. Assim, nunca aparece cor de atraso sem metas.
7. **Contador de aberturas** (`rumo_opened`): guarda só a vista e a origem (menu, início, link, redirecionamento, troca de vista). Nada das crianças.

## 5. Riscos e o que não testei

- Tudo foi testado com a conta de demonstração (crianças fictícias), no Chromium, no computador e a 375 px. Não testei num iPhone real nem na app instalada; na app instalada, fecha e volta a abrir para apanhar a versão nova.
- **Melhorias feitas de passagem:**
  - As Áreas cabem no telemóvel: as disciplinas ficam numa fila que desliza.
  - Os botões de estado têm nome para leitores de ecrã.
  - A entrada do menu fica destacada nas sub-rotas.
  - A confirmação "Guardado" aparece dentro do painel; antes, um aviso flutuante obrigava a carregar duas vezes em Escape.
- **T-21 resolvido:** as ajudas "i" reabriam sozinhas depois do Escape quando o rato estava parado por cima. O browser simula passagens do rato quando o conteúdo muda. Agora só reabrem quando o rato sai e volta. O teste que falhava 1 vez em 3 passou 5 vezes seguidas, e a bateria completa passou toda (25 de 25).
- A Vercel publicou as fases 1 e 2: confirmei pelos textos novos no código servido em nexseed.pt, porque o token da Vercel não está neste Mac.

## Estado técnico

- Tipos: 0 erros · lint: 0 erros (24 avisos, os de sempre) · 495 testes unitários · build a passar · 25 testes ponta a ponta.
- Sem migrações, sem funções publicadas, sem dados alterados (os testes repõem o estado da conta de demonstração).
- Detalhe: `docs/specs/P-46_rumo_do_ano_unificado.md` e `docs/PROGRESSO_RUMO.md`.

## Fase 4 · Cobertura na vista Áreas e "A família" (5 dez)

### O que mudou
- **Cobertura na vista Áreas.** Por cima da lista está agora o bloco **Cobertura das Aprendizagens Essenciais**, para a criança escolhida.
  - Abre fechado: uma linha diz o que a criança já tocou, por exemplo "C1 já tocou em 12 conteúdos das Aprendizagens Essenciais, 4 deles dominados".
  - "Ver cobertura" mostra, por disciplina e período, só o que já foi tocado (em progresso e dominado). Nunca mostra o que falta, nem "a aprender", nem barras de proporção.
  - Tem uma ajuda "i".
  - É o mesmo relatório que já existia em Crianças, não uma segunda versão.
- **Fora do âmbito** (5.º ano ou acima): não há bloco, só o aviso que já existia.
- **Crianças:** o relatório da criança tem agora o link "Ver no Rumo do ano › Áreas". O resto de Crianças e o Portefólio ficam como estavam.
- **"A família" ao passar para as Áreas:** abre a última criança que escolheram nesse dispositivo. Antes, abria sempre a primeira. Ao voltar ao Calendário, volta "A família".
- **Manual:** a secção "Rumo do ano" diz onde está a cobertura.

### Uma decisão que tomei (e porquê)
A missão supunha que o relatório de cobertura usava a análise com IA (`analyze-curriculum-coverage`). Não usa: calcula a partir dos estados que marcam no Rumo do ano e no fecho da semana. A análise com IA só existe no Portefólio, para ligar atividades ao currículo.

Por isso o bloco não chama a IA nenhuma vez, e o custo por família não sobe. O relatório só carrega quando tocam em "Ver cobertura".

### Teste
| Teste | Quem | O que fazer | O que deve acontecer |
|---|---|---|---|
| V-148 | Andrea | Rumo do ano › Áreas: ver o bloco e tocar em "Ver cobertura". Depois, no Calendário: escolher uma criança, depois "A família", e passar para Áreas e de volta | O bloco aparece fechado, com uma linha do que já foi tocado. "Ver cobertura" mostra só o que foi tocado. Nas Áreas aparece a criança escolhida antes; no Calendário volta "A família" |

### O que não consegui testar
- **"A família" com dados reais de duas crianças com rumo.** Na família de demonstração só a C1 tem rumo, porque a C2 está no pré-escolar. O teste fez o browser ver a C2 como "1º ano", sem mudar os dados. O V-148 confirma com as vossas crianças.
- **A criança de 5.º ano** também foi simulada só no browser.
- **Pré-escolar:** o bloco aparece, mas a linha de resumo diz "Quando marcarem conteúdos…", porque o Rumo do ano não carrega estados para o pré-escolar. "Ver cobertura" mostra o que houver.
- Não testei num iPhone real nem na app instalada.
