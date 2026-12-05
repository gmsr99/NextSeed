# I-47 · Fórum da comunidade (com "Direitos e deveres" dentro)

> Pedido do Elton, 5 dez 2026: converter "Direitos e deveres" no Fórum que estava previsto, com vários espaços, sendo este um deles. Ligar famílias, trocar ideias, esclarecer dúvidas, sem complicar a navegação.
> Estado: **aprovada** (Elton, 5 dez 2026, 12:19, no chat: "Vamos implementar agora e esconder logo que esteja completo, para lançar em janeiro quando houver mais famílias"). Decisão D-036 no doc 09. Fase A feita a 5 dez, escondida (ramo `feat/i-46-forum`). Esforço total: L, em três fases.
> **Escondido até janeiro:** o interruptor `forum_config.aberto` (migração 049) começa desligado; só a equipa (`team_admins`) vê o Fórum. Abre-se em Fórum › Moderação, sem publicar código.
> Cópia no projeto claude.ai: `claude/FORUM_Especificacao.md`.

## 0. Ponto de partida

**No código:** não há fórum. O `Forum.tsx` era uma maqueta com tópicos inventados e foi apagado a 3 dez (T-03). Dele só se aproveita a lição: tópicos soltos, etiquetas livres e ordenação por "mais populares" não servem esta comunidade. O que existe e se reaproveita: o guia `/direitos` (I-13, só a equipa vê até à revisão jurídica, Q-20), o papel `team_admins` e o padrão de triagem da Agenda (I-03a), o limite diário de envios (045).

**Na base de conhecimento:** princípios, não desenho.
- 06 §8: a comunidade que queremos (ajuda, partilha, vulnerabilidade sem penalização) e a que não queremos (competição parental, julgamento, comparações). Os quatro mínimos de moderação antes de abrir.
- D-001 e D-002: o fórum é grátis e participativo para todos, sem modo espetador. O 02 §3 põe o fórum no plano grátis, ao lado da Agenda.
- 04 §3: fórum com base em execução de contrato (a validar) e remoção rápida de dados de menores expostos por terceiros.
- Diagnóstico de junho (D2): cortar o fórum até haver massa crítica. ⚠️ Esta proposta inverte essa predefinição; precisa de decisão (D-036, abaixo).

**O que a pesquisa diz (resumo):**
- Comunidades pequenas devem começar com poucas categorias: muitas portas assustam quem chega e espalham as poucas conversas que há (Discourse recomenda uma a três para grupos no início).
- Uma comunidade nova só ganha vida se já houver um núcleo de pessoas e se a equipa responder a tudo no início, até se criar o hábito de voltar.
- Os pais procuram fóruns sobretudo em momentos de aperto e para não se sentirem sozinhos; as respostas costumam ser de apoio. Isto pede um espaço para "o dia a dia", não só para dúvidas técnicas.
- Marcar a resposta que ajudou transforma conversas em conhecimento que fica (o que o WhatsApp não faz).

**Contra quem competimos:** grupos de WhatsApp e Facebook (06 §9). Não ganhamos em velocidade nem em número de pessoas. Ganhamos em três coisas: **o que se responde fica e encontra-se**, **é privado e cuidado** (sem crianças expostas, sem publicidade), e **está ao lado do plano e do portefólio** (a dúvida nasce na app e resolve-se na app).

## 1. Problema

Problemas 1 (isolamento), 2 (informação dispersa), 3 (insegurança: "estou a fazer isto bem?") e 6 (decisões). As famílias perguntam hoje no WhatsApp, onde a resposta se perde em dias, ou não perguntam. "Direitos e deveres" é uma página que se lê sozinha: falta-lhe o "e na vossa escola, como foi?".

Quatro perguntas: resolve 1, 2, 3 e 6 · fortalece relações entre famílias (é o objetivo) · toca em dados de crianças (sim, por acidente: daí as regras e a remoção rápida) · ajuda genuinamente (só se não for mais um sítio a vigiar: daí a lista única e as novidades).

## 2. Proposta: um fórum com uma porta só

