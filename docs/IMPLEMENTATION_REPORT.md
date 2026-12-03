# Relatório de implementação (3 dez 2026)

Fontes: "Testes NexSeed", "NexSeed | Backlog" e "Missões do Gil", exportados a 3 dez. Plano e inventário em `docs/IMPLEMENTATION_PLAN.md`.

**Estado final do `main` (merge `8d54387`):**

| Verificação | Resultado |
|---|---|
| Verificador de tipos | 0 erros (eram 64) |
| Lint | 0 erros (eram 9) e 23 avisos antigos |
| Testes | 459 testes em 50 ficheiros |
| Build | Passa |
| Base de dados local | Migrações 043 a 046 e 4 ficheiros de testes de RLS |
| Ponta a ponta | 9 testes, com a conta de demonstração |

O site nexseed.pt voltou a publicar o `main` (o B-11 foi desbloqueado durante o dia) e já mostra o trabalho de hoje.

## a) O que foi feito, por ID

### Bugs e segurança
| ID | O quê |
|---|---|
| T-16 | O convidado entrava numa família vazia, com o nome tirado do email. Migração 043: quem se regista por convite não ganha família própria; ao aceitar, a família própria sem dados sai; se tiver dados, o convite é recusado com uma mensagem clara. A conta afetada (a do Elton) foi corrigida: a família vazia foi apagada, com uma cópia guardada fora do git. O convite passou a ficar registado antes de a conta ser criada. |
| T-18 | Base de dados (migração 044): 31 índices em chaves estrangeiras; 17 políticas RLS deixaram de recalcular o login em cada linha; `anon` deixou de executar funções `SECURITY DEFINER`; quota diária de IA por família (300 pedidos). A função do Gemini recusava nada sem sessão: a chave pública dava acesso ao Gemini. Agora responde 401 e já não devolve detalhes internos. |
| T-19 | O email do plano aceitava o destinatário e a família do pedido, o que deixava qualquer conta enviar anexos a qualquer endereço ou à família de outra. Agora a família e os destinatários vêm do login; só aceita PDF, de uma lista fechada e com limite de tamanho; tem um limite diário por família (migração 045); o nome é escapado no HTML. No convite: só o responsável convida, o email é validado e os erros ficam genéricos. |
| T-17 | Em "Mostrar à criança", em ecrãs médios, cada atividade ficava com uma palavra por linha e a caixa saía do cartão. |
| T-15 | (2 dez) O lembrete de domingo recusava o pedido do agendamento. Experimentado hoje de ponta a ponta com a família de demonstração: respondeu "enviado". |

### Notas do Testes NexSeed
| ID | O quê |
|---|---|
| P-43 | Ver Mundo em qualquer dia, de manhã, à tarde ou o dia todo, um ou vários dias por semana (trabalho de 27 nov, rebaseado). |
| P-35 | O Rumo do ano abre em "O ano": uma tabela disciplina × período; um toque abre a lista onde se marca o que foi dado. |
| R-16 | O mapa da criança sugere três tarefas da casa pela idade, com desenho, e deixa uma linha livre. |
| R-17 | No pré-escolar, o mapa usa só desenhos grandes com a caixa; a legenda, pequena e clara, é só para o adulto. |
| P-44 | "Ver o dia" mostra as atividades de hoje em detalhe: objetivo, como se faz, "Para explicar", materiais, duração e portefólio. |
| P-45, P-39 | Cada atividade começa por "Objetivo:" e acaba com "Para explicar:", com a regra concreta e exemplos (o caso do g e do j vai no pedido). |
| P-42 | O email leva tudo o que se imprime: horário, guia, mapa, folha da semana, Financinhas e leitura. |
| P-36, P-37, P-41 | Trabalho de 30 nov publicado: atividades simples, limite do Gemini com tentativa automática e segundo modelo, índice dos manuais por temas. |

