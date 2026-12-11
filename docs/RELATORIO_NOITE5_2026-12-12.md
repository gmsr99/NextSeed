# Relatório da noite 5 · 11 para 12 de dezembro de 2026

## Resumo para o Elton

**As 3 maiores mudanças**
1. **A IA do plano voltou a ter recurso quando está ocupada (T-30).** Ao preparar o sábado, uma conta nova chegou ao 1.º plano com "A IA não respondeu desta vez". A causa: quando o Gemini está ocupado (aconteceu em perto de metade dos pedidos esta noite), a app tentava um modelo mais leve que a Google deixou de ter, e por isso a família ficava com as atividades-base. Agora a app espera um pouco e tenta outra vez, depois tenta modelos que existem. Confirmei que o modelo de recurso responde.
2. **"Plano guardado" já não aparece antes de o plano estar mesmo guardado (T-31).** Se a app fechasse nesse segundo, a semana podia aparecer vazia. Só aconteceu na conta de demonstração (2 vezes), mas ficou corrigido para todos.
3. **O Diário propõe confirmar sinais da Financinhas (I-23).** Quando escreves no Diário algo que corresponde a um "o que observar" por confirmar ("disse sozinho que a vontade já tinha passado"), a app pergunta se queres confirmar. Nunca confirma sozinha.

Também:
- os testes automáticos do CI ficaram estáveis (5 em 5 seguidas);
- o plano de 7 dez da conta de demonstração foi gerado de novo e está certo;
- os marcos servem para qualquer idade e entram no PDF do portefólio (R-05);
- o "thinking" do Gemini na cobertura foi medido, e a decisão fica contigo (Q-25);
- a lista do lançamento de janeiro está escrita (`docs/LANCAMENTO_JANEIRO.md`).

**O que testar primeiro no sábado:** segue o **`docs/ROTEIRO_SABADO_2026-12-12.md`**, que tem tudo por página e por ordem (cerca de 75 minutos). Começa pelo V-182 (Planeador), depois o V-186 e o V-190 (Financinhas e Diário) e por fim o V-185 (Para ti).

---

## a) O que foi feito, por ID

| ID | O quê | Merge |
|---|---|---|
| M1 | Bateria completa dos testes automáticos em nexseed.pt (conta de demonstração; equipa simulada): os 76 passaram, depois de repetir os que caíram por uma falha de rede no Mac. Plano de 7 dez da conta de demonstração gerado de novo: 43 atividades, todas na disciplina certa. Roteiro do sábado | (docs) |
| T-30 | Recurso do Gemini: lista de modelos (o `gemini-2.5-flash-lite` dá 404), nova tentativa do Flash, "ocupado" claro à app. Função `generate-weekly-plan` publicada a partir do `main`; diagnóstico: flash 200, flash-lite-latest 200, 2.5-flash-lite 404 | `3e28f4a982` |
| T-31 | "Guardado" só depois das atividades; a app ignora versões vazias do plano (Planeador, Início, Diário, fecho, semana da criança) | `c4be8cfc67` |
| T-28 | CI `e2e-equipa`: arranque do Supabase local com novas tentativas, espera pela API, sementeira repetida, registos como artefacto; visitas guiadas e pesquisa do Fórum estáveis nos testes. **5 em 5** | `52d3a13b8e` |
| T-29 | "Ver o dia" com relógio fixo: segunda, sexta e domingo, 3 em 3 | `52d3a13b8e` |
| I-23 | Propor sinais da Financinhas a partir do Diário (só regras, sem IA; um a um). E2E em nexseed.pt e verificação a 375 px e no computador | `fa41b5f323` |
| P-05 | Medição com e sem thinking (7 e 5 respostas válidas); função temporária publicada e apagada; Q-25 aberta | `7b4fa26836` |
| R-05 | Marcos de qualquer idade (3 categorias novas) e no PDF do portefólio; sem migração | `6105de8d8f` |
| M5 | `docs/LANCAMENTO_JANEIRO.md` | (docs) |
| M6 | Backlog: B-05 (o que o Gil precisa), T-13 (nome do bundle), I-13 (já vive no Fórum, confirmado no código), T-07 e V-88 registados no SYNC | (docs) |

**Migrações:** nenhuma. **Edge functions:** `generate-weekly-plan` publicada (T-30). `medir-p05` foi publicada e apagada no mesmo dia (P-05). **Produção:** nexseed.pt atualizada depois de cada merge, confirmado nos ficheiros publicados. **Flags:** nenhuma mudou.