### 2.1 A ideia que mantém tudo simples
**Uma lista, não um labirinto.** O Fórum abre numa só lista, "Conversas", com as mais recentes de todos os espaços. Os espaços são **filtros** (botões no topo), não pastas onde se entra. Ninguém tem de saber onde fica uma coisa para a encontrar, e quem chega vê movimento em vez de cinco salas vazias.

Três níveis, nunca mais: **lista → conversa → responder.**

### 2.2 Os cinco espaços
| Espaço | Para quê | Exemplos |
|---|---|---|
| 👋 **Apresentações** | Conhecermo-nos. Uma conversa fixa, "Quem somos", onde cada família se apresenta | "Somos do Oeste, dois filhos (5 e 8), começámos este ano" |
| 📚 **Organizar o estudo** | Plano, manuais, metodologias, materiais, a própria NexSeed | "Como dividem o manual de Matemática pelo ano?" |
| ⚖️ **Lei e escola** | Matrícula, protocolo, professor-tutor, portefólio, provas, conversas com a escola. **Aqui vive o guia "Direitos e deveres"** | "O tutor pediu o portefólio em papel; a vossa escola aceita digital?" |
| 🌱 **Dia a dia** | Rotinas, cansaço, irmãos, socialização, dias que correm mal | "Como fazem quando o mais novo não deixa o mais velho trabalhar?" |
| 📍 **Perto de nós** | Combinar coisas com quem está perto: encontros, boleias, trocas de materiais. Cada conversa leva a região | "Alguém em Leiria para uma saída à mata na próxima semana?" |

Cinco porque cada um responde a uma razão diferente para abrir o Fórum (conhecer, organizar, a lei, desabafar, encontrar-se). Não há subespaços nem etiquetas na fase A. Se um espaço ficar vazio três meses, junta-se a outro.

### 2.3 "Direitos e deveres" dentro de "Lei e escola"
- No topo do espaço, um cartão **"Guia: Direitos e deveres"**, que abre o guia que já existe (secções com o artigo ao lado e os 5 modelos de requerimento). O conteúdo não muda (`src/content/direitos.ts`).
- Por baixo, as conversas do espaço. Cada ponto do guia ganha "Conversar sobre isto", que abre uma conversa nova já com o ponto citado.
- O guia continua com o mesmo cadeado (`DIREITOS_REVISTO`): até à revisão jurídica (Q-20), a equipa vê o guia; as famílias veem as conversas e um cartão "Guia em preparação: em breve".
- Aviso fixo no espaço: "Aqui partilhamos experiências. Para o vosso caso concreto, confirmem com a escola ou com um jurista." Nunca pelo medo.
- O endereço `/direitos` passa a levar ao espaço. O item "Direitos e deveres" sai do menu.

### 2.4 Conversas e respostas
- **Abrir uma conversa:** espaço, título (≤ 100), texto (≤ 3000), e um interruptor "**É uma pergunta**". Em "Perto de nós", a região (as 7 NUTS II: Norte, Centro, Área Metropolitana de Lisboa, Alentejo, Algarve, Açores, Madeira; opcionalmente o concelho, da lista da Agenda).
- **Respostas:** em lista simples, por ordem de chegada. Sem respostas dentro de respostas (é onde os fóruns se tornam difíceis de ler). Para responder a alguém, cita-se.
- **Pergunta respondida:** quem perguntou toca em "**Isto ajudou-me**" numa resposta; essa resposta aparece logo a seguir à pergunta e a conversa fica marcada "Respondida". Na lista há o filtro "**Por responder**", que é para onde a equipa e quem quer ajudar olham.
- **Agradecer:** um só gesto, "💛 Obrigada/o", com um número pequeno ao lado. Sem gostos negativos, sem pontos, sem medalhas, sem rankings (06 §8: inspirar, não impressionar).
- **Editar e apagar** o que é seu, sempre (fica "editado"). A equipa pode fixar conversas no topo de um espaço.
- Só texto e ligações. **Sem fotografias nem ficheiros na fase A**: elimina o maior risco (fotos de crianças) e o custo de armazenamento.

