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

- ~~O email de boas-vindas fala da NexSeed~~ **Corrigido a 5 dez:** o email sai depois da escolha, no arranque, e fala do que escolheram (NexSeed, Financinhas ou as duas). Sai uma só vez por pessoa. Teste V-130.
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

## Revisão de 5 dez

Uma revisão ao código encontrou quatro falhas na separação. Estão corrigidas e publicadas.

### O que mudou
1. **Páginas da equipa em qualquer espaço.** Quem é da equipa e usa só a Financinhas era levado de volta e não conseguia abrir a Triagem da Agenda nem o Feedback (era o teu caso). Agora abrem, com o aspeto do último espaço usado. No menu da Financinhas, só para a equipa, há uma entrada **Equipa** com as duas páginas, no computador e no telemóvel. Quem não é da equipa continua sem acesso.
2. **Crianças no espaço Financinhas.** A página mostra só nome, data de nascimento e ano escolar, editar e eliminar. Desapareceram currículo, manuais, escola, preferências, ritmo, "Currículo GC" e o relatório de cobertura. O que está guardado da NexSeed nunca se apaga: editar no espaço Financinhas grava só o que se vê, e o resto volta a aparecer na NexSeed. O aviso de eliminar diz agora o que a base de dados apaga mesmo, confirmado na produção:
   - **Da Financinhas:** o perfil, as aulas, os rituais da semanada, o que observaram, a evolução das competências e as fotografias do ponto de partida.
   - **Da NexSeed:** as atividades do Diário e do portefólio (com as fotos), as atividades dos planos, os projetos, os marcos, o progresso e a cobertura do currículo, os manuais, a leitura, as missões e as trocas de recompensas.
   - **Ficam, sem a criança:** os eventos do calendário e as atividades extracurriculares.
3. **Lembrete de domingo.** Ia só para o responsável da conta. Agora vai, num só email por família e por domingo, para o responsável e para os membros que usam a NexSeed. Se ninguém da família usa a NexSeed, não sai, e o motivo fica registado. As outras regras não mudaram: a preferência da família, sem plano para a semana seguinte, as semanas de pausa, um envio por semana e as 20h de Lisboa. O cartão das Definições diz agora para quem vai e que ligar ou desligar vale para toda a família. Qualquer adulto com a NexSeed o vê e o pode mudar, não só o responsável.
4. **Ajuda e visitas guiadas no espaço Financinhas.** Em Crianças e em Definições, o manual abre em "Família, conta e privacidade", e nunca em "Como começar" da NexSeed. O menu de ajuda não oferece as visitas da NexSeed nesse espaço, e nenhuma arranca sozinha.

**Corrigido de passagem:**
- Os links antigos das Áreas de Aprendizagem perdiam a âncora (`#…`) ao abrir o Rumo do ano. Agora guardam-na.
- Dois testes do Rumo do ano estavam errados, não a app. Um verificava o endereço antes de a origem sair dele; o outro escolhia por engano a criança que já estava escolhida.
- Ao escolher o ano escolar na edição de uma criança, faltavam os três anos do pré-escolar. Agora a lista é a mesma da base de dados.

### Testes, por ordem (estão em "Para testar" no backlog)
| Teste | Quem | O que fazer | O que deve acontecer |
|---|---|---|---|
| V-144 | Elton | No menu da Financinhas: Equipa › Triagem da Agenda; depois Feedback das famílias (também no telemóvel) | As duas abrem com o aspeto da Financinhas. Na conta da Andrea não há "Equipa" |
| V-145 | Elton, depois Andrea | Crianças: editar uma criança e guardar. Depois, na conta da Andrea, abrir a mesma criança | No espaço Financinhas só aparecem nome, data e ano. Na conta da Andrea, o resto da ficha está igual. O aviso de eliminar diz o que se apaga (não confirmar) |
| V-146 | Os dois, no domingo | Sem plano para a semana seguinte, esperar pelas 20h | O lembrete chega aos adultos com a NexSeed, e o Elton não o recebe |
| V-147 | Elton | Em Crianças e em Definições: botão de ajuda › Manual de instruções | Abre "Família, conta e privacidade", sem visitas guiadas da NexSeed |

### O que não foi testado
- **A equipa com uma conta real da equipa.** O teste automático simula no browser a resposta "é da equipa", porque pôr a conta de demonstração na equipa dava-lhe acesso ao feedback real das famílias. A navegação foi testada a sério; as listas vieram vazias, porque a RLS não mudou. O V-144 testa com a tua conta.
- **O lembrete foi testado na produção com a família de demonstração** (`scripts/e2e-lembrete.mjs`). Responsável só na Financinhas e membro na NexSeed: deu "enviado (1)". Ninguém na NexSeed: deu "só Financinhas". Não vi a chegada à caixa de correio, e o domingo a sério fica para o V-146.
- Não testei num iPhone real nem na app instalada.
- Um teste automático do Rumo do ano ("o painel funciona por teclado") falha 1 vez em cada 6: ao carregar em Escape, o painel fica aberto. Já falhava antes desta revisão. Ficou registado como T-23.

### Um incidente, já resolvido
Ao correr os testes numa cópia à parte do repositório, um atalho para a pasta `node_modules` entrou por engano no commit `885cec8` e chegou ao `main`. Foi tirado em `3ba4f8a`, e o `.gitignore` passou a apanhar atalhos. A Vercel publicou na mesma, sem erro. O atalho mostrava o caminho da pasta neste Mac (o nome de utilizador e o nome das pastas), mas nenhum segredo, e esse caminho continua no histórico público do repositório. Apagá-lo do histórico obrigava a reescrever o `main`, o que precisa do teu OK. Não o recomendo, porque o risco é baixo.
