# Sincronização com os Google Docs

Desde 3 dez 2026 (modo autónomo), o agente não abre os Google Docs, os Sheets nem o Drive. Tudo o que devia ir para lá fica escrito aqui, no mesmo commit que muda o `BACKLOG.md`. O Elton aplica as alterações e diz no chat o que fez; nessa altura as entradas passam de "Por aplicar" para "Aplicado".

Cada entrada diz em que documento, onde (linha, coluna ou secção) e o texto exato. Edições pontuais: nunca recriar o documento, para não perder comentários nem o link.

**Arrumação do Doc do Backlog (desde 3 dez):** as linhas são as mesmas do `BACKLOG.md`, mas o Doc tem uma secção **✅ FEITO**, no fim, com os itens feitos (estado "Feito" ou "Publicado"). No repositório esses itens continuam na sua secção E. Por isso, cada entrada para o Doc do Backlog:
- localiza a linha pelo **ID** (procurar o ID no Doc), nunca por "a seguir à linha X";
- diz se a linha fica na sua secção E ou se vai para **✅ FEITO**:
  - item que passa a feito: mudar o Estado e **mover a linha para ✅ FEITO**;
  - item novo já feito: acrescentar diretamente em **✅ FEITO**;
  - item novo por fazer ou bloqueado: acrescentar na secção E indicada;
- linhas da tabela "Para testar" (V-NN) e perguntas (Q-NN): como antes, nas suas tabelas no topo.

| Documento | Link |
|---|---|
| NexSeed \| Backlog (espelho do `BACKLOG.md`) | https://docs.google.com/document/d/1wXtLr3gHcJ5vKpuQ9a0mkORafchokye2dOJDw0dN_Cw/edit |
| Testes NexSeed | https://docs.google.com/document/d/104uet4031oozWlBr10oaEdndpFG8S8FZ0vjePL5kA4M/edit |
| Missões do Gil | https://docs.google.com/document/d/1o1G8ZTF2-7OUiysYe74OAwc4dTfd37IyjiC9hyFHDq8/edit |
| NexSeed \| Registo de proveniência do código (Sheet) | https://docs.google.com/spreadsheets/d/1_DU-AgUHTfi-TxfmJF6mk5M7b-8H9IfYaZV-kmHN0pM/edit |

## Por aplicar

### NexSeed | Backlog (5 dez, I-45 fase 1)
- Linha nova na secção E11 · Financinhas (por fazer, fica na E11): `I-45 | Separar a navegação da NexSeed e da Financinhas: a família liga ou desliga a Financinhas; cada adulto escolhe NexSeed, Financinhas ou as duas | Elton, 5 dez | A/A | L | Fase 1 publicada a 5 dez: migração 047; Definições › "O que uso na app"; menu, Planeador, Relatórios, manual e PDF do email só mostram a Financinhas a quem a usa. Fases 2 a 5 em curso. V-119`
- Tabela "Para testar", linha nova: `V-119 | Definições › O que uso na app (conta do Elton e da Andrea) | O Elton desmarca "NexSeed"; a Andrea desmarca "Financinhas" | A Andrea deixa de ver a Financinhas; a família continua com ela e o Elton continua a vê-la (I-45)`

### NexSeed | Backlog (5 dez, I-45 fase 2)
- **I-45**, coluna Estado, acrescentar: `Fase 2 publicada a 5 dez: espaço Financinhas com aspeto próprio, seletor de espaço no topo para quem usa as duas, guardas de rota com mensagem, entrada no último espaço usado. V-120, V-121`
- Tabela "Para testar", linhas novas:
  - `V-120 | Entrar com a conta do Elton depois de escolher só a Financinhas | Entrar; depois abrir nexseed.pt/weekly-planner | Abre logo a Financinhas, com o logótipo e as cores dela e um menu só dela; o link do Planeador volta à Financinhas com a mensagem "Essa página é da NexSeed" (I-45)`
  - `V-121 | Conta com as duas | Usar o seletor no topo; sair e voltar a entrar | O seletor muda de espaço; ao voltar a entrar, a app abre no último espaço usado (I-45)`