### 2.5 Quem fala: o nome na comunidade
- Cada adulto (não a família) escolhe, na primeira entrada, **como aparece**: um nome (sugestão: o primeiro nome) e, opcional, o concelho e uma apresentação curta (≤ 200 caracteres). Pode mudar quando quiser, em Definições.
- Tocar no nome mostra a apresentação e as conversas dessa pessoa. Não mostra a família, as crianças, o plano nem nada da conta.
- O texto explica porquê, na voz NexSeed: "É assim que as outras famílias te veem no Fórum. Mais nada da tua conta é visível."

### 2.6 Voltar ao Fórum: as novidades
Um fórum morre quando ninguém sabe que lhe responderam.
- Quem abre ou responde a uma conversa passa a segui-la (pode deixar de seguir).
- No menu, "Fórum" mostra um número quando há respostas novas nas conversas que segue. Na lista, as conversas com novidades aparecem destacadas.
- Fase B: uma linha no email de domingo ("2 respostas novas no Fórum"), só se houver novidades, e um cartão no Início. Sem notificações push.

### 2.7 Regras e moderação (os quatro mínimos do 06 §8)
**1. Regras curtas**, mostradas na primeira entrada (com "Percebi") e sempre à mão no topo da lista:
1. Falamos de adultos para adultos, com o respeito com que falaríamos frente a frente.
2. **As crianças não têm nome aqui.** Falamos delas pela idade ("a minha de 7"). Sem fotos, escola nem morada.
3. Todos os caminhos são bem-vindos: ensino doméstico, escola, comunidade. Partilhamos o que funciona connosco, sem julgar quem faz diferente.
4. Sem publicidade. Recomendar um recurso pode, e se for teu, diz que é teu.
5. Partilhamos experiências, não pareceres. Para decisões legais ou de saúde, procurem um profissional.

**2. Quem modera:** a equipa (`team_admins`: Elton ou Andrea, basta um), com as regras e o critério fundamental ("esta decisão fortalece relações genuínas entre famílias?").

**3. Assinalar:** em cada mensagem, "Assinalar", com o motivo: tem dados de uma criança · falta de respeito · publicidade · outro. Vai para `/forum/moderacao`, no mesmo formato da triagem da Agenda: **Manter** ou **Esconder**, com motivo. Quem escreveu vê "A equipa escondeu esta mensagem: …" e pode editá-la e pedir para voltar.

**4. Remoção rápida de dados de menores:** uma mensagem assinalada com "dados de uma criança" **esconde-se logo**, antes de a equipa ver, e só volta se a equipa a mantiver. O mesmo para qualquer mensagem com dois avisos de famílias diferentes. Meta: a equipa vê a fila em 24 h.

**Ajuda antes de publicar (fase B, só no aparelho):** se o texto tiver o nome de uma das crianças da própria família, aparece "Parece que escreveste o nome de uma das crianças. Queres trocar pela idade?". A verificação é feita no browser, com os nomes que a app já tem; nada é enviado.

Limite diário de envios por adulto (20 mensagens), no padrão da migração 045. Sem IA.

### 2.8 Quem vê
- Todos os adultos com conta, grátis ou paga (D-001, D-002), incluindo famílias em afterschooling (D-029). Ninguém sem sessão iniciada. Não é indexável.
- O Fórum faz parte da NexSeed, não da Financinhas (D-030): fica fora de `src/lib/financinhas`, e quem só usa a Financinhas (I-45) não o vê no menu dela.

### 2.9 Arranque: como não nascer vazio
Com 5 a 15 famílias, um fórum vazio é pior do que nenhum. Por isso abre-se já com vida, sem inventar ninguém:
- **Sementeira honesta:** 8 a 10 conversas publicadas pela própria equipa ("Equipa NexSeed"), a partir de perguntas reais que as famílias já fizeram (doc 10, anonimizadas), com a resposta. Nunca famílias fictícias nem testemunhos inventados.
- **"Quem somos"** fixa em Apresentações, começada pelo Elton e pela Andrea.
- **2 a 3 mães anfitriãs** (as da co-criação do SER_03), convidadas a abrir as primeiras conversas e a responder. Sem pagamento nem título.
- **Compromisso da equipa nas primeiras 8 semanas:** nenhuma pergunta fica 48 h sem resposta. Estimativa: 15 a 20 minutos por semana, dentro das 4 h (D-023).
- **Comunicação:** o Fórum entra na mensagem do lançamento de janeiro como parte do plano grátis. ⚠️ Nunca reutilizar uma conversa fora do Fórum (página da SER, Instagram) sem autorização escrita de quem a escreveu.

