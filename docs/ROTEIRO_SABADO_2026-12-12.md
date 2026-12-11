# Roteiro de sábado, 12 dez 2026

Para o Elton. Cerca de **75 minutos** para a parte 1 (o essencial), mais 30 se houver tempo para a parte 2. Os testes estão agrupados por página, para poupar cliques. Os resultados escrevem-se no Doc "Testes NexSeed" (ou no chat) com o número V-NN.

**Conta a usar:** a tua (é da equipa), salvo quando o teste diz outra. **Antes de começar:** fecha e volta a abrir a app (ou recarrega a página), para teres a versão desta noite.

**O que verifiquei esta noite** (em nexseed.pt, com a conta de demonstração, que é uma família fictícia, e com a equipa simulada no browser):
- **Passaram todos os 76 testes automáticos.** Os que falharam à primeira deveram-se a uma falha de rede no meu computador; repetidos, passaram. Mais 9 testes da equipa a sério no CI, 5 vezes seguidas.
- **Corrigi 2 problemas que afetavam os teus testes:**
  - **T-30:** quando a IA estava ocupada, o plano saía com as atividades-base em vez das da IA.
  - **T-31:** "Plano guardado" aparecia antes de as atividades estarem gravadas.
- Legenda: ✅ passou esta noite · 🔧 corrigido esta noite · 👀 só tu podes ver (é o teu olhar ou a tua conta real).

---

## Parte 1 · O essencial (por esta ordem)

### 1. Planeador (cerca de 20 min)
| Teste | O que fazer | Tempo | Antes | Esta noite |
|---|---|---|---|---|
| **V-182** | Semana de 14 dez: gerar o plano com as duas crianças. Ver cada dia: em Matemática contas e medidas, em Português letras e textos, os episódios da história só em Leitura, no pré-escolar as áreas das Orientações | 10 min | Nada | ✅ Gerei de novo o plano de 7 dez da conta de demonstração com o código novo: as 43 atividades estão na disciplina certa. 🔧 Se a IA estiver ocupada, agora tenta outro modelo (T-30) em vez de dar o plano base |
| **V-183** | No plano guardado, no telemóvel: ver os botões por cima do plano | 2 min | Guardar o plano do V-182 | ✅ (teste automático) |
| **V-184** | Trocar uma atividade (botão de regenerar dessa atividade): o botão passa a "Guardar alterações" e o subtítulo a "Plano por guardar"; guardar | 3 min | Plano guardado | ✅ 🔧 Agora só diz "Plano guardado" depois de as atividades estarem gravadas (T-31) |
| V-188 | Rumo do ano › Áreas, só com o teclado: Tab, Enter e logo Escape | 2 min | Nada | ✅ 20 em 20 no teste automático |

### 2. Financinhas (cerca de 20 min)
| Teste | O que fazer | Tempo | Antes | Esta noite |
|---|---|---|---|---|
| **V-186** | Importar histórico › o ficheiro do script | 8 min | Ter o ficheiro do histórico à mão | ✅ Com um ficheiro fictício: aulas, níveis por aceitar e sinais. 👀 O teu ficheiro real só tu o podes importar (ao ler, contei 12 aulas, 26 níveis e 13 sinais, sem gravar nada) |
| V-187 | O mesmo ficheiro com a data de uma aula mudada; depois um texto qualquer | 5 min | V-186 | ✅ "Descarregar exemplo" aparece. 👀 A aula repetida noutra data só com dados teus |
| **V-190** (novo) | Diário › Nova Atividade: escrever o que viste e que corresponde a um sinal "o que observar" por confirmar (por exemplo, "disse sozinho que a vontade já tinha passado") e guardar | 5 min | Ter um sinal por confirmar na Financinhas (a importação do V-186 cria-os) | ✅ Em nexseed.pt, a 375 px e no computador: propõe, "Não é isto" deixa por confirmar, "Vi isto" confirma |
| V-191 (novo) | Diário: registo sem nada a ver com a Financinhas (por exemplo, contas de somar) | 1 min | — | ✅ Não aparece nada |