### Backlog
| ID | O quê |
|---|---|
| T-02 | 0 erros de tipos e de lint. Os tipos da base de dados passam a ser gerados a partir da produção (`npm run db:types`). O CI corre o typecheck, o lint e os testes de base de dados. |
| T-03, T-04 | Saíram as páginas mock (Fórum, Comunidade, Formação para Pais) e o `contexto_chat.json`. |
| T-13 | Selo de novembro: tag `selo-2026-11` (no commit `51350ea`) e bundle completo verificado. |
| T-20 | Ajuda "i" num só componente (`InfoTip`), acessível por teclado e leitor de ecrã (`aria-describedby`) e ao toque, em 22 sítios. |
| P-28 | "Semana difícil" muda o plano num só pedido (migração 046), em vez de um por atividade. |
| P-24, I-03a | Agenda "Minha família" completa (trabalho de 27 nov): repetições ao fim de semana e as Ver Mundo do plano de cada semana. |
| I-08 | Melhorias da Tradição de 28 nov publicadas; abrir a todas as famílias fica atrás de um interruptor desligado (ver c). Convite dado à F-01 e à família do Elton. |
| V-68 a V-71 | Testes automáticos que reproduzem o "Deve acontecer" (o V-68 também de ponta a ponta). |

### Missões do Gil (parte técnica)
| Missão | O quê |
|---|---|
| Lembrete de domingo | Testado de ponta a ponta com `?teste=` e a família de demonstração: respondeu "enviado"; o modo de teste não gasta o envio da semana. |
| Backup | `./scripts/backup-semanal.sh --verificar` confirma ferramentas, variáveis e pasta de destino sem exportar nada. O backup não foi corrido. |

### Ferramentas novas
| Ferramenta | Para quê |
|---|---|
| `npm run db:test` | Postgres 17 local, sem Docker, com a estrutura da produção sem dados. Aplica cada migração duas vezes (para provar que é idempotente), testa a reversão e corre os testes de RLS. Corre também no CI. |
| `npm run e2e` | Testes Playwright contra a produção, com a **conta de demonstração**: `teste.automatico@nexseed.pt`, família fictícia com as crianças C1 e C2, password na Keychain (`nexseed-demo-password`). |
| `docs/SYNC_GOOGLE_DOCS.md` | As alterações a passar para os Google Docs, que o agente não abre. |

## b) Migrações e funções publicadas

| Migração | O quê | Aplicada | Verificada |
|---|---|---|---|
| 043 | Convite sem família própria | 3 dez | 8 casos numa transação desfeita, mais o teste de RLS 010 |
| 044 | Índices, políticas com "(select …)", sem `anon` em funções `SECURITY DEFINER`, quota de IA | 3 dez | Avisos do Supabase: 31 → 0 chaves estrangeiras sem índice, 17 → 0 políticas por linha; teste 020 |
| 045 | Limite diário de envios por família (`family_usage`, `usage_take`) | 3 dez | RLS ligada, 1 política, `anon` sem acesso; teste 030 |
| 046 | `set_plan_item_titles` (`SECURITY INVOKER`) | 3 dez | Teste 040 (só muda as atividades da própria família) |

Todas são idempotentes e têm reversão em `supabase/rollback/`. Nenhuma apaga dados das famílias.

**Edge functions (todas com `verify_jwt=true`):** `generate-weekly-plan` (v23), `send-weekly-plan` (v24), `invite-family-member` (v16) e `delete-family-account` (v3, só tipos), publicadas a 3 dez; `send-sunday-reminder` (v2), a 2 dez.

**Dados alterados na produção, com pedido explícito do Elton:**
- A família vazia da conta do Elton foi apagada.
- Convites da Tradição (`pilot_features`) para a F-01 e para a família do Elton.
- Criada a família de demonstração (fictícia), com um plano desta semana para os testes.

## c) Bloqueados: motivo e quem desbloqueia