### 2.10 Como sabemos se funciona (hipóteses, rever a 8 semanas da abertura)
- Pelo menos metade das famílias ativas abre o Fórum uma vez por mês.
- Pelo menos 1 em cada 3 perguntas recebe resposta de outra família (não só da equipa).
- Tempo até à primeira resposta: menos de 48 h.
- Zero mensagens com dados de crianças visíveis mais de 24 h.

Se às 8 semanas houver menos de 10 conversas abertas por famílias, junta-se tudo num espaço único e repensa-se, em vez de manter um fórum vazio à vista.

## 3. Critérios de aceitação (fase A)
- [ ] O menu tem "Fórum" num grupo "Comunidade"; "Direitos e deveres" sai do menu e `/direitos` leva a Lei e escola.
- [ ] Na primeira entrada, a pessoa escolhe o nome na comunidade e vê as regras; sem isso não publica.
- [ ] A lista mostra as conversas de todos os espaços; os filtros de espaço e "Por responder" funcionam; não há outro nível de navegação.
- [ ] Abrir conversa, responder, citar, editar e apagar o que é seu funcionam no computador e no telemóvel.
- [ ] Numa pergunta, quem perguntou marca "Isto ajudou-me"; a resposta sobe para baixo da pergunta e a conversa aparece como "Respondida".
- [ ] Em Lei e escola, a equipa vê o guia completo; uma família vê "Guia em preparação" e as conversas.
- [ ] "Assinalar" com "dados de uma criança" esconde a mensagem logo; a equipa mantém ou esconde em `/forum/moderacao` em 3 toques; quem escreveu vê o motivo.
- [ ] O menu mostra o número de conversas seguidas com respostas novas.
- [ ] Uma família não consegue ler mensagens escondidas de outros, a fila de moderação, nem editar o que não é seu (testes de RLS).
- [ ] Nenhum ecrã do Fórum mostra dados da conta além do nome na comunidade, concelho e apresentação escolhidos.

## 4. Impacto técnico
- **Base de dados (migração 049, só acrescenta):**
  - `forum_profiles` (user_id pk, display_name, concelho opcional, da tabela `municipalities` da 041, about, rules_accepted_at)
  - `forum_topics` (id, space, title, body, is_question, solved_post_id, region, concelho (opcional), pinned, hidden, author_id, created_at, last_activity_at)
  - `forum_posts` (id, topic_id, body, quoted_post_id, author_id, hidden, edited_at, created_at)
  - `forum_thanks` (post ou tópico, user_id; um por pessoa)
  - `forum_follows` (topic_id, user_id, last_read_at)
  - `forum_reports` (alvo, motivo, reporter_id, estado, decidido_por, motivo_da_decisao)
  - Os espaços ficam no código (`src/content/forum/espacos.ts`), não numa tabela.
  - **RLS:** o Fórum é a única parte da app entre famílias, por isso aqui filtra-se por `auth.uid()` do autor e não por `my_family_id()` (exceção consciente à convenção, a registar no CLAUDE.md). Ler: qualquer adulto autenticado, exceto o que está escondido (só o autor e a equipa). Escrever e editar: só o próprio. Esconder, fixar, decidir avisos: `is_team_admin()`. Avisos: inserir qualquer um, ler só a equipa. O esconder automático corre num gatilho (`security definer`).
  - Apagar a conta: apaga o perfil, as conversas e respostas da pessoa; numa conversa com respostas de outros, o texto inicial passa a "Esta pessoa saiu da NexSeed" e as respostas dos outros ficam. Acrescentar à edge function `delete-family-account` e à exportação (`export-family-data`).
