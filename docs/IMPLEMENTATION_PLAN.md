# Plano de implementação (3 dez 2026)

Fontes: "Testes NexSeed", "NexSeed | Backlog" e "Missões do Gil", exportados a 3 dez (cópias de trabalho em `docs/fontes/`, fora do git porque podem ter dados reais). O estado de cada item foi confirmado no código e na produção, não só nos documentos.

Tipos: **código** · **BD** (migração) · **bloq-humano** (depende de uma pessoa ou decisão) · **bloq-jurídico**.
Ordem: a do pedido de 3 dez (bugs e segurança → notas do Testes → testes automáticos → backlog A → backlog M → Missões).

## Antes de tudo: o que está nos documentos mas não no `main`
O Doc do backlog já descreve como "feito, por publicar" trabalho que ficou em ramos sem merge. Entra primeiro, rebaseado no `main`:

| Ramo | O quê | Decisão |
|---|---|---|
| `fix/indice-por-temas` | P-36, P-37, P-41, P-42 no backlog (V-99 a V-101) | Merge e publicar `generate-weekly-plan` |
| `feat/ver-mundo-dia-escolhido` | P-31 (antigo): Ver Mundo no dia escolhido | Rever e merge (nota 2 do Testes) |
| `fix/agenda-familia-completa` | Agenda "Minha família": repetições e saídas do plano | Rever e merge |
| `feat/tradicao-para-todos` | I-08 aberta a todas as famílias + parágrafo na Política (V-45, V-88) | Código com interruptor desligado; o texto legal fica parado (limite: textos legais até ao jurista) |
| `fix/convite-membro-erro` | Mensagem real do erro no convite | Ver se ainda se aplica depois do T-16 |
| `chore/backlog-testes-22nov` | Limpeza antiga do backlog | Não entra (desatualizado) |

## Inventário