### NexSeed | Backlog (5 dez, I-45 fase 3)
- **I-45** (secção E11, fica na E11), coluna Estado, acrescentar: `Fase 3 publicada a 5 dez: no arranque, "O que querem usar?" (NexSeed, Financinhas ou as duas), com caminho curto só para a Financinhas; quem junta a NexSeed mais tarde faz só os passos que faltam; quem aceita um convite escolhe o que usa. V-122, V-123`
- Tabela "Para testar", linhas novas:
  - `V-122 | Conta do Elton, só com a Financinhas › Definições › O que uso na app | Voltar a marcar "NexSeed" | Abre um arranque curto da NexSeed, só com o que falta; no fim volta à NexSeed, sem repetir o nome da família nem as crianças (I-45)`
  - `V-123 | Convidar um adulto novo e abrir o convite com essa conta | Aceitar o convite | Aparece "O que querem usar?" (as duas já marcadas, porque a família tem a Financinhas); a escolha abre o espaço certo (I-45)`
- Topo do Doc: "Última atualização" → 5 de dezembro de 2026.

### NexSeed | Backlog (5 dez, I-45 fase 4)
- **I-45** (secção E11, fica na E11), coluna Estado, acrescentar: `Fase 4 publicada a 5 dez: o email do plano e o lembrete de domingo só vão para os adultos que usam a NexSeed; a exportação de dados inclui as escolhas de espaço. V-124`
- Tabela "Para testar", linha nova: `V-124 | Planeador › Enviar por email (conta da Andrea, só NexSeed), com o Elton só na Financinhas | Enviar o plano da semana | O email chega à Andrea e não ao Elton (I-45)`

### NexSeed | Backlog (5 dez, I-45 fase 5)
- **I-45** (secção E11), coluna Estado, acrescentar: `Fase 5 publicada a 5 dez: manual separado por espaço e entrada "Como escolher o que vejo na app"; Definições sem os cartões da NexSeed para quem usa só a Financinhas; quem usa as duas vê a Financinhas no espaço dela. Relatório: docs/RELATORIO_ESPACOS_2026-12-05.md. V-125`. A linha fica na E11 até o Elton confirmar os testes V-119 a V-125; depois vai para ✅ FEITO.
- Tabela "Para testar", linha nova: `V-125 | Ajuda (conta do Elton, só Financinhas) | Abrir a Ajuda no menu da Financinhas | Só "Financinhas", "Como escolher o que vejo na app" e "Família, conta e privacidade"; nas Definições não aparecem o lembrete de domingo, a Tradição nem as preferências da Agenda (I-45)`

## Aplicado

- **3 dez (aplicado pelo Elton, confirmado no chat a 3 dez):** todas as entregas de 3 dez (1 a 9, fim do dia e a decisão da cópia oculta): Backlog, Testes NexSeed, Missões do Gil e Sheet de proveniência (linha do selo). IDs: B-05, B-11, I-03a, I-08, P-24, P-35, P-36, P-37, P-39, P-41, P-42, P-43, P-44, P-45, R-15, R-16, R-17, T-02, T-03, T-04, T-13, T-16, T-17, T-18, T-19, T-20, V-68, V-69, V-70, V-71, V-100, V-101, V-103, V-104, V-105, V-106, V-107, V-108, V-109, V-110, V-111, V-112, V-113, V-114, V-115, V-116, V-117, V-118. No Doc do Backlog, os itens feitos ficaram na secção ✅ FEITO.


- **3 dez (sincronização pelo Claude com os conectores Google):** Sheet de proveniência: linhas `b22b4d2921` (merge do modo autónomo) e `395957bf52` (chore do modo autónomo), no topo.

Feito diretamente nos Docs pelo agente, antes do modo autónomo (registo para consulta):

- **3 dez:** Backlog: linhas T-16 e V-103 acrescentadas; I-08 com o convite da Tradição dado à F-01 e à família do Elton; T-15 publicado e B-11 com o site parado. Missões do Gil: convite da Tradição em "Feito"; secção 1 dada como feita; nota de 3 dez no B-11 (secção 6); lembrete de domingo corrigido e sessão no Mac em "Feito". Sheet: commits até `5b53d34ba6` (T-16).
- **2 dez:** Backlog: B-02, B-06, B-10, I-08, P-26, I-03a espelhados; linhas T-15 e V-102. Missões do Gil: missões de 1 dez passadas para "Feito". Sheet: commits de 1 e 2 dez.