### 3. Para ti (cerca de 25 min, o mais demorado)
| Teste | O que fazer | Tempo | Antes | Esta noite |
|---|---|---|---|---|
| **V-185** | Ler os 5 percursos novos (ou `docs/conteudos/para-ti-lote2-para-rever.md`) e dizer no chat o que passa a revisto | 25 min | Nada | 👀 Só tu. Todos em "Rascunho"; as famílias não os veem (✅ teste automático) |
| V-168 | Abrir o Para ti | — | — | ⚠️ O texto do teste está desatualizado: os percursos já têm leituras (lote 2). Vale o V-185 |
| V-167 | Caixa de ferramentas: "comunicação" e "limites" | 2 min | — | ✅ |

### 4. Fórum (cerca de 5 min)
| Teste | O que fazer | Tempo | Antes | Esta noite |
|---|---|---|---|---|
| V-189 | Abrir o Fórum | 1 min | — | ✅ 9 conversas, "Quem somos" fixada (verificado na base de dados); numa família, "em breve" |
| V-169 a V-171 | Pesquisa "ferias", "Já se falou disto?", Perto de nós | 4 min | — | ✅ (testes automáticos, com a equipa simulada e com a equipa a sério no CI) |

---

## Parte 2 · Se houver tempo (cerca de 30 min)

### Definições e páginas da equipa (10 min)
| Teste | O que fazer | Esta noite |
|---|---|---|
| V-159, V-160, V-176 | Cartão "Plano e pagamento"; `/planos` (Mensal e Anual; listas) | ✅ |
| V-161 | Programa de arranque | ✅ |
| V-166 | Equipa › Feedback da Financinhas | ✅ |
| V-177, V-179 | Contas inativas; Funil até ao 1.º plano | ✅ (CI, equipa a sério) |
| V-175 | Definições › Navegação nova: desligar e ligar | ✅ |

### Navegação nova, no telemóvel (10 min)
| Teste | O que fazer | Esta noite |
|---|---|---|
| V-172, V-173, V-174 | A barra de baixo, os separadores de Registo e Semana, os endereços antigos | ✅ (5 em 5 no CI). 👀 Diz no chat se a abrimos às famílias ("abre a nav_v2") |

### Agenda e Portefólio (10 min)
| Teste | O que fazer | Esta noite |
|---|---|---|
| V-163 | Agenda › Ver na Google Calendar › Criar endereço › Abrir na Google Calendar | ✅ O endereço e o `.ics` funcionam. 👀 Só tu vês a tua Google Calendar |
| **V-192** (novo) | Portefólio › Marcos › Novo Marco: as categorias novas (Aprendizagem, Projeto ou apresentação, Acontecimento); depois Exportar PDF | ✅ categorias (browser, 375 px). O PDF com marcos fica para ti (precisa de um marco teu) |
| V-180 | Entrar com a password errada | ✅ Mensagem em português |

---

## Não vale a pena testar amanhã

| Teste | Porquê |
|---|---|
| V-181 (dois registos seguidos) | Depende do Gil ligar o SMTP do Resend (B-13). Sem isso, o 2.º email não chega: é o problema, não um teste novo |
| V-162 (responder ao mês do programa) | Precisa de uma inscrição de teste na tua família: pede-a no chat. ✅ Com a conta de demonstração passou |
| V-164 (desligar a Google Calendar e ver no dia seguinte) | Leva um dia: liga no sábado, vê no domingo |
| V-165 (inquérito da aula por dar) | Só aparece com uma aula por dar há mais de 7 dias. ✅ Testado com dados fictícios |
| V-178 (arranque curto) | Precisa de uma conta de teste nova: pede-a no chat. ✅ Passou esta noite, já com a correção da IA (T-30) |
| V-142 (Quem vê o Fórum) | Não ligar antes de janeiro |
| V-45 a V-47, V-66 (tradição da família) | Só a F-01 e a equipa; à espera do jurista (TRADICAO_FOR_ALL fechada) |
| V-63 (Direitos e deveres) | À espera da revisão jurídica (Q-20) |
| V-54, V-55, V-146 (lembrete de domingo) | Só ao domingo às 20h; não se enviam emails de teste a famílias |
| V-76 a V-81, V-118 (Agenda da comunidade) | Os eventos de dezembro estão a passar; a nova sementeira é em janeiro (I-03a) |
| V-130 (email de boas-vindas) | Depende do B-13 |
| V-134 (Para ti noutro dispositivo) | Precisa de dois aparelhos; baixa prioridade |
| Os restantes V-05 a V-158 | Publicados há semanas e cobertos pelos testes automáticos ou pelo uso diário. Se algum te parecer estranho no uso normal, diz no chat com o número |