## b) Bloqueado ou a meio

| O quê | Motivo | Quem |
|---|---|---|
| B-13 · Emails de conta pelo Resend | Continua urgente; é a 1.ª das 5 coisas que adiam o lançamento | Gil |
| B-05 · Primeiro backup | O Gil precisa do pg_dump 17, do gpg e do `.env.backup` (no backlog e no Missões do Gil) | Gil |
| Q-25 · Thinking na cobertura | A decisão é tua. Recomendo a opção A (sem thinking e com novas tentativas): a cobertura falha quando o Gemini está ocupado | Elton |
| "Para ti" lote 2 | À espera da tua revisão (V-185) | Elton |
| Textos legais, jurista, faturas | Ver `docs/LANCAMENTO_JANEIRO.md` | Elton, jurista, contabilista |
| Registo de 2 minutos com sinais da Financinhas | Fora da 1.ª versão do I-23 (só a Nova Atividade) | Próxima sessão, se fizer falta |

## c) Testes novos para ti (Doc "Testes NexSeed")

- V-190 · Diário › Nova Atividade, com um sinal por confirmar · Escrever o que viste e guardar · Aparece "Isto parece um sinal da Financinhas"; "Não é isto" deixa por confirmar; "Vi isto" confirma (I-23)
- V-191 · Diário › Nova Atividade · Registo sem relação com a Financinhas · Nenhuma janela (I-23)
- V-192 · Portefólio › Marcos · Novo Marco com as categorias novas; Exportar PDF · O PDF tem a secção Marcos (R-05)

## d) Decisões que tomei sozinho (para confirmares)

1. **T-30:** corrigi e publiquei a função do plano sem perguntar, porque o problema dava o plano base às famílias quando o Gemini estava ocupado e ia estragar o V-182 de sábado. Os modelos de recurso são mais leves, a mesma decisão do P-37.
2. **T-31:** as 2 versões vazias do plano da conta de demonstração ficaram na base de dados (não apago dados sem OK); a app passou a ignorá-las.
3. **P-05:** para medir sem mexer na análise de cobertura, publiquei uma função temporária só para a conta de demonstração e apaguei-a a seguir. Usei 12 atividades fictícias.
4. **I-23:** "Não é isto" não descarta o sinal, só tira a proposta; o sinal continua em "O que observar". Palavras de dinheiro muito gerais ("dinheiro", "contas", "euros") não contam, para um registo de Matemática não virar proposta. Só na Nova Atividade, não no Registo de 2 minutos.
5. **R-05:** versão mínima sem migração (a tabela existe desde a 012). As categorias novas aparecem primeiro e as antigas ficam. Tirei a Q-13 da tabela de perguntas, porque o pedido da noite 5 respondeu-lhe.
6. **T-29:** o teste usa datas no passado (7, 11 e 6 dez), porque com o relógio à frente do servidor a sessão expira.
7. **Roteiro:** pus em "Não vale a pena testar amanhã" o que depende do Gil, do jurista, de uma flag fechada, do domingo às 20h ou de uma conta de teste nova.

## e) Registo de proveniência (merges da noite)

Coautoria IA: `Claude Opus 5.5`; sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`; Aprovado por `Elton (11 dez 2026, no chat: "noite 5")`; Data de aprovação `2026-12-11`. As linhas de cada commit (hashes de 10 caracteres) estão em `docs/SYNC_GOOGLE_DOCS.md`, entrada da noite 5.

| Data | Commit | Descrição | Spec |
|---|---|---|---|
| 2026-12-11 | `bbf6289b23` | Merge: SYNC das noites 1 a 4 aplicado | SYNC |
| 2026-12-11 | `cc2e3d1251` | Merge: função temporária de medição (P-05) | P-05 |
| 2026-12-11 | `52d3a13b8e` | Merge: T-28 e T-29 | T-28, T-29 |
| 2026-12-11 | `3e28f4a982` | Merge: T-30 | T-30 |
| 2026-12-11 | `fa41b5f323` | Merge: I-23 | I-23 |
| 2026-12-11 | `7b4fa26836` | Merge: P-05 | P-05 |
| 2026-12-11 | `c4be8cfc67` | Merge: T-31 | T-31 |
| 2026-12-11 | `6105de8d8f` | Merge: R-05 | R-05 |
