# Relatório da manhã · NexSeed e Financinhas, cada uma no seu espaço (I-45)

5 de dezembro de 2026 · para o Elton

## 1. O que mudou

- Cada adulto escolhe o que vê na app: a NexSeed, a Financinhas ou as duas. Escolhe-se em **Definições › O que uso na app**. Mudar não apaga nada.
- A família pode desligar a Financinhas para todos, no mesmo sítio. Desligada, ela não aparece em lado nenhum: menu, Início, cartão do plano, relatórios, PDFs, emails e manual. Os registos ficam guardados e voltam ao ligar outra vez.
- Quem usa só a Financinhas entra diretamente nela, num espaço com o logótipo, as cores e um menu próprios ("Financinhas · da NexSeed" no rodapé). Se abrir um link da NexSeed, volta à Financinhas com uma mensagem curta.
- Quem usa as duas tem um seletor no topo (NexSeed ⇄ Financinhas). A app abre no último espaço usado.
- No arranque, uma família nova escolhe primeiro o que quer usar. Quem escolhe só a Financinhas faz um caminho curto: nome da família e crianças. Quem junta a NexSeed mais tarde faz só os passos que faltam.
- Quem aceita um convite também escolhe o que quer usar.
- O email do plano e o lembrete de domingo vão só para os adultos que usam a NexSeed.
- O manual mostra a cada adulto só as secções do que usa. Tem uma entrada nova, "Como escolher o que vejo na app".
- Um só registo e um só domínio (nexseed.pt). As permissões não mudaram: os dados continuam a ser da família inteira.

## 2. O que tens de fazer agora

**Primeiro, escolher em Definições › O que uso na app:**
1. Na tua conta: desmarca "NexSeed", para ficares só com a Financinhas.
2. Na conta da Andrea: desmarca "Financinhas", para ficar só com a NexSeed.

Para isso, a Financinhas tem de estar ligada para a família. A tua família já estava ligada, porque era a única que a usava.

**Depois, os testes, por esta ordem** (estão na tabela "Para testar" do backlog):

| Teste | Quem | O que fazer | O que deve acontecer |
|---|---|---|---|
| V-119 | Elton e Andrea | As escolhas acima | A Andrea deixa de ver a Financinhas (menu, Planeador, Relatórios, manual); tu continuas a vê-la |
| V-120 | Elton | Sair e voltar a entrar; depois abrir nexseed.pt/weekly-planner | Entras logo na Financinhas, com o aspeto dela; o link do Planeador volta à Financinhas com "Essa página é da NexSeed" |
| V-125 | Elton | Abrir a Ajuda e as Definições | Na Ajuda só aparecem "Financinhas", "Como escolher o que vejo na app" e "Família, conta e privacidade"; nas Definições não aparecem o lembrete de domingo, a Tradição nem as preferências da Agenda |
| V-124 | Andrea | Planeador › Enviar por email | O email chega à Andrea e não a ti |
| V-122 | Elton | Voltar a marcar "NexSeed" | Abre um arranque curto, só com o que falta; no fim, a NexSeed |
| V-121 | Elton (já com as duas) | Usar o seletor no topo; sair e voltar a entrar | O seletor muda de espaço; a app abre no último usado |
| V-123 | Quem puder | Convidar um adulto novo e aceitar o convite | Aparece "O que querem usar?", já com "As duas" marcada; a escolha abre o espaço certo |

No fim, deixa as contas como preferirem.

## 3. O que ficou por fazer, e porquê

- **O email de boas-vindas fala da NexSeed**, mesmo a quem depois escolhe só a Financinhas. Sai no registo, antes da escolha, e o link abre o arranque, onde se escolhe. Mudá-lo implicava decidir que texto ver antes de saber a escolha. Fica para quando houver famílias só da Financinhas.
- **Teste automático da ajuda "i" (T-21):** falha de vez em quando ao fechar com Escape. Já falhava antes desta missão (5 vezes em 6); corrigi um defeito real (a ajuda aberta pelo rato não fechava ao primeiro Escape) e agora falha cerca de 1 vez em 3. A causa do resto ainda não está encontrada. Não afeta as famílias de forma conhecida.
- **Confirmar a publicação na Vercel pelo painel:** o token da Vercel não está neste Mac. Confirmei de outra forma: os textos novos estão no código que nexseed.pt serve agora (fases 1 e 3 verificadas assim).

## 4. Decisões que tomei sozinho (confirma, por favor)

1. **Valores iniciais:** a Financinhas ficou ligada só na família que a usava (1 de 8). Nessa família, os adultos ficaram com as duas; nas outras, só com a NexSeed. Ninguém perdeu acesso a nada que usasse.
2. **Qualquer adulto da família** pode ligar ou desligar a Financinhas da família, não só o responsável da conta. Desligar pede confirmação.
3. **Escolher a Financinhas** (no arranque ou ao aceitar um convite) liga-a para a família.
4. **Quem escolheu só a Financinhas, numa família que a desligou,** vê a NexSeed, com um aviso, e recebe os emails dela. Senão ficaria sem nada.
5. **Quem usa as duas** vê as páginas da Financinhas no espaço dela. As páginas comuns (Crianças, Definições, Ajuda) aparecem no último espaço usado.
6. **O lembrete de domingo** continua a ir só para o email do responsável da conta, como antes. Se o responsável escolher só a Financinhas, a família deixa de o receber, mesmo que outro adulto use a NexSeed. Ver o risco 1.
7. **Nas Definições**, quem usa só a Financinhas não vê o lembrete de domingo, a Tradição da família nem as preferências da Agenda, que só servem a NexSeed.
8. **No convite**, vem marcada "As duas" se a família tem a Financinhas ligada; senão, "NexSeed".

## 5. Riscos e o que não foi testado

1. **Lembrete de domingo com o responsável só na Financinhas:** numa família em que o responsável da conta escolha só a Financinhas, ninguém recebe o lembrete, mesmo que outro adulto use a NexSeed. No vosso caso não acontece: tu és membro e a conta responsável é a outra, que fica com a NexSeed. A solução geral seria enviá-lo a todos os adultos com a NexSeed, mas isso muda quem recebe emails. Diz-me se queres.
2. **Não testado com contas reais.** Tudo foi testado com contas fictícias: a de demonstração, a do arranque e uma conta de convidado nova (`teste.convite@nexseed.pt`), membro da família fictícia. Os testes V servem para isso.
3. **Não testado em iPhone/Safari real** nem na app instalada (PWA). Foi testado no Chromium, no computador e com o tamanho de um telemóvel. Na app instalada, fechar e voltar a abrir para apanhar a versão nova.
4. **Emails:** testei o envio do plano (saiu) e o lembrete de domingo (sai para quem usa a NexSeed; salta, com o motivo "só Financinhas", quem não usa). Não verifiquei a chegada às caixas de correio.

## Testes automáticos (estado final)

- Tipos: 0 erros · lint: 0 erros (24 avisos, os mesmos de antes) · 479 testes unitários · build a passar.
- Ponta a ponta: perfis A a D, os três caminhos do arranque e "juntar a NexSeed depois", o convite com escolha. A ajuda "i" é intermitente (T-21, acima).
- Base de dados: migração 047 testada duas vezes seguidas (idempotente) e com reversão; testes de RLS (cada adulto só grava a sua escolha; outra família não vê nada).
- Funções publicadas e testadas na produção: `send-weekly-plan`, `send-sunday-reminder`, `export-family-data`.

Detalhe técnico: `docs/specs/I-45_separacao_espacos.md` e `docs/PROGRESSO_ESPACOS.md`.