| # | ID | Origem | Descrição | Estado real (código/produção) | Tipo |
|---|---|---|---|---|---|
| 1 | T-16 | Testes, nota 1 | Convidado entra sem ver as crianças; família criada com o email | **Feito a 3 dez**: migração 043 aplicada; conta afetada corrigida; teste de RLS `supabase/tests/010` | BD |
| 2 | T-17 | Testes (imagem "erro de leitura") | Início › A semana: cartões estreitos, uma palavra por linha, caixa fora do cartão | Confirmado no código (grelha de 5 colunas fixas) | código |
| 3 | T-18 | Produção (advisors) | 31 chaves estrangeiras sem índice; 17 políticas recalculam `auth.uid()` por linha; funções `SECURITY DEFINER` executáveis por `anon` | Confirmado na produção | BD |
| 4 | T-19 | Revisão | `invite-family-member`: erros internos devolvidos ao cliente, email sem validação no servidor, endereço por omissão antigo | Confirmado no código | código (edge) |
| 5 | P-43 | Testes, nota 2 | "Ver Mundo" em qualquer dia ou dias, sem "Sexta-feira" fixo | O formulário diz "Sexta-feira — Ver Mundo"; as saídas da rotina já aceitam qualquer dia; ramo `feat/ver-mundo-dia-escolhido` por rever | código |
| 6 | P-35 | Testes, nota 4 | Rumo do ano abre com a divisão anual por disciplina e período, no site | Existe o separador "Por disciplina", não é a entrada nem mostra períodos de forma resumida | código |
| 7 | R-16 | Testes, nota 7 | Mapa da criança: sugerir tarefas da casa pela idade | "As minhas tarefas" só tem linhas em branco | código |
| 8 | R-17 | Testes, nota 8 | Mapa do pré-escolar só com imagens simples, também nas tarefas | O pré já tem ícones maiores, mas mantém texto | código |
| 9 | P-44 | Testes, nota 11 | Início › "Ver o dia": atividades detalhadas como no guia | O botão só abre o Planeador | código |
| 10 | P-45 | Testes, nota 12 | "Para explicar" tem de ensinar o conteúdo (ex.: g e j), em todas as atividades | Regra 14 do pedido ao Gemini pede "uma forma simples", sem exigir a regra concreta | código (edge) |
| 11 | P-42 | Testes, nota 10 | Email do plano com todos os PDF (mapa, Financinhas, folha da semana…) | Só horário, guia e leitura (+ mapa na função publicada a 1 dez) | código (edge) |
| 12 | P-36, P-37, P-41 | Backlog | Atividades simples; limite do Gemini; índice por temas | No ramo `fix/indice-por-temas` | código (edge) |
| 13 | V-68 a V-71, V-22 a V-103 | Testes, Backlog | Testes automáticos que reproduzem o "Deve acontecer" | Há testes de lógica para parte; faltam os destes V | código (testes) |
| 14 | T-02 | Backlog | Erros do verificador de tipos | 64 erros; lint com 9 erros | código |
| 15 | T-03 | Backlog | Apagar páginas mock escondidas | `Forum.tsx`, `Community.tsx`, `ParentTraining.tsx` ainda existem | código |
| 16 | T-04 | Backlog | `Ponto de situação/contexto_chat.json` | Ainda existe | código |
| 17 | T-13 | Backlog | Selo de novembro | Sem tags no repositório | código (git) |
| 18 | P-39 | Backlog | Cada atividade diz primeiro o objetivo | Não está no pedido nem na apresentação | código (edge) |
| 19 | I-08 | Backlog | Tradição para todas as famílias | Ramo por publicar; depende do parecer (pergunta 12 ao jurista) | código + bloq-jurídico |
| 20 | I-42, I-39, I-41, I-43, I-44 | Backlog | Importação do histórico Financinhas | Por fazer | código |
| 21 | Tooltips | Pedido de 3 dez | Ajuda em conceitos e estados (Rumo do ano, Fecho da semana, portefólio, Semana leve, Em dia…) | Há `InfoTip` em 11 sítios; falta `aria-describedby` e cobertura | código |
| 22 | Missões 3 | Missões do Gil | Lembrete de domingo de ponta a ponta com uma família da equipa (`?teste=`) | Função corrigida a 2 dez; envio real nunca experimentado | produção |
| 23 | B-05 | Missões 4 | Script de backup pronto, sem correr | `scripts/backup-semanal.sh` existe; falta verificação sem segredos | código |
| 24 | T-07 | Backlog | Data de nascimento: ano primeiro | **Já feito** (seletor com ano e mês em listas) | — |
| 25 | P-38 | Backlog | Confirmar o que o P-16 já resolveu no pré-escolar | Por confirmar no código | código |

## Bloqueados (implementar até ao bloqueio e registar)

| ID | Bloqueio | Quem desbloqueia |
|---|---|---|
| B-11 | A Vercel não publica com o repositório privado: o site não recebe merges desde 2 dez | Gil (repositório público, Vercel Pro, ou publicar à mão) |
| B-05 | Primeiro backup (precisa da password da BD e da frase de cifra) | Gil |
| B-02 | Proteção de passwords só no Supabase Pro | Gil / Elton (Pro) |
| B-07, B-08, 028 | Textos legais e consentimentos | Jurista (Q-01 a Q-04) |
| T-12 / 035 | Limpeza em massa de famílias | Backup + OK do Elton |
| I-08 (abrir a todos) | Categoria especial de dados (Art. 9.º), pergunta 12 ao jurista | Jurista + Elton |
| P-25 | Regime de cada família | Elton (Q-14) |
| R-05 | Marcos de desenvolvimento (dados de menores) | Elton (Q-13) + doc 04 |
| I-02 | Sequência Montessori | F-03 (Q-15) |
| I-14 | Carregar PDF de manuais | Elton + jurista (Q-17) |
| I-13 | Direitos e deveres para todos | Revisão (Q-20) |
| B-01 | Gemini pago | Elton (Q-03) |
| P-40 | Inquérito base por criança (dados de menores) | doc 04 + especificação |
| R-01, R-03, T-01, T-08 | Testes reais com famílias e telemóvel | Elton |
| I-04, I-05, I-12, N-01 a N-03 | Negócio | Elton |