| ID | Motivo | Quem |
|---|---|---|
| B-05 | Primeiro backup: precisa do pg_dump 17, do gpg, da password da BD e de uma frase de cifra guardada num gestor de passwords | Gil |
| B-02 | Proteção contra passwords comprometidas só existe no Supabase Pro | Gil / Elton (passar a Pro) |
| B-07, B-08, 028 | Textos legais e consentimentos, à espera do jurista (Q-01 a Q-04) | Jurista, Elton |
| I-08 (abrir a todos) | Categoria especial de dados (Art. 9.º), pergunta 12 ao jurista; o parágrafo da Política de Privacidade não foi publicado | Jurista, depois o Elton aprova o texto e liga-se `TRADICAO_FOR_ALL` |
| T-12 / 035 | Limpeza em massa de famílias | Backup (B-05) e OK do Elton. Hoje não há famílias vazias de convidados na produção (0) |
| P-25 | Currículo nacional ou referência própria | Elton (Q-14) |
| R-05 | Marcos de desenvolvimento (dados de menores) | Elton (Q-13) e doc 04 |
| P-40 | Inquérito base por criança (dados de menores) | Doc 04 e especificação |
| I-02 | Sequência Montessori | F-03 (Q-15) |
| I-14 | Carregar o PDF dos manuais | Elton e jurista (Q-17) |
| I-13 | Direitos e deveres para todos | Revisão (Q-20) |
| B-01 | Gemini pago | Elton (Q-03) |
| R-01, R-03, T-01, T-08 | Testes com famílias reais e telemóvel | Elton |
| I-04, I-05, I-12, N-01 a N-03 | Negócio | Elton |
| T-13 (cópia no Drive) | O bundle está em `Desktop/Projetos/NexSeed App/Proveniencia/`; falta copiá-lo para a pasta Proveniência do Drive (só de leitura) | Elton |

**Não bloqueado, mas por fazer (urgência M), que fica para a próxima sessão:**
- Importação do histórico da Financinhas: I-42, I-39, I-41, I-43, I-44.
- P-38: confirmar o pré-escolar.
- O aviso `multiple_permissive_policies` (15) do Supabase: juntar políticas da mesma tabela, sem mudar as regras.

## d) Testes para o Elton (prontos a colar no "Testes NexSeed")

- V-103 · Definições › Família (conta do responsável) · Convidar um email que ainda não tem conta e aceitar o convite. Deve acontecer: a pessoa entra logo na família de quem convidou, vê as crianças e não aparece o assistente de arranque.
- V-104 · Plano Semanal · Gerar um plano novo e abrir duas atividades de Português e uma de Matemática. Deve acontecer: cada descrição começa por "Objetivo: …" e acaba com "Para explicar: …", com a regra e exemplos (por exemplo, o g antes de e e i soa como j: gelado, girafa).
- V-105 · Planeador › Ver Mundo esta semana (sem mexer em "A vossa semana") · Gerar o plano. Deve acontecer: sem nada escolhido, não há Ver Mundo e a sexta é um dia de estudo.
- V-106 · Planeador › Ver Mundo esta semana · Pôr à quarta "à tarde" e à sexta "o dia todo"; gerar. Deve acontecer: a quarta tem estudo de manhã e Ver Mundo à tarde; a sexta é só Ver Mundo, com o registo e o encerramento.
- V-107 · Planeador › Ver Mundo esta semana · Tocar em "Esta semana não" e gerar. Deve acontecer: nenhuma saída no plano; na semana seguinte volta o que está em "A vossa semana".
- V-108 · Planeador › Descarregar PDFs, com o plano da V-106 · Abrir o Horário. Deve acontecer: a quarta à tarde e a sexta mostram a Ver Mundo nos dias certos.
- V-109 · Início, num dia de aulas · Tocar em "Ver o dia". Deve acontecer: cada atividade aparece com objetivo, como se faz, "Para explicar", materiais e portefólio.
- V-110 · Início › Mostrar à criança, no portátil e no telemóvel · Abrir a semana. Deve acontecer: as atividades leem-se em linhas normais e a caixa fica dentro do cartão.
- V-111 · Plano Semanal › Descarregar PDFs › mapa das crianças · Ver cada página. Deve acontecer: três tarefas da idade com desenho e uma linha livre; no pré-escolar, só desenhos grandes com a caixa.
- V-112 · Rumo do ano · Abrir. Deve acontecer: abre em "O ano", com as disciplinas e os três períodos; tocar numa célula leva à lista onde se marca o que foi dado.
- V-113 · Plano Semanal › Enviar por email. Deve acontecer: o email traz o horário, o guia, o mapa, a folha da semana, a Financinhas (se houver aula) e a leitura, com a lista do que vai em anexo.
- V-114 · Definições › Família · Convidar alguém que já é da família; depois um email novo. Deve acontecer: no primeiro aparece "Esta pessoa já faz parte da família."; o segundo recebe o convite.
- V-115 · Rumo do ano, Início e Planeador (também no telemóvel) · Tocar no "i" junto de "Rumo do ano", "Semana leve", "Fechar a semana" e dos PDF. Deve acontecer: abre uma explicação curta, que fecha ao tocar outra vez ou com Esc.
- V-116 a V-118 · Agenda › Minha família · Os testes de 27 nov, agora publicados (desporto ao fim de semana, Ver Mundo do plano, encontros semanais). Deve acontecer: como descrito no backlog.
- V-99 a V-101 · Rumo do ano e Plano Semanal · Os testes de 30 nov (índice por temas, atividades simples, limite do Gemini). Deve acontecer: como descrito no backlog.
- V-68 a V-71 continuam na "Missão desta semana". Têm agora testes automáticos, mas vale a pena confirmar na tua conta. **Atualização ao V-69:** desde o P-43, as saídas aparecem como Ver Mundo ("Ver Mundo à terça à tarde, à quarta de manhã").