- **Ecrãs:** `src/pages/Forum.tsx` (lista), `ForumTopic.tsx` (conversa), `ForumModeracao.tsx`; `src/components/forum/` (cartão, editor, perfil, regras); `src/hooks/useForum.ts`. O guia sai de `Direitos.tsx` para `components/forum/DireitosGuia.tsx`.
- **Menu:** grupo novo "Comunidade" com "Fórum" (a Agenda fica onde está até à arrumação de janeiro). O nome na comunidade edita-se no próprio Fórum ("Apareces como …"), não em Definições.
- **Edge functions e IA:** nenhuma na fase A. Fase B: uma linha no `send-sunday-reminder`.
- **Manual:** uma página "O Fórum" em `/ajuda` com as regras.

## 5. Riscos
- ⚠️ **RGPD e textos legais:** o Fórum é tratamento novo (nome na comunidade, conteúdo). Antes do lançamento público: Política de Privacidade e Termos com o Fórum e as regras, linha atualizada no doc 04 §3 e a pergunta acrescentada à lista do jurista (B-07, B-08, Q-04). Durante o beta, com as famílias atuais, as regras na app chegam (hipótese a confirmar com o jurista).
- ⚠️ **Dados de crianças por acidente:** é o risco mais provável. Mitigação: regra 2 à vista, sem fotos, esconder imediato, aviso do nome (fase B).
- ⚠️ **Conselho legal entre pares:** uma família pode seguir um mau conselho noutra. Mitigação: aviso fixo em Lei e escola, regra 5, guia com o artigo ao lado.
- **Fórum vazio:** ver 2.9 e o critério de 2.10.
- **Tempo do fundador:** a moderação e as respostas cabem em 15 a 20 min por semana com poucas famílias; com mais de 50 famílias ativas é preciso rever (anfitriãs, Andrea).
- **Tom:** grupos de ensino doméstico podem polarizar (escola vs. casa, metodologias). A regra 3 e a moderação tratam disso; nunca atacar a escola.
- **Regressões:** `/direitos` e o menu. Teste no browser.

## 6. Fases e esforço
| Fase | O quê | Esforço |
|---|---|---|
| **A · Abrir** | Tudo da secção 3: espaços, lista única, conversas, perguntas respondidas, agradecer, nome na comunidade, regras, assinalar e moderação, guia em Lei e escola, novidades no menu. Migração 049. Sementeira | L (2 a 3 dias de trabalho do agente; do Elton, ~30 min para rever a sementeira e testar) |
| **B · Encontrar** | Pesquisa; "Já se falou disto?" ao escrever o título; região e concelho em Perto de nós com o seletor da Agenda; linha no email de domingo; cartão no Início; aviso do nome da criança | M |
| **C · Só com sinais** | Mensagens privadas entre adultos, com opção de aceitar (risco de moderação, passa pelo 04); fotos com confirmação ativa; seguir um espaço inteiro; ligar uma conversa de Perto de nós a um encontro da Agenda | L |

## 7. Decisões a tomar (Elton)
- **D-036 (proposta):** o Fórum entra no lançamento de janeiro como parte do plano grátis, com os cinco espaços e "Direitos e deveres" dentro de Lei e escola. Revê a predefinição D2 do diagnóstico de junho (cortar até haver massa crítica): a massa crítica constrói-se com a sementeira e a presença da equipa.
- **Q-21:** quando se faz a fase A? Proposta: depois das entregas do portefólio de dezembro, a tempo de abrir em janeiro, com o lançamento.
- **Sem mensagens privadas na fase A** (proposta): para ligar pessoas, o caminho é Fórum → encontro (Agenda, Perto de nós), coerente com a prioridade das relações presenciais (06 §8).

## 8. Fontes da pesquisa
- Discourse, "Organize an online community" (2022): começar com uma a três categorias.
- Discourse, "Building a Discourse community" (2014) e o tópico "Launching new community sites" (meta.discourse.org, 2024–25): mensagem fixa curta a explicar o propósito; a equipa modela o comportamento e responde a tudo; o hábito de voltar leva tempo.
- Pew Research Center, "How Parents Use Online Communities" (nov 2025): os pais recorrem a estas comunidades em momentos de aperto e os comentários são sobretudo de apoio.
- JMIR / PMC (fóruns de pais no pós-parto): conveniência, anonimato e apoio entre pares como motivos; os fóruns aliviam o isolamento.