## e) Registo de proveniência (merges de 3 dez)

Colunas: Data · Commit · Autor · Descrição · IDs · Coautoria IA · Modelo · Tipo · Spec · Aprovado por · Data de aprovação. Todos com coautoria IA: Sim, modelo Claude Opus 5.5.

| Commit | Descrição | IDs | Aprovado por |
|---|---|---|---|
| `61ae9e5` | Estado de 3 dez (só documentação) | T-15, B-11 | Elton ("podes publicar.", 2 dez 18:48) |
| `bb27bb5` | Convite da Tradição dado (só documentação) | I-08 | Elton (indicou as famílias no chat, 3 dez) |
| `5b53d34` | Convite: fica na família de quem convidou | T-16 | Elton ("este bug deve ser corrigido…", 3 dez) |
| `b22b4d2` | Modo autónomo no CLAUDE.md e sincronização dos Google Docs | — | Elton (pedido no chat, 3 dez) |
| `82a017d` | Testes de BD locais e plano de implementação | T-16 | Elton (modo autónomo, 3 dez) |
| `95bcce3` | Atividades simples, limite do Gemini, índice por temas, objetivo e explicação, BD | P-36, P-37, P-41, P-39, P-45, T-18 | Elton (modo autónomo, 3 dez) |
| `a810de4` | Gemini recusa pedidos sem sessão | T-18 | Elton (modo autónomo, 3 dez) |
| `4bf1e7a` | Ver Mundo em qualquer dia, Ver o dia, Mostrar à criança, testes e2e | P-43, P-44, T-17 | Elton (modo autónomo, 3 dez) |
| `07f28a6` | Rumo de relance, mapa com tarefas e imagens, email com todos os PDF, emails seguros | P-35, R-16, R-17, P-42, T-19 | Elton (modo autónomo, 3 dez) |
| `aaa6983` | Backlog da entrega 3 | P-35, P-42, R-16, R-17, T-19 | Elton (modo autónomo, 3 dez) |
| `fe657bf` | Tipos e lint sem erros, páginas mock fora | T-02, T-03, T-04 | Elton (modo autónomo, 3 dez) |
| `b7f8a4c` | Ajuda acessível | T-20 | Elton (modo autónomo, 3 dez) |
| `514db70` | Agenda "Minha família" completa (trabalho de 27 nov) | P-24, I-03a, P-43 | Elton (pedido no chat a 27 nov; modo autónomo, 3 dez) |
| `17e0cf6` | Merge do ramo da Agenda | P-24, I-03a | Elton (modo autónomo, 3 dez) |
| `414c54d` | Tradição: melhorias de 28 nov atrás de interruptor | I-08 | Elton (decisão de 28 nov; abertura à espera do jurista) |
| `fe9818e` | Testes da Missão da semana e migração 046 | V-68 a V-71, P-28 | Elton (modo autónomo, 3 dez) |
| `e532546` | Semana leve num só pedido | P-28 | Elton (modo autónomo, 3 dez) |
| `8d54387` | Backup verificável, selo de novembro, CLAUDE.md | B-05, T-13 | Elton (modo autónomo, 3 dez) |
| tag `selo-2026-11` | Selo mensal de novembro (commit `51350ea`) | T-13 | Elton (modo autónomo, 3 dez) |

A lista completa de commits de cada merge está em `git log --first-parent main`. As linhas por aplicar nos Google Docs estão em `docs/SYNC_GOOGLE_DOCS.md`.
