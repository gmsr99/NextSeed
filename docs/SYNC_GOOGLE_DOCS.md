# Sincronização com os Google Docs

Desde 3 dez 2026 (modo autónomo), o agente não abre os Google Docs, os Sheets nem o Drive. Tudo o que devia ir para lá fica escrito aqui, no mesmo commit que muda o `BACKLOG.md`. O Elton pede numa conversa com o Claude 'sincroniza os docs' e o Claude aplica as alterações com os conectores Google; nessa altura as entradas passam de "Por aplicar" para "Aplicado".

Cada entrada diz em que documento, onde (linha, coluna ou secção) e o texto exato. Edições pontuais: nunca recriar o documento, para não perder comentários nem o link.

**Regras desde a arrumação de 11 dez 2026** (as entradas antigas mais abaixo usam as regras anteriores, com ✅ FEITO e secções E):
- Os Docs são três, cada um espelho de um ficheiro: **NexSeed | Backlog** ↔ `BACKLOG.md` (perguntas, Missões desta semana, Próximas missões com um H3 por missão, Ideias sem data); **Testes NexSeed** ↔ `TESTES.md`; **NexSeed | Resolvido** ↔ `RESOLVIDO.md`. Mais o **Sheet de proveniência**, que não muda.
- A sincronização faz-se **por ID e por missão**: cada entrada localiza a linha pelo ID e diz em que missão entra (ou fica), ou que passa para o Resolvido.
- Um item novo entra numa missão, ou em "Ideias sem data" se não tiver decisão.
- Feito e confirmado: sai do Backlog para o Resolvido. Teste confirmado: sai do Testes NexSeed para o Resolvido.
- "Missões desta semana" muda todas as semanas, a partir do Doc Prompts Antigravity dessa semana.

| Documento | Link |
|---|---|
| NexSeed \| Backlog (espelho do `BACKLOG.md`) | https://docs.google.com/document/d/1wXtLr3gHcJ5vKpuQ9a0mkORafchokye2dOJDw0dN_Cw/edit |
| Testes NexSeed (espelho do `TESTES.md`) | https://docs.google.com/document/d/104uet4031oozWlBr10oaEdndpFG8S8FZ0vjePL5kA4M/edit |
| NexSeed \| Resolvido (espelho do `RESOLVIDO.md`) | (na pasta 2. Produto da Drive) |
| Missões do Gil | https://docs.google.com/document/d/1o1G8ZTF2-7OUiysYe74OAwc4dTfd37IyjiC9hyFHDq8/edit |
| NexSeed \| Registo de proveniência do código (Sheet) | https://docs.google.com/spreadsheets/d/1_DU-AgUHTfi-TxfmJF6mk5M7b-8H9IfYaZV-kmHN0pM/edit |

## Por aplicar

### Revisão de segurança (17 dez) · correções no ramo `fix/seguranca-relatorio-17dez` (sem merge)

Correções do `docs/RELATORIO_SEGURANCA_2026-12-17.md` (A2, M1, M2, B1, B2). Sem merge, migração 064 **não aplicada**, `generate-weekly-plan` **não publicada**: tudo à espera do OK do Elton no chat, por esta ordem: merge, 064, função.

- **Doc Testes NexSeed**, na parte dos testes, uma caixa por linha: V-237, V-238, V-239, V-240 (texto igual ao do `TESTES.md`). Nota no topo: `V-237 e V-238 só depois do merge e da migração 064; V-240 só depois de publicada a generate-weekly-plan.`

#### Sheet de proveniência (ramo fix/seguranca-relatorio-17dez, ainda sem merge)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `revisão de segurança (17 dez 2026)`, Spec `relatório de segurança 17 dez (docs/RELATORIO_SEGURANCA_2026-12-17.md)`, com o ponto na descrição. Aprovado por: vazio (o merge espera pelo OK do Elton).
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-17 | `9e2488f` | A2: Financinhas só liga para a equipa e para o piloto (migração 064 por aplicar; interruptor escondido a quem não pode ligar) | fix |
| 2026-12-17 | `c6fc5b8` | M1: limites da função de IA (prompt até 57 000 caracteres, quota por omissão 40; limites nos campos da Financinhas) | fix |
| 2026-12-17 | `5e88d24` | M2: nomes das crianças da família trocados por "a criança" no texto livre da Financinhas | fix |
| 2026-12-17 | `016d9b5` | B1 e B2: registos do Gemini sem texto; quota sem exceção | fix |
| 2026-12-17 | (este commit) | Documentação: estado_atual (acesso à Financinhas, team_admins), V-237 a V-240 | docs |

### Noite 11 (17 dez) · M1 · R-19 fase b: documentos para a escola guardados na conta (no ramo, sem merge)

Ramo `feat/r-19-guardar-na-conta` (a partir de `feat/r-19-abrir-documentos`; atualizado com o `main` depois do merge da noite 10, `b54d0a9`), sem merge (regra da noite 11: sem merge, sem migrações na produção, sem edge functions). Migração 063 testada e **não aplicada**. Sem IA. Relatório: `docs/RELATORIO_NOITE11_2026-12-18.md`.

**Ordem obrigatória:** 1) doc 04 (linha abaixo); 2) merge do `feat/r-19-guardar-na-conta` (o `feat/r-19-abrir-documentos` já entrou no `main` a 17 dez, 01:01); 3) migração 063. Sem a 063, a página continua como hoje (aparelho).

- **Doc NexSeed | Backlog**, missão onde está o R-19, linha R-19, coluna Estado: acrescentar no fim, antes de "Fase b (BD e IA) por decidir" (que sai): `Fase b sem IA (guardar na conta) no ramo feat/r-19-guardar-na-conta (noite 11, 17 dez), à espera do OK para merge e da migração 063 (não aplicada): tabela school_documents com RLS por família, no export e apagada em cascata; gravação automática com "Guardado"; "Guardar na conta o que está neste aparelho" e escolha com as duas datas quando há duas versões; fotos só por caminho; "Apagar estes documentos". Sem a 063 a página fica como hoje. Spec docs/specs/R-19_faseb.md. V-228 a V-232. IA para a redação continua por decidir (Q-03)`.
- **Doc NexSeed | Backlog**, "Última atualização": `17 de dezembro de 2026 (noite 11: R-19 fase b guardar na conta e I-64 Financinhas por idades, nos ramos, à espera do OK)`.
- **Doc Testes NexSeed**, na parte dos testes, uma caixa por linha: V-228, V-229, V-230, V-231, V-232 (texto igual ao do `TESTES.md`). Nota no topo: `Só depois do merge do R-19 fase b e da migração 063.`
- **Doc 04 (RGPD)**, no tratamento "Documentos para a escola": **substituir** a linha da noite 10 (a que diz que a ficha e os rascunhos "ficam no aparelho") por: `Documentos para a escola (R-19, fase b): a ficha da família (nome completo do aluno, agrupamento, escola, turma, professor-tutor, nome do responsável, localidade, frase de fecho) e os rascunhos do relatório do período e do projeto educativo ficam na conta da família, na tabela school_documents (Supabase, UE), com RLS por família: só os adultos da família os leem, criam, alteram e apagam; a equipa não os lê. Das fotos guardam-se só os caminhos das que a família escolheu (as imagens já estão no bucket privado). Entram no "Exportar os meus dados" e são apagados em cascata com a criança ou com a conta; a família pode apagá-los na página ("Apagar estes documentos"). Nada vai para a IA nem para terceiros. Os rascunhos antigos que estavam no navegador só passam para a conta quando um adulto escolhe; os que ficarem no aparelho apagam-se com "Apagar os rascunhos deste aparelho". Base legal e prazo: os da conta (enquanto a conta existir). Os PDF descarregados ficam com a família.` **Tem de entrar antes da 063 na produção.**
- **Missões do Gil**, linha nova (só depois do OK do Elton ao merge e à 063): `Migração 063 (R-19 fase b, documentos para a escola na conta): aplicar a partir do main, depois do merge do feat/r-19-guardar-na-conta e da linha do doc 04. Antes: begin; <063>; rollback; na produção. Depois: confirmar a tabela school_documents, RLS ligada e as 4 políticas school_documents_*_family; npm run db:snapshot e npm run db:types; registar no estado_atual.md. Aditiva; a reversão (supabase/rollback/063_documentos_escola.sql) apaga os documentos guardados: só com OK e backup.`

#### Sheet de proveniência (ramo feat/r-19-guardar-na-conta, ainda sem merge)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `noite 11 (17 dez 2026)`, Spec `R-19 (docs/specs/R-19_faseb.md)`. Aprovado por: vazio (o merge espera pelo OK do Elton).
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-17 | `2e25ccc` | R-19 fase b: documentos para a escola guardados na conta (migração 063 por aplicar, ponte para o aparelho, gravação automática, rascunhos do aparelho, fotos por caminho, apagar) | feat |
| 2026-12-17 | (ver `git log`: "docs: noite 11, R-19 fase b") | Noite 11: backlog, testes V-228 a V-232, spec, SYNC (doc 04, Missões do Gil) | docs |

### Noite 11 (17 dez) · M2 · I-64 Financinhas por idades (no ramo, sem merge)

Ramo `feat/i-64-financinhas-idades` (a partir do `main`), sem merge (regra da noite 11). Sem migração nem edge functions. Decisões D-041 (Elton, 15 dez). Spec `docs/specs/I-64.md`.

- **Doc NexSeed | Backlog**, "Perguntas à espera de resposta", linha nova a seguir à Q-26: `| Q-28 | Financinhas por idades (I-64): (1) aos 5–6, em que sessão do trilho entra o ❤️ Dar? Proponho a S9 ("Já tenho que chegue", cuja atividade é escolher 3 coisas para dar ou vender); a alternativa é a S10 ("Eu sei criar", fazer uma prenda). (2) "🚀 só a partir dos 7–8, com a S10" vale também para os 9–12? Fiz assim (antes, aos 9–12, a S2 já tinha o 🚀). | O trilho não diz quando entra o ❤️ aos 5–6. Está no ramo feat/i-64-financinhas-idades; mudar é uma linha | |`
- **Doc NexSeed | Backlog**, missão "Financinhas", linha nova no topo da tabela: `| I-64 | Financinhas por idades: aos 5–6 sem Desafio da Semana (a semana é o ritual dos frascos e uma história quando há ocasião); frascos que entram aos poucos (5–6 começa com 🐷 e 🎯, o ❤️ depois, o 🚀 só a partir dos 7–8 com a S10), decididos por uma só função usada pelo ritual, pelas sessões, pelo prompt e pela validação | Decisões D-041, aprovadas pelo Elton a 15 dez. Spec docs/specs/I-64.md | A/M | S | No ramo feat/i-64-financinhas-idades (noite 11, 17 dez), à espera do OK para merge. Sem migração. V-233 a V-236. Q-28 |`
- **Doc NexSeed | Backlog**, "Última atualização": a mesma da M1 (`17 de dezembro de 2026 (noite 11: …)`).
- **Doc Testes NexSeed**, na parte dos testes, uma caixa por linha: V-233, V-234, V-235, V-236 (texto igual ao do `TESTES.md`). Nota no topo: `Só depois do merge do I-64.`
- **Doc 04 (RGPD):** nada a mudar (ao Gemini vai o mesmo de antes: escalão, interesse, situação escrita pelo adulto e o plano do motor; agora com menos frascos).

#### Sheet de proveniência (ramo feat/i-64-financinhas-idades, ainda sem merge)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `noite 11 (17 dez 2026)`, Spec `I-64 (docs/specs/I-64.md)`. Aprovado por: vazio (o merge espera pelo OK do Elton).
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-17 | (ver `git log`: "feat(financinhas): frascos por idade") | I-64: 5–6 sem Desafio da Semana; frascos que entram aos poucos (jarsFor), no ritual, nas sessões, no prompt e na validação | feat |
| 2026-12-17 | (ver `git log`: "docs: noite 11, I-64") | Noite 11: backlog (I-64, Q-28), testes V-233 a V-236, spec, SYNC | docs |

### Noite 11 (17 dez) · M3 e fecho · passagem para a conta nova (ramo chore/passagem-conta-nova, sem merge)

Só documentação: `docs/PASSAGEM_CONTA_NOVA.md` e `docs/RELATORIO_NOITE11_2026-12-18.md`. As entradas das missões 1 e 2 desta noite estão nos ramos respetivos (secções "Noite 11 · M1" em `feat/r-19-guardar-na-conta` e "Noite 11 · M2" em `feat/i-64-financinhas-idades`); ao juntar os ramos, ficam as três secções no topo, por esta ordem: M1, M2, M3.

- **Backlog, Testes, doc 04, Missões do Gil:** nada novo neste ramo.
- **Nota para o Doc NexSeed | Backlog (introdução):** `A partir de 18 dez 2026 o projeto passa para outra conta Claude. O ponto de partida da sessão nova é docs/PASSAGEM_CONTA_NOVA.md no GitHub.`

#### Sheet de proveniência (ramo chore/passagem-conta-nova, ainda sem merge)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `noite 11 (17 dez 2026)`, Tipo `docs`, Spec `—` (passagem de conta). Aprovado por: vazio (o merge espera pelo OK do Elton). Commits: o commit de documentação deste ramo e, nos outros ramos, `2e25ccc`, `3405935`, `61e6166` (R-19 fase b) e `a8e841e`, `2e083ee` (I-64).

#### Publicado no GitHub (fecho da noite 11)
- `feat/r-19-guardar-na-conta` em `61e6166`: CI dos commits de trabalho (`2e25ccc`, `3405935`) verde; o do merge do main (`61e6166`) também verde (testes, segurança, e2e-equipa).
- `feat/i-64-financinhas-idades` em `2e083ee`: CI verde.
- `chore/passagem-conta-nova`: CI verde em `91470be` (o commit seguinte só acerta esta linha).

### Noite 10 (16 dez) · R-19 Documentos para a escola para todas as famílias (no ramo, sem merge)

Ramo `feat/r-19-abrir-documentos`, sem merge (regra da noite 10: merge só com o OK do Elton no chat). Sem migração nem edge functions. Relatório: `docs/RELATORIO_NOITE10_2026-12-17.md`.

- **Doc NexSeed | Backlog**, missão onde está o R-19, linha R-19, coluna Estado: substituir `fase b (BD e IA) por decidir` por `Fase a aberta a todas as famílias no ramo feat/r-19-abrir-documentos (noite 10, 16 dez), à espera do OK para merge: mesma regra dos Relatórios (plano Família; com a faturação desligada, todas), entrada no Registo e cartão nos Relatórios, "Apagar os rascunhos deste aparelho", secção no Manual. V-220 a V-224. Fase b (BD e IA) por decidir`.
- **Doc NexSeed | Backlog**, "Última atualização": `16 de dezembro de 2026 (noite 10: R-19 aberto a todas as famílias e I-67 "Foi engano", nos ramos, à espera do OK)`.
- **Doc Testes NexSeed**, na parte dos testes, uma caixa por linha: V-220, V-221, V-222, V-223, V-224 (texto igual ao do `TESTES.md`). Nota no topo: `Só depois do merge do R-19 (antes disso, a página só abre à equipa).`
- **Doc 04 (RGPD)**, no tratamento "Documentos para a escola" (ou linha nova, se ainda não existir): `Documentos para a escola (R-19, aberto a todas as famílias): a ficha da família (nome completo do aluno, agrupamento, escola, turma, professor-tutor, nome do responsável, localidade) e os rascunhos dos documentos ficam no aparelho (localStorage do navegador); não vão à base de dados da NexSeed nem a terceiros, e nada vai à IA. A família apaga-os na própria página ("Apagar os rascunhos deste aparelho"), ou limpando os dados do navegador. Não entram no "Exportar os meus dados" porque não estão no servidor. Num computador partilhado, a página avisa para os apagar. Os PDF descarregados ficam com a família.`

#### Sheet de proveniência (ramo feat/r-19-abrir-documentos, ainda sem merge)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `noite 10 (16 dez 2026)`, Spec `R-19 (docs/specs/R-19_documentos_escola.md)`. Aprovado por: vazio (o merge espera pelo OK do Elton).
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-16 | `acbab5d` | R-19: Documentos para a escola abertos a todas as famílias (acesso, menu, cartão, apagar rascunhos, Manual) | feat |
| 2026-12-16 | `ad55605` | Noite 10: backlog, testes V-220 a V-224, spec, SYNC (doc 04) | docs |
| 2026-12-16 | (ver `git log`: "docs: relatório da noite 10") | Relatório da noite 10 (R-19 e I-67), com o resultado do CI dos dois ramos | docs |

### Noite 10 (16 dez) · I-67 "Foi engano" no último "Vi isto" (no ramo, sem merge; 062 por aplicar)

Ramo `feat/i-67-foi-engano`, sem merge. Migração 062 por aplicar: **só depois do doc 04 (linha "Retificação" do I-29) e do OK do Elton**. Merge e 062 juntos. Relatório: `docs/RELATORIO_NOITE10_2026-12-17.md`.

- **Doc NexSeed | Backlog**, missão "A criança autora do seu percurso", linha nova a seguir à I-29: `| I-67 | "Foi engano" no último "Vi isto" (peça do I-29): em "O que já viram", só o último registo de cada missão tem "Foi engano" durante 7 dias; confirmar apaga esse registo (e a nota) e o passo volta ao anterior. Qualquer adulto da família pode; nada fica guardado do registo apagado. Fora disso, o passo continua a nunca descer | Elton, 16 dez: direito de retificação feito pela própria família (pergunta da noite 9). Spec docs/specs/I-67.md | A/M | S | Feito no ramo feat/i-67-foi-engano (noite 10, 16 dez), à espera do OK: migração 062 (testada e por aplicar) e janela do "Vi isto". Doc 04 antes da 062 na produção; merge e 062 juntos. V-225 a V-227 |`
- **Doc NexSeed | Backlog**, "Última atualização": `16 de dezembro de 2026 (noite 10: R-19 aberto a todas as famílias e I-67 "Foi engano", nos ramos, à espera do OK)`.
- **Doc Testes NexSeed**, uma caixa por linha: V-225, V-226, V-227 (texto igual ao do `TESTES.md`). Nota no topo: `Só depois do merge do I-67 e da migração 062.`
- **Doc 04 (RGPD), tratamento "Passos de mestria das Missões do Mundo" (I-29), linha "Retificação" — tem de entrar ANTES da 062 na produção.** Substituir o texto atual por: `Retificação: a família apaga o último registo nos 7 dias seguintes ("Foi engano", em "O que já viram"): o registo e a nota saem da base de dados e o passo volta ao anterior; nada fica guardado do registo apagado (só nas cópias de segurança, até expirarem). Qualquer adulto da família o pode fazer; a equipa não. Fora disso (registos mais antigos ou que não são o último), por pedido à equipa ou apagando a criança. A base de dados verifica a família, o "último" e os 7 dias (migração 062, função mission_mastery_undo_last).` Na linha "Portabilidade", acrescentar: `Um registo apagado com "Foi engano" deixa de aparecer no export.`
- **Política de Privacidade (rascunho `chore/textos-legais`)**, no parágrafo das Missões do Mundo (I-29), acrescentar no fim: `Se registares um passo por engano, podes apagar o último registo de cada missão nos 7 dias seguintes; esse registo e a nota são apagados.`
- **Missões do Gil (Doc), entrada nova "I-67 · migração 062 (só depois do OK do Elton)":** `Não aplicar antes de o Elton atualizar o doc 04 (Retificação do I-29) e dar o OK no chat. Depois, a partir do main: npm run db:test -- supabase/migrations/062_missoes_foi_engano.sql; na produção, ensaio em begin; … rollback;, depois begin; … commit;; confirmar a função mission_mastery_undo_last (security definer, search_path fixo, execute só para authenticated, não anon); npm run db:snapshot e npm run db:types. Só acrescenta uma função; reversão em supabase/rollback/062_missoes_foi_engano.sql (não apaga dados). Não há edge function a publicar.`

#### Sheet de proveniência (ramo feat/i-67-foi-engano, ainda sem merge)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `noite 10 (16 dez 2026)`, Spec `I-67 (docs/specs/I-67.md)`. Aprovado por: vazio (o merge espera pelo OK do Elton).
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-16 | `6ac8dfa` | I-67: migração 062, "Foi engano" no último "Vi isto" (por aplicar) | feat |
| 2026-12-16 | `14dd189` | I-67: "Foi engano" na janela do "Vi isto" | feat |
| 2026-12-16 | (ver `git log`: "docs: noite 10, I-67") | Noite 10: backlog, testes V-225 a V-227, SYNC (doc 04) | docs |

### Noite 9 (16 dez) · I-29 Missões do Mundo com mestria (versão completa), por publicar

Sessão `e82521d3-6673-492d-ab6c-117d3e942c49`. Ramo `feat/i-29-missoes-mestria`, sem merge. Migração 061 por aplicar: **só depois do doc 04 e do OK do Elton**. Relatório: `docs/RELATORIO_NOITE9_2026-12-17.md`.

> **Aplicado a 16 dez (sessão com os conectores Google):** Doc Backlog, linha I-29 e "Última atualização"; doc 04, linha nova na §3 (base de conhecimento do projeto); Política de Privacidade, parágrafo acrescentado ao rascunho no ramo `chore/textos-legais` (`d445cb2`), que continua à espera da revisão jurídica. **Falta:** Testes V-215 a V-219 (depois do merge) e as linhas do Sheet de proveniência (no merge, com o "Aprovado por"; o Sheet está parado nas entradas de 11 dez, por isso as noites 7 e 8 entram ao mesmo tempo).

- **Doc NexSeed | Backlog**, missão "A criança autora do seu percurso", linha I-29, coluna Estado: substituir o fim `Por aprovar` por `Versão completa feita a 16 dez (noite 9), no ramo feat/i-29-missoes-mestria, por publicar: passos de mestria 1–4 por missão e criança, só com "Vi isto" do adulto (um de cada vez, nunca desce, nota opcional); próxima missão sugerida no Sozinho; jardim das 8 qualidades e "Mostrar à criança"; títulos por mestria; momento de celebrar e "Guardar como Marco". Migração 061 (a 042 deixou de servir), testada e por aplicar; sem ela, a página fica como a ponte. V-215 a V-219. Doc 04 e Política de Privacidade antes da 061 na produção. À espera do OK do Elton (merge e migração)`.
- **Doc NexSeed | Backlog**, "Última atualização": 16 de dezembro de 2026 (noite 9: I-29 versão completa feita no ramo, à espera do doc 04 e do OK).
- **Doc Testes NexSeed**, na parte dos testes, uma caixa por linha, por esta ordem: V-215, V-216, V-217, V-218, V-219 (texto igual ao do `TESTES.md`). Só depois do merge e da migração 061.
- **Missões do Gil (Doc), entrada nova "I-29 · migração 061 (só depois do OK do Elton)":** `Não aplicar antes de o Elton atualizar o doc 04 e dar o OK no chat. Depois: a partir do main, npm run db:test -- supabase/migrations/061_missoes_mestria.sql; na produção, ensaio em begin; … rollback;, depois begin; … commit;; confirmar as tabelas mission_mastery e mission_mastery_events com RLS ligada e 1 + 2 políticas; npm run db:snapshot e npm run db:types. Só acrescenta duas tabelas e um gatilho; reversão em supabase/rollback/061_missoes_mestria.sql (apaga o que os adultos registaram).`

#### Doc 04 (RGPD), para o Elton colar quando rever · I-29 versão completa (16 dez) · obrigatório antes da 061 na produção
- **Tratamento novo: "Passos de mestria das Missões do Mundo".** O adulto regista, por missão e por criança, o que viu a criança fazer: com ajuda, com uma dica, sozinha ou a ensinar alguém, com a data e uma nota opcional (até 280 caracteres). **São dados sobre o desenvolvimento de menores** (autonomia em tarefas da vida prática), escritos pelo adulto da família.
- **Finalidade:** acompanhar em família o que a criança já faz sozinha, sugerir a missão seguinte e mostrar-lhe o caminho (o jardim das qualidades). Sem avaliação, pontuação, classificação ou comparação entre crianças; não entra em relatórios para a escola, a não ser que o adulto guarde um momento como Marco (escolha dele, como hoje).
- **Base de licitude:** a mesma das restantes funcionalidades da conta (execução do serviço pedido pela família, que exerce as responsabilidades parentais). Rever com o jurista (Q-04) se os dados de desenvolvimento pedem consentimento explícito.
- **Minimização:** só o passo (1 a 4), a missão (identificador do catálogo), a data e, se o adulto quiser, uma nota curta. Nada é obrigatório. Nenhuma observação é criada automaticamente (as missões feitas antes começam no passo 1, deduzido, sem registo novo). Os pontos antigos (`points_earned`) deixam de ser lidos.
- **IA:** nada destes dados vai ao Gemini, nem a nota do adulto. Não há IA nesta funcionalidade.
- **Acesso:** só os adultos da família (RLS por família, `my_family_id()`). A equipa NexSeed não lê estas tabelas. A criança não tem conta: vê o jardim no ecrã do adulto ("Mostrar à criança"), uma criança de cada vez.
- **Conservação e apagamento:** enquanto a conta existir. Apagar a criança ou a conta apaga tudo em cascata (testado: `supabase/tests/160_apagamento_cascata.test.sql` e `210_missoes_mestria.test.sql`).
- **Portabilidade:** as duas tabelas (`mission_mastery`, `mission_mastery_events`) entram no "Exportar os meus dados" (`export-family-data`; teste `exportTables.test.ts`). A função `export-family-data` lê a lista nova só quando for publicada a partir do `main` (fazer junto com a migração).
- **Retificação:** a app não deixa apagar nem baixar um passo ("nunca desce", por desenho pedagógico). Uma correção faz-se por pedido à equipa (SQL com OK explícito) ou apagando a criança. Decidir se basta, ou se a família deve poder corrigir sozinha (pergunta ao Elton e ao jurista).
- **Segurança:** a app só escreve um "Vi isto" de cada vez; a base de dados recusa saltos, descidas e escrita para crianças de outra família.

#### Política de Privacidade, para o Elton colar quando rever · I-29 (16 dez)
- Na secção dos dados das crianças, acrescentar: `Nas Missões do Mundo, podes registar o que viste a criança fazer em cada missão (com ajuda, com uma dica, sozinha ou a ensinar alguém), com a data e, se quiseres, uma nota curta. Estes registos servem só para acompanhares o caminho da criança e sugerir a missão seguinte. Só os adultos da tua família os veem; a equipa NexSeed não os lê e não são enviados para nenhum serviço de inteligência artificial. Entram na exportação dos teus dados e são apagados quando apagas a criança ou a conta.`

#### Sheet de proveniência (noite 9)
Colunas como nas entradas anteriores: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `e82521d3-6673-492d-ab6c-117d3e942c49`, Spec `I-29 (docs/specs/I-29_mestria.md)`. Aprovado por: vazio (o merge espera pelo OK do Elton).
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-16 | `9eac329` | I-29: migração 061 dos passos de mestria (por aplicar) | feat |
| 2026-12-16 | `0d4fe67` | I-29 versão completa: passos de mestria, jardim e títulos | feat |
| 2026-12-16 | (ver `git log`: "docs: noite 9") | Noite 9: relatório, backlog, testes V-215 a V-219, SYNC (doc 04 e Política) | docs |

### Noite 8 (15–16 dez) · P-17 Horas do plano e T-34 Versões maiores (nos ramos, sem merge)

Sessão `ee4633df-8ac1-4a43-ad98-fd1980015f9b`. Trabalho aprovado por: `Elton, 15 dez 2026, no chat, "noite 8" (sem merge, sem migrações nem edge functions até ao OK)`. Os merges esperam pelo OK do Elton no chat; a coluna "Aprovado por" dos merges fica para essa altura. Não há migração (a 061 continua livre).

- **Backlog (Doc), linha P-17 (missão "Plano à medida de cada criança"), coluna Estado, substituir "Depende de P-04" por:** `Feito no ramo feat/p-17-horas-do-plano, à espera do OK para merge (noite 8, 16 dez), sem migração: no modo "horas", as horas seguem a idade e o tempo de cada criança; em "A nossa semana", "Horas fixas (opcional)" põe uma atividade a uma hora, nos dias escolhidos. A metodologia fica de fora (precisa do P-15). Spec docs/specs/P-17.md; relatório docs/RELATORIO_NOITE8_2026-12-16.md. V-210 a V-213`
- **Backlog (Doc), linha T-34 (missão "Qualidade técnica e telemóvel"), coluna Estado, substituir "Por fazer (antes de 31 jan 2027)" por:** `Feito no ramo chore/t-34-versoes-maiores, à espera do OK para merge (noite 8, 16 dez): vitest 4, vite 7 e react-router 7, um commit de cada; os 4 alertas saíram da allowlist e o npm audit --audit-level=high passa sem exceções. Nada muda para as famílias. Relatório docs/RELATORIO_NOITE8_2026-12-16.md. V-214`
- **Backlog (Doc), "Última atualização":** `16 de dezembro de 2026 (noite 8: P-17 e T-34 nos ramos, à espera do OK)`.
- **Testes NexSeed (Doc), linhas novas V-210, V-211, V-212, V-213 (P-17) e V-214 (T-34):** o texto das linhas do `TESTES.md`. Nota no topo dessas linhas: `Só depois do merge de cada ramo (antes disso não aparecem em nexseed.pt).`
- **Doc 04 (RGPD):** não muda. As horas fixas são da família (guardadas em `family_week_routines.days`, que já está no registo de tratamentos, no export e no apagamento) e não vão ao Gemini. Nada novo sobre as crianças.

#### Sheet de proveniência (ramo feat/p-17-horas-do-plano, ainda sem merge)
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-16 | `069cce7c18` | Spec do P-17: o que o P-27 e o P-04 já resolvem e a versão mais pequena | P-17 (docs/specs/P-17.md) | docs | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | `52ea1b34ce` | Horas pela idade e hora fixa: regras (planHours) e 19 testes | P-17 | feat | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | `003aad9f10` | Horas fixas em "A nossa semana", horas no Planeador e nos PDF, e2e para o CI, capturas | P-17 | feat | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | `47e3387ea4` | e2e do P-04: o campo "De" do verão pelo nome exato (CI verde) | P-17 | test | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | (ver `git log`: "docs: noite 8") | Relatório da noite 8, backlog, testes, SYNC | P-17, T-34 | docs | `Elton, 15 dez 2026, no chat, "noite 8"` |

#### Sheet de proveniência (ramo chore/t-34-versoes-maiores, ainda sem merge)
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-16 | `77e05b61d6` | vitest 4 (sai o tinypool vulnerável); tipos do Node explícitos | T-34 | chore | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | `cafbe7dc1c` | vite 7 (PWA, plugin do React e lovable-tagger compatíveis) | T-34 | chore | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | `3e85cd448e` | react-router: future flags da v7 (guia de migração) | T-34 | chore | `Elton, 15 dez 2026, no chat, "noite 8"` |
| 2026-12-16 | `761a09cb2b` | react-router 7 (pacote react-router) e allowlist do audit vazia | T-34 | chore | `Elton, 15 dez 2026, no chat, "noite 8"` |

### R-19 (13 dez) · Documentos para a escola

- **Doc NexSeed | Backlog**, missão "Portefólio e entrega às escolas": acrescentar no topo da tabela a linha:
  `R-19 | Documentos para a escola: relatório do período (identificação completa, uma secção por área com as Aprendizagens Essenciais, Cidadania e Desenvolvimento, fotos à escolha) e projeto educativo, gerados a partir dos registos e revistos pela família | Elton, 13 dez: missão prioritária. O relatório atual é só uma compilação | A/A | M | Fase a no ramo, só equipa, sem IA, por publicar; fase b (BD e IA) por decidir`
- **Doc NexSeed | Backlog**, "Última atualização": 13 de dezembro de 2026 (R-19).
- **Doc NexSeed | Backlog**, linha R-19, coluna Estado (14 dez): `Fase a publicada a 14 dez (só equipa, /documentos-escola, sem IA), com as lições do 1.º relatório real; fase b (BD e IA) por decidir`. "Última atualização": 14 de dezembro de 2026.
- **Doc Testes NexSeed**, acrescentar V-203 e V-204 (texto em `TESTES.md`).
- **Sheet de proveniência**, linha nova: `R-19 | feat/documentos-escola → main | Documentos para a escola (fase a) e correção do teste do "Para ti" dependente da data | Elton | 14 dez 2026 ("avança para produção")`.


A arrumação de 11 dez, o registo seguinte (Sheet) e as entradas do doc 04 (RGPD) e da Política de Privacidade, para o Elton colar quando rever com o jurista (Q-04). O agente não abre o Drive.

### Arrumação de 11 dez (BACKLOG.md, TESTES.md, RESOLVIDO.md)

Arrumação de 11 dez: os Docs já estão arrumados pelo Claude; nada a aplicar além das linhas de proveniência.

- Inclui o I-56 (spec do CRM, outra sessão, ramo `docs/I-56-spec`), que fica em "Missões desta semana"; a linha já está no Doc.
- Por copiar do Doc para o `BACKLOG.md`: T-32, I-57 e T-33 (só existem no Doc).

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, Data de aprovação `2026-12-11`.
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-11 | `33d1bb9e65` | Spec do CRM da equipa; linha I-56 no backlog (outra sessão) | I-56 (docs/specs/I-56_crm.md) | docs | `Elton (modo autónomo, decisão de 3 dez 2026)` |
| 2026-12-11 | `c56504bcc7` | Arrumação do backlog: BACKLOG.md por missões, TESTES.md, RESOLVIDO.md; regras no CLAUDE.md e no SYNC; "De onde vem o trabalho" | Arrumação (decisão do Elton, 11 dez) | docs | `Elton (11 dez 2026, no chat: "ARRUMAÇÃO DO BACKLOG")` |

O commit que preenche esta linha, o merge do ramo `docs/I-56-spec` dentro do ramo da arrumação e o merge final ("Merge: arrumação do backlog") encontram-se no `git log` do `main` pela mensagem e entram no registo seguinte.

#### Doc 04 (RGPD), para o Elton colar quando rever · I-56 (11 dez)
- Entrada nova: `Contactos de parceiros (I-56, CRM da equipa): nome, papel e contacto profissional público de pessoas de organizações que chegam às famílias (comunidades, grupos, criadoras de conteúdo, associações, media). Base legal: interesse legítimo B2B; pessoas sem organização (mães da co-criação) só com consentimento registado e data. Só contactos públicos e profissionais, nada copiado de grupos privados. "Não contactar" é definitivo e tira a pessoa de tudo; "Apagar pessoa" é apagamento real, um a um. Retenção: revisão anual das pessoas sem contacto há 24 meses, decidida pela equipa (nada se apaga sozinho). Só a equipa (team_admins) tem acesso. Não entra na exportação de dados das famílias. Se a conta de um membro da equipa for apagada, os dados ficam (são da NexSeed). Bancos e marcas com produtos financeiros para crianças ficam em "Não contactar" por omissão.`

### Registo seguinte (11 dez) · acerto fora de ramo e passagem da noite 5 para "Aplicado"

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`, Data de aprovação `2026-12-11`.
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-11 | `6944db546d` | SYNC e backlog com o acerto do T-28. **Exceção à regra:** commit feito diretamente no `main`, fora de um ramo e sem merge | T-28 | docs | `Elton (11 dez 2026, no chat: "noite 5")`; exceção registada a pedido do Elton (11 dez, no chat: "a registar como exceção") |
| 2026-12-11 | `8bb36eab2b` | SYNC: noite 5 passa a "Aplicado"; registo do 6944db5 como exceção | SYNC | docs | `Elton (11 dez 2026, no chat: "Passo 0 extra")` |
| 2026-12-11 | (o merge que traz esta entrada para o `main`: `Merge: SYNC, noite 5 aplicada`) | Merge: SYNC, noite 5 aplicada | SYNC | merge | `Elton (11 dez 2026, no chat: "Passo 0 extra")` |

Um commit não pode conter o próprio hash: o commit que preencheu esta linha ("docs(sync): hash da passagem da noite 5") e o merge ("Merge: SYNC, noite 5 aplicada") encontram-se no `git log` do `main` pela mensagem e entram no SYNC seguinte.


#### Doc 04 (RGPD), para o Elton colar quando rever · Noite 5 (11 dez)
- Entrada nova (ou completar a de dados de crianças): `Marcos e acontecimentos (R-05): o adulto pode registar marcos de cada criança (data, título, categoria, descrição opcional), em qualquer idade; aparecem no relatório do trimestre e no PDF do portefólio que a família entrega à escola. Já existiam desde a migração 012 (child_milestones, só a família vê); na noite 5 só mudaram as categorias e a saída no PDF. Não vão para a IA. Apagam-se com a conta.`
- Entrada nova: `Sinais da Financinhas a partir do Diário (I-23): o texto de um registo do Diário é comparado, no browser, com os sinais "o que observar" por confirmar da mesma criança, só por palavras (sem IA, sem enviar nada para fora). Nada é confirmado sem o adulto.`

#### Doc 04 (RGPD) e Política de Privacidade (para o Elton colar quando rever; não abrir Drive) · Noite 1 (8 dez)
- Doc 04, lista de tratamentos, entrada nova: `Agenda na Google Calendar (I-52). Tratamento iniciado pelo adulto: quando cria o endereço, a agenda da família (títulos, datas e horas dos eventos, pausas, extracurriculares, eventos da comunidade a que se juntaram e, se escolher, os dias de estudo) passa a ser lida pelo serviço de calendário que ele escolher (Google, Apple, Microsoft), por escolha dele e para a conta dele. Por omissão, sem nomes das crianças (só iniciais) e sem as notas dos eventos. O adulto desliga quando quiser; o endereço deixa de funcionar de imediato, mas o que o serviço já copiou fica na conta dele até o calendário atualizar ou ele o apagar. Base: execução do serviço pedido pelo adulto. A NexSeed guarda só o hash do endereço e a data do último acesso.`
- Doc 04, entradas novas (I-04 e I-51): `Pagamentos (I-04): Stripe como subcontratante (DPA por aceitar antes de ligar); vai o email do responsável e um identificador da família, nunca dados de crianças; guarda-se o estado da subscrição e o escalão (número de crianças, não quem são).` e `Programa de arranque (I-51): respostas mensais do adulto sobre a app (opinião), guardadas enquanto a conta existir; a equipa vê-as por um código da família, sem nome nem email.`
- Política de Privacidade, linha nova: `Se ligares a agenda a um calendário externo (por exemplo, a Google Calendar), os títulos, as datas e as horas da agenda da família passam a ser lidos por esse serviço, na tua conta e por tua escolha. Por omissão, sem os nomes das crianças. Podes desligar a qualquer momento em Agenda ou em Definições.`

#### Doc 04 (RGPD), para o Elton colar quando rever · Noite 2 (9 dez)
- Entrada nova: `Inquéritos da Financinhas (I-53): respostas do adulto (opinião), com o escalão (5–6, 7–8, 9–12) e o número da sessão, nunca a idade nem o nome da criança; guardadas enquanto a conta existir. Métricas de uso só agregadas (aulas geradas e dadas por escalão; aulas apagadas contadas sem família). Nada vai ao Gemini nem aparece à criança.`

#### Doc 04 (RGPD) e jurista (para o Elton colar quando rever) · Noite 3 (10 dez)
- Doc 04, entrada nova: `Retenção das contas grátis (I-04, decisão de 8 dez, em ensaio): uma conta no Comunidade sem atividade há 9 meses (entrar, registar no Diário ou gerar um plano) recebe um aviso por email com a ligação para exportar tudo; 30 dias depois apagam-se as fotos do Diário. Hoje só existe a lista para a equipa, sem envios nem apagamentos (retention_enabled = false), à espera do jurista (Q-23).`
- Doc 04, entrada nova: `Semana de experiência (I-58): guarda-se a semana do plano de experiência e o número de gerações do plano (da família), para o teto contra abuso e para o funil da equipa (só agregados). A data de nascimento pode ser aproximada a partir do ano de escolaridade (minimização).`
- Lista do jurista (Q-04): juntar a Q-23.

### Noite 6 (11–12 dez) · Passo 0

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Coautoria IA: `Claude Opus 5.5`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc):** nada a aplicar. As linhas T-32, I-57 e T-33 já estão no Doc; no `BACKLOG.md` trocaram a nota "Por copiar do Doc" (texto igual ao do Doc).
- **IDs livres confirmados no arranque:** V-197, Q-26, T-34, I-60, P-51, R-19, B-14.
- **CI do `main`:** verde. **Produção:** igual ao `main` (`f0914d4b5d`).

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-11 | (ver `git log`: "docs: noite 6, passo 0") | T-32, I-57, T-33 copiadas do Doc para o BACKLOG.md; PROGRESSO_NOITE6 | Noite 6, passo 0 | docs | `Elton, 11 dez 2026, no chat, "noite 6"` |

### Noite 6 · M1 · T-32 Segurança

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc), Missões desta semana, linha T-32, coluna Estado:** `Feito a 11 dez (noite 6), ver Resolvido e docs/SEGURANCA.md: 0 críticos, 3 altos e 5 médios corrigidos (migração 059). Falta: Elton e Andrea ligarem os dois passos (Definições) e pedirem para ligar a regra da equipa; CSP passa a obrigatória depois de verificada; recomendações do Auth para o Gil. Teste: V-201`
- **Backlog (Doc), missão "Qualidade técnica e telemóvel", linha nova:** `| T-34 | Versões maiores de dependências com alertas: react-router 7, vite 6+, vitest 4+ | T-32 (11 dez): npm audit ficou com 4 alertas que só se resolvem com versões maiores, aceites até 31 jan 2027; depois o CI volta a falhar | M/M | M | Por fazer (antes de 31 jan 2027) |`
- **Resolvido (Doc), "Qualidade técnica (sem impacto visível)", linha nova T-32:** o texto da linha T-32 do `RESOLVIDO.md`.
- **Testes NexSeed (Doc), linha nova V-201:** o texto da linha V-201 do `TESTES.md` (verificação em dois passos em Definições).
- **Missões do Gil (Doc), entrada nova "T-32 · Segurança (11 dez)":** `1) Token da Vercel: o da Keychain dá 403; criar um novo (para confirmar deploys e listar os nomes das variáveis). 2) Auth: decidir as recomendações de docs/SEGURANCA.md (palavra-passe com 8+, HIBP, reautenticação, CAPTCHA antes de janeiro, sessões da equipa). 3) HSTS includeSubDomains: confirmar que todos os subdomínios de nexseed.pt têm HTTPS. 4) Confirmar os segredos E2E_EMAIL e E2E_PASSWORD no GitHub (CI noturno). Motivo: o agente não muda definições do Auth, da Vercel nem do GitHub.`
- **Doc 04 (RGPD), para o Elton colar quando rever:** `Segurança (T-32, 11 dez): RLS testada automaticamente em todas as tabelas; a exportação cobre todas as tabelas com dados da família (um teste falha se faltar alguma) e filtra sempre pela família de quem pede; apagar a conta apaga em cascata tudo o que é da família, ficando anónimos só os eventos de uso, os tópicos do Fórum, as denúncias e os eventos públicos da Agenda; as fotos sobem sem a localização (EXIF); verificação em dois passos disponível e obrigatória para a equipa quando ligada. Plano de resposta a violações (CNPD em 72 h) em docs/SEGURANCA.md.`

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-11 | `509af35560` | T-32: auditoria e reforço de segurança (RLS, edge functions, fotos, dois passos, cabeçalhos, CI) | T-32 (docs/SEGURANCA.md) | feat | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | (ver `git log`: "docs: T-32 no backlog, resolvido, testes e SYNC") | Documentos do T-32 | T-32 | docs | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | (ver `git log`: "Merge: T-32 segurança") | Merge do T-32 | T-32 | merge | `Elton, 11 dez 2026, no chat, "noite 6"` |

### Noite 6 · M2 · I-57 Códigos de origem

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc), Missões desta semana, linha I-57, coluna Estado:** `Feito a 11 dez (noite 6), ver Resolvido; spec docs/specs/I-57_codigos_origem.md; migração 057. Página da equipa: Códigos de origem. Teste: V-202`
- **Resolvido (Doc), "E10 · Comunidade, conteúdos e negócio", linha nova I-57:** o texto da linha I-57 do `RESOLVIDO.md`.
- **Testes NexSeed (Doc), linha nova V-202:** o texto da linha V-202 do `TESTES.md`.
- **Doc 04 (RGPD), entrada nova, para o Elton colar quando rever:** `Código de origem (I-57): guarda-se só o código do canal por onde a família chegou (por exemplo, INSTA-JAN), uma vez, no registo; não se guarda quem enviou a ligação nem o percurso no site. No browser, o código fica só no separador aberto (sessionStorage), sem cookies, até criar a conta. A equipa vê apenas quantas famílias entraram e ativaram por código. Apaga-se com a conta.`

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-11 | `8a36cf81d3` | I-57: códigos de origem por canal (migração 057, página da equipa, captura no browser) | I-57 (docs/specs/I-57_codigos_origem.md) | feat | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | (ver `git log`: "docs(sync): I-57") | SYNC do I-57 | I-57 | docs | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | (ver `git log`: "Merge: I-57 códigos de origem") | Merge do I-57 | I-57 | merge | `Elton, 11 dez 2026, no chat, "noite 6"` |

### Noite 6 · M3 · I-56 CRM da equipa

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc), Missões desta semana, linha I-56, coluna Estado:** `Feito a 11 dez (noite 6), ver Resolvido: migração 058, /equipa/crm (Hoje, Quadro, Lista, ficha, Definições com importação do Sheet), registo rápido, boletim de segunda (modo de teste). Com os dois ajustes do Elton (tipo "marca"; importação do CSV do Sheet tal como está). As 6 decisões da spec foram confirmadas pelo Elton (11 dez). Testes: V-193 a V-196`
- **Resolvido (Doc), "E10 · Comunidade, conteúdos e negócio", linha nova I-56:** o texto da linha I-56 do `RESOLVIDO.md`.
- **Testes NexSeed (Doc), linhas novas V-193 a V-196:** o texto das linhas do `TESTES.md`.
- **Doc 04 (RGPD):** a entrada "Contactos de parceiros (I-56)" já está em "Por aplicar" (arrumação de 11 dez); acrescentar no fim: `Marcas e bancos com produtos financeiros para crianças entram em "Não contactar" por omissão, com a nota "sem decisão do Elton".`

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-11 | `dc643949e6` | I-56: CRM da equipa (migração 058, páginas /equipa/crm, importação do Sheet, boletim de segunda) | I-56 (docs/specs/I-56_crm.md) | feat | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | (ver `git log`: "docs(sync): I-56") | SYNC do I-56 | I-56 | docs | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | (ver `git log`: "Merge: I-56 CRM da equipa") | Merge do I-56 | I-56 | merge | `Elton, 11 dez 2026, no chat, "noite 6"` |

### Noite 6 · M5 · Notas do Elton (P-51 a P-54)

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc), missão "Plano à medida de cada criança", linhas novas P-51, P-52, P-53 e P-54:** o texto das linhas do `BACKLOG.md`.
- **Backlog (Doc), "Perguntas à espera de resposta", linha nova Q-26:** o texto da linha do `BACKLOG.md`.
- **Backlog (Doc), Missões desta semana, nota "Notas do Elton no Testes NexSeed":** `as 4 notas passaram a P-51 a P-54 (missão Plano à medida de cada criança), feitas a 12 dez; Q-26 sobre a nota 3.`
- **Testes NexSeed (Doc), linhas novas V-197 a V-200:** o texto das linhas do `TESTES.md`.
- **Testes NexSeed (Doc), secção "1. Notas novas" → passar para "Notas já respondidas" no Resolvido, com a resposta numa frase:**
  1. Nota do Planeador (tocar numa atividade): `Feito (P-51): tocar no título de qualquer atividade, na semana ou no horário, abre o detalhe completo, como no "Ver o dia", também com o teclado; Escape fecha.`
  2. Nota do Rumo do ano (seletor e nome): `Feito (P-52): por baixo do título há "Para quem" com um botão grande por criança e o nome e o ano da criança em letra grande, nas duas vistas e no telemóvel.`
  3. Nota do pré-escolar (V-157): `Feito (P-53): as áreas e os domínios das OCEPE aparecem no Diário, no plano, no Rumo do ano › Áreas e nos Manuais; escolhi mostrar todos os do currículo do pré-escolar e deixei a Q-26 para confirmares.`
  4. Nota dos manuais: `Feito (P-54): nas disciplinas com manual, cada atividade segue o tema da semana pela ordem do índice e diz a página; se a IA fugir ao tema, a app pede outra vez só esse bloco, e a semana seguinte continua de onde esta ficou.`

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-12 | `04a81dd54c` | Notas do Elton: detalhe da atividade no Planeador, "Para quem" no Rumo, OCEPE no pré-escolar, manuais pelo tema da semana | P-51 a P-54 (docs/specs/) | feat | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-12 | (ver `git log`: "docs(sync): M5") | SYNC do M5 | P-51 a P-54 | docs | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-14 | `3360b33ef8` | Merge do M5 (com o R-07 e a spec do P-04) | P-51 a P-54, R-07, P-04 | merge | `Elton, 11 dez 2026, no chat, "noite 6"` |

### Noite 6 · M4 · T-33 Testes em situações diferentes

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc), Missões desta semana, linha T-33, coluna Estado:** o texto da coluna Estado da linha T-33 do `BACKLOG.md`.
- **Backlog (Doc), missão "Qualidade técnica e telemóvel", linha nova T-35:** `| T-35 | Contraste de cor: rever o dourado como cor de texto e as etiquetas com transparência, até o axe não ter avisos de contraste | T-33 (12 dez): o axe nas 5 tarefas principais só passa sem a regra do contraste; já melhorados a barra lateral, o cinzento secundário e as ligações do registo | M/M | S | Por fazer (revisão do design com a Andrea; depois tirar a exceção do teste) |`
- **Resolvido (Doc), "Qualidade técnica (sem impacto visível)", linha nova T-33:** o texto da linha T-33 do `RESOLVIDO.md`.

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-12 | (ver `git log`: "test(T-33)") | T-33: matriz de testes (7 projetos de browser e ecrã, famílias fictícias, datas, falhas de rede, axe e teclado, PDFs e fotos no browser), CI rápido e noturno | T-33 (docs/TESTES_MATRIZ.md) | test | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-14 | `12635b4c0c` | Merge do T-33 (com a CSP obrigatória) | T-33 | merge | `Elton, 11 dez 2026, no chat, "noite 6"` |

### Noite 6 · Parte 2 · R-07, P-04, B-05, B-13

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 11 dez 2026, no chat, "noite 6"`. Data de aprovação `2026-12-11`.

- **Backlog (Doc), linha R-07, coluna Estado:** o texto da coluna Estado da linha R-07 do `BACKLOG.md`.
- **Testes NexSeed (Doc), linha nova V-205:** o texto da linha V-205 do `TESTES.md`.
- **Backlog (Doc), linha P-04, coluna Estado, acrescentar no fim:** `Spec pronta a 13 dez (noite 6): docs/specs/P-04_minutos_inverno_verao.md (migração 060 prevista).`
- **Backlog (Doc), linha B-05, coluna Estado, acrescentar no fim:** `13 dez (noite 6): --verificar no Mac do Elton: .env.backup fora do git ✓; faltam SUPABASE_DB_URL, BACKUP_DIR, BACKUP_PASSPHRASE, pg_dump, pg_restore e gpg (o backup é do Gil; não foi feito).`
- **Backlog (Doc), linha B-13, coluna Estado, acrescentar no fim:** `13 dez (noite 6): não feito pelo agente: neste Mac há o token do Supabase, mas não há chave do Resend guardada. Lista de 2 minutos para o Gil no Missões do Gil.`
- **Missões do Gil (Doc), entrada nova "B-13 · Emails de conta pelo Resend (2 minutos)":** `1) Resend › API Keys: criar uma chave só de envio ("Sending access") para o domínio nexseed.pt (ou usar a que já está nos secrets das edge functions). 2) Supabase › Authentication › Emails › SMTP Settings: ligar "Custom SMTP"; host smtp.resend.com; porta 465; utilizador resend; password = essa chave; remetente geral@nexseed.pt; nome NexSeed. 3) Authentication › Rate Limits: "emails por hora" = 30. 4) Authentication › Email Templates › Confirm signup: confirmar que o texto está em português. 5) Criar uma conta de teste com geral+b13@nexseed.pt, confirmar que o email chega, e apagar essa conta em Authentication › Users. Antes de mudar, copiar os campos atuais para docs/B-13_antes.md. Motivo: o agente não muda definições do Auth e neste Mac não há chave do Resend.`
- **Missões do Gil (Doc), entrada "B-05", acrescentar:** `13 dez: o --verificar no Mac do Elton confirma que falta tudo o que é do Gil (variáveis do .env.backup, pg_dump 17, pg_restore e gpg). O primeiro backup continua a bloquear o lançamento.`

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-13 | `59c8250c2f` | R-07: relatório e portefólio compactos para imprimir | R-07 (docs/specs/R-07_compacto.md) | feat | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-13 | (ver `git log`: "docs: P-04 spec") | P-04: spec dos minutos por criança e do inverno/verão; B-05 e B-13 verificados | P-04, B-05, B-13 | docs | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-14 | `bf1304ce59` | P-54: "Lição seguinte · <título>" conta como tema (encontrado com um plano real) | P-54 | fix | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-14 | (ver `git log`: "Merge: P-54 lição seguinte; relatórios") | Merge do fix do P-54, relatórios da noite 6 e da semana | P-54, M6 | merge | `Elton, 11 dez 2026, no chat, "noite 6"` |

- **Backlog (Doc), linhas P-51, P-52, P-53, P-54 e R-07, coluna Estado, acrescentar no fim:** `Publicado a 14 dez, ver Resolvido.`
- **Resolvido (Doc):** linhas novas P-51, P-53, P-54 (E2), P-52 (E3), R-07 (E7) e T-33 (Qualidade técnica): o texto das linhas do `RESOLVIDO.md`.
- **Testes NexSeed (Doc):** o teste do compacto para imprimir é o **V-205** (o V-203 é dos documentos da escola, de outra sessão).

### Noite 7 (14–15 dez) · P-04 Tempo por criança (no ramo, sem merge)

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Trabalho aprovado por: `Elton, 14 dez 2026, no chat, "noite 7" (sem merge nem 060 até ao OK)`. O merge e a migração 060 esperam pelo OK do Elton no chat; a coluna "Aprovado por" do merge fica para essa altura.

- **Backlog (Doc), linha P-04, coluna Estado, substituir a última frase ("Spec pronta a 13 dez…") por:** `Feito no ramo feat/p-04-tempo-por-crianca, à espera do OK para merge e para a 060 (noite 7, 15 dez): minutos por dia na ficha da criança e verão com menos tempo em "A nossa semana". Relatório: docs/RELATORIO_NOITE7_2026-12-15.md. V-206 a V-209.`
- **Backlog (Doc), "Última atualização":** `15 de dezembro de 2026 (noite 7: P-04 feito no ramo, à espera do OK)`.
- **Testes NexSeed (Doc), linhas novas V-206, V-207, V-208 e V-209:** o texto das linhas do `TESTES.md`. Nota no topo dessas linhas: `Só depois do merge e da migração 060 (antes disso os campos não aparecem).`
- **Doc 04 (RGPD, base do Projeto "NexSeed | DEV"), registo de tratamentos, linha nova:** `Tempo de estudo por dia, por criança (children.daily_minutes: 30, 60, 120 ou 180 minutos; opcional) e verão com menos tempo, por família (family_week_routines.summer: datas e percentagem; opcional). Finalidade: ajustar o número de atividades do plano semanal. Dado mínimo: um número por criança, escolhido pela família; sem escolha, nada se guarda. Ao Gemini vai só o número de minutos de cada atividade (ex.: "~15 min"), nunca o nome nem a escolha em si. Acesso: só a família (RLS por my_family_id(); a equipa não lê). Export: incluído (tabelas children e family_week_routines). Apagamento: em cascata com a criança e com a família. Base: a mesma do plano semanal (execução do serviço pedido pela família).`
- **Missões do Gil (Doc), entrada nova "P-04 · abrir o PR (1 minuto, se o Elton pedir)":** `Neste Mac não há gh nem acesso do agente ao GitHub para abrir PRs. O ramo feat/p-04-tempo-por-crianca está publicado; abrir em https://github.com/gmsr99/NextSeed/pull/new/feat/p-04-tempo-por-crianca com o título "P-04: tempo de estudo por criança e verão com menos tempo" e o texto da secção "Texto do PR" do docs/RELATORIO_NOITE7_2026-12-15.md. Não fazer merge: espera pelo OK do Elton.`
- **Missões do Gil (Doc), entrada "Token da Vercel", acrescentar:** `14 dez: o token na Keychain deste Mac (nexseed-vercel-token) responde 403 ao projeto next-seed. As pré-visualizações pedem login na Vercel (SSO). Motivo: o agente não consegue ver o estado dos deploys pela Vercel nem abrir pré-visualizações; usa a API pública do GitHub.`

#### Sheet de proveniência (ramo, ainda sem merge)
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-14 | `8af1ae73b7` | Snapshot do esquema e tipos da produção (depois da 057 a 059) | P-04 (preparação) | chore | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-14 | `d41595b0a1` | Migração 060: children.daily_minutes e family_week_routines.summer, teste 200 e reversão (não aplicada) | P-04 (docs/specs/P-04_minutos_inverno_verao.md) | feat | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-14 | `877173b20d` | Plano de referência antes do P-04 (sem escolha = igual) | P-04 | test | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-14 | `6e56a16ec1` | Gerador: blocos e minutos por criança, verão com menos tempo | P-04 | feat | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-14 | `40bcd7f8cc` | Ficha da criança e "A nossa semana" (com a app a funcionar sem a 060) | P-04 | feat | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-14 | `69b99a582b` | e2e do P-04 contra o Supabase local do CI | P-04 | test | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-15 | `870dfbc63d` | Verão em "A nossa semana" cabe no telemóvel; capturas | P-04 | fix | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-15 | `f56ab1e1ff` | e2e do P-04: o resumo do verão aparece em dois sítios (CI verde) | P-04 | test | `Elton, 14 dez 2026, no chat, "noite 7"` |
| 2026-12-15 | (ver `git log`: "docs: noite 7") | Relatório da noite 7, backlog, testes, SYNC | P-04 | docs | `Elton, 14 dez 2026, no chat, "noite 7"` |

### Noite 7b (15 dez) · P-04 publicado e 060 aplicada

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Aprovado por: `Elton, 15 dez 2026, 00:59, no chat ("Tens o meu ok")`.

- **Backlog (Doc), linha P-04, coluna Estado, substituir "Feito no ramo feat/p-04-tempo-por-crianca, à espera do OK para merge e para a 060 (noite 7, 15 dez)" por:** `Publicado (merge do PR #2, 15 dez) e 060 aplicada a 15 dez (noite 7 e 7b)`.
- **Backlog (Doc), "Última atualização":** `15 de dezembro de 2026 (noite 7b: P-04 publicado, 060 aplicada)`.
- **Testes NexSeed (Doc), V-206 e V-207, nota:** `15 dez: passaram com a conta de demonstração (C1/C2) em nexseed.pt; falta o Elton confirmar na conta dele.` Tirar das linhas V-206 a V-209 a nota "Só depois do merge e da migração 060".

#### Sheet de proveniência
| Data | Commit | Descrição | Spec | Tipo | Aprovado por |
|---|---|---|---|---|---|
| 2026-12-15 | `7605b6bd8e` | Merge: P-04 tempo de estudo por criança e verão com menos tempo (PR #2) | P-04 (docs/specs/P-04_minutos_inverno_verao.md) | merge | `Elton, 15 dez 2026, 00:59, no chat ("Tens o meu ok")` |
| 2026-12-15 | (sem commit) | Migração 060 aplicada na produção às 01:15, a partir do main, depois do ensaio em begin…rollback | P-04 | migração | `Elton, 15 dez 2026, 00:59, no chat ("Tens o meu ok")` |
| 2026-12-15 | `dbabc45` | Snapshot do esquema e tipos depois da 060 (ramo chore/snapshot-060, sem merge) | P-04 | chore | `Elton, 15 dez 2026, 00:59, no chat ("Tens o meu ok")`; merge à espera do OK |
| 2026-12-15 | (ver `git log`: "docs: noite 7b") | Relatório 7b, backlog, estado atual, SYNC | P-04 | docs | `Elton, 15 dez 2026, 00:59, no chat ("Tens o meu ok")` |

## Aplicado

- **11 dez, aplicado pelo Claude com os conectores Google (Backlog, Testes NexSeed, Missões do Gil e 31 linhas no Sheet, de 2acd1a0 a e3836cd):** a entrada "Noite 5" abaixo. Ficam em "Por aplicar" as entradas do doc 04 e da Política (incluindo a da noite 5).

### Noite 5 (11 dez) · preparar o sábado, T-30, T-31, CI estável (T-28, T-29), I-23, P-05, R-05, lançamento

#### NexSeed | Backlog
- Topo: "Última atualização: 11 de dezembro de 2026" (fica).
- Tabela "Perguntas à espera de resposta":
  - **Q-13** (marcos no relatório): **tirar** a linha (tratada: o R-05 foi feito na noite 5, a pedido do Elton na missão).
  - linha nova a seguir à Q-23:
  - `| Q-25 | Análise de cobertura (P-05): (A) tirar o "thinking" do Gemini e dar-lhe novas tentativas quando o Gemini está ocupado, como no plano (recomendado); (B) manter o thinking e só acrescentar as novas tentativas; (C) deixar como está | Medido na noite 5 (docs/specs/P-05_thinking.md): o thinking não mudou nada nas ligações ao currículo e gastou 0 tokens; 10 em 22 pedidos deram "Gemini ocupado" e a cobertura não tenta outra vez. Cerca de 1 h |  |`
- Tabela "Para testar", três linhas novas a seguir à V-189:
  - `| V-190 | Diário › Nova Atividade (conta do Elton, com a Financinhas e um sinal "o que observar" por confirmar, por exemplo depois de importar o histórico) | Escrever o que viste e que corresponde ao sinal (ex.: "disse sozinho que a vontade já tinha passado") e guardar | Aparece "Isto parece um sinal da Financinhas" com a competência, o "se confirmares" e as palavras que coincidiram; "Não é isto" deixa o sinal por confirmar; "Vi isto" confirma-o (aparece em O que observar como confirmado) (I-23) |  |`
  - `| V-191 | Diário › Nova Atividade (conta do Elton) | Registar uma atividade sem nada a ver com a Financinhas (ex.: contas de somar) | Guarda como sempre, sem nenhuma janela da Financinhas (I-23) |  |`
  - `| V-192 | Portefólio › Marcos (conta do Elton) | Novo Marco: ver as categorias; registar um marco de uma criança do 1.º ciclo (ex.: "Apresentou o projeto aos avós", Projeto ou apresentação); depois Exportar PDF do portefólio dessa criança | Há Aprendizagem, Projeto ou apresentação e Acontecimento (além das antigas); o PDF do portefólio tem a secção Marcos com o marco; o relatório do trimestre também (R-05) |  |`
- **B-05** (E1), coluna Estado: acrescentar no fim ` 11 dez (noite 5): o Gil precisa de 3 coisas no Mac dele: o `pg_dump` 17 (`brew install postgresql@17`), o `gpg` (`brew install gnupg`) e o ficheiro `.env.backup` na raiz do repositório (fora do git) com a password da base de dados (na ligação `SUPABASE_DB_URL`) e a frase de cifra (`BACKUP_PASSPHRASE`). `./scripts/backup-semanal.sh --verificar` diz o que falta. Bloqueia o lançamento (docs/LANCAMENTO_JANEIRO.md).`
- **T-13** (✅ FEITO), coluna Estado: acrescentar no fim ` Nome do ficheiro: `NexSeed_selo-2026-11_2026-12-03.bundle`.`
- **I-13** (E10), coluna Estado: trocar `Vai passar a guia dentro do espaço Lei e escola do Fórum (I-47)` por `Passou a guia dentro do espaço Lei e escola do Fórum (I-47; confirmado no código a 11 dez: `/direitos` leva a `/forum?espaco=lei-e-escola&guia=1`). Até o Fórum abrir, as famílias veem "Fórum: em breve"; a equipa vê o guia`.
- **T-28** e **T-29** (Qualidade técnica), linha inteira de cada uma, e **mover as duas para ✅ FEITO**:
  - `| T-28 | O job de testes `e2e-equipa` do CI falha de vez em quando (merges f763025 e 23080ba6d8) | Claude, 10 e 11 dez | B/M | S | Por investigar. A 10 dez foi a pesquisa "setembro" do Fórum (anotação do Playwright); a 11 dez não houve anotação de teste, por isso falhou num passo de preparação (Supabase local ou dados); os 3 merges seguintes passaram. Ler os registos do CI precisa de login no GitHub (Gil, ou `gh` com sessão no Mac) **Feito a 11 dez (noite 5).** A 11 dez falhou o `supabase start` (passo 6, sem mensagem). Agora `scripts/e2e-local/start.sh`: até 3 tentativas, espera pela API, sementeira repetida do zero uma vez, registos como artefacto quando falha. Nas 3 rondas de 5 execuções a preparação passou 15 em 15; as falhas que apareceram eram de testes (visita guiada por cima, pesquisa do Fórum) e foram corrigidas (`skipTours`, pesquisa repetida). 3.ª ronda: **5 em 5**. Merge `52d3a13` |`
  - `| T-29 | O teste "Ver o dia" (`e2e/semana-e-dia.spec.ts`) depende do conteúdo do plano de demonstração do próprio dia (procura uma frase sobre o g e o j) | Claude, 11 dez (noite 4): à sexta 11 dez falhou porque o plano de 7 dez da conta de demonstração está deslocado (T-26) | B/B | S | Por fazer: o teste deve preparar o seu próprio plano, ou procurar só a estrutura (Objetivo, Para explicar, Materiais) **Feito a 11 dez (noite 5).** O teste fixa o relógio do browser numa semana com plano guardado (segunda 7 e sexta 11 dez) e verifica só a estrutura (Objetivo, Para explicar, Materiais); ao domingo (6 dez) confirma que não há "Ver o dia". Datas no passado de propósito (com o relógio à frente do servidor, a sessão expira). 3 em 3 contra nexseed.pt. Merge `52d3a13` |`
- Linhas novas, **diretamente em ✅ FEITO** (Qualidade técnica):
  - `| T-30 | O recurso do Gemini deixou de funcionar: com o Flash ocupado, o 1.º plano saía com as atividades-base | Claude, 11 dez (noite 5): e2e primeiro-plano contra nexseed.pt; o `gemini-2.5-flash-lite` responde 404 | A/A | S | **Feito a 11 dez.** Lista de recurso (`gemini-flash-lite-latest`, `gemini-2.5-flash-lite`, `gemini-flash-latest`; um modelo que não existe passa ao seguinte), nova tentativa do Flash após 1,5 s, e 503 "ocupado" à app se tudo falhar. Função `generate-weekly-plan` publicada a partir do `main`; diagnóstico confirmou: flash 200, flash-lite-latest 200, 2.5-flash-lite 404. Spec: docs/specs/T-30.md. Merge `3e28f4a` |`
  - `| T-31 | "Plano guardado" aparecia antes de as atividades estarem gravadas; uma gravação interrompida deixava uma versão vazia que escondia o plano | Claude, 11 dez (noite 5), ao gerar de novo o plano de demonstração | A/A | S | **Feito a 11 dez.** O estado "guardado" só muda depois de as atividades estarem gravadas; a app abre a versão mais recente **com atividades** (Planeador, Início, Diário, fecho da semana, semana da criança). Na produção havia 2 versões vazias, ambas da família de demonstração (nenhuma família real). Sem migração. Spec: docs/specs/T-31.md. Merge `c4be8cf` |`
- **I-23** (E11), linha inteira, e **mover para ✅ FEITO** (E11):
  - `| I-23 | Confirmar sinais a partir de um registo do Diário | FIN_11 B6 | B/B | M | **Feito a 11 dez (noite 5).** Depois de guardar no Diário, se a família usa a Financinhas e há sinais por confirmar dessa criança, a app propõe-os ("Isto parece um sinal da Financinhas"); o adulto decide um a um ("Vi isto" confirma; "Não é isto" deixa por confirmar). Só regras, sem IA; sem migração. Spec: docs/specs/I-23.md. Merge `fa41b5f`. V-190, V-191 |`
- **R-05** (E6), linha inteira, e **mover para ✅ FEITO** (E6):
  - `| R-05 | Registar marcos e acontecimentos importantes (todas as idades) que entram no relatório | F-02, F-05. BD; rever doc 04 (dados de desenvolvimento de menores) | M/M | M | **Versão mínima feita a 11 dez (noite 5)**, sem migração (os marcos existem desde a 012): categorias para qualquer idade (Aprendizagem, Projeto ou apresentação, Acontecimento), texto do separador Marcos, e os marcos no PDF do portefólio (já estavam no relatório do trimestre). Doc 04: entrada em "Por aplicar" no SYNC. Spec: docs/specs/R-05.md. V-192 |`
- **P-05** (E2), linha inteira (fica em E2, à espera da Q-25):
  - `| P-05 | Decidir se a análise de cobertura mantém o "thinking" do Gemini | Docs (A-04) | B/M | S | Medido a 11 dez (noite 5), sem mudar a produção: 0 tokens de raciocínio mesmo com o thinking ligado, as mesmas ligações ao currículo, cerca de 2,5 s e 0,003 $ por análise; 10 em 22 pedidos deram "Gemini ocupado" (a cobertura não tenta outra vez). Spec: docs/specs/P-05_thinking.md. À espera da Q-25 |`

#### Testes NexSeed
- Secção **2. Para testar**, subsecção nova **Noite 5 (11 dez)**: caixas V-190, V-191 e V-192 (textos iguais aos da tabela).
- Caixa **V-168**: nota por baixo, `Desatualizado desde a noite 4: os percursos novos já têm 5 leituras cada (lote 2). Vale o V-185.`
- Roteiro do sábado: `docs/ROTEIRO_SABADO_2026-12-12.md` (não precisa de ir para o Doc).

#### Missões do Gil
- Caixa **T-28** (em "Urgente"): marcar como **feita**, com a nota `Resolvido pelo Claude a 11 dez (noite 5) sem precisar dos registos: o passo que falhou foi o "supabase start"; agora há novas tentativas, espera pela API e registos como artefacto quando falha. 5 em 5 execuções seguidas.`
- Caixa **B-05 · Primeiro backup**: acrescentar `Precisas de: pg_dump 17 (brew install postgresql@17), gpg (brew install gnupg) e o .env.backup na raiz do repositório com SUPABASE_DB_URL (com a password da base de dados), BACKUP_PASSPHRASE e a pasta de destino. ./scripts/backup-semanal.sh --verificar diz o que falta. Bloqueia o lançamento de janeiro (docs/LANCAMENTO_JANEIRO.md).`

#### Registo (já feito no Doc pelo Claude a 11 dez, só para constar)
- No Doc do Backlog, o **T-07** passou para ✅ FEITO (E8), com "Publicado a 13 nov".
- O **V-88** que só existia no Doc (teste à Política de Privacidade com a tradição da família) foi apagado: o parágrafo não foi publicado e o número já estava arquivado.

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`. Aprovado por `Elton (11 dez 2026, no chat: "noite 5")`, Data de aprovação `2026-12-11` (exceto os dois primeiros: Aprovado por `Elton (11 dez 2026, no chat: "Move o resto para Aplicado com esta nota")`).
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-11 | `2acd1a0e56` | SYNC: noites 1 a 4 e T-27/B-13 passam a "Aplicado" | SYNC | docs |
| 2026-12-11 | `bbf6289b23` | Merge: SYNC aplicado | SYNC | merge |
| 2026-12-11 | `f0c2fa5243` | CI: preparação do e2e-equipa robusta; "Ver o dia" com relógio fixo | T-28, T-29 | fix |
| 2026-12-11 | `7c275bf558` | Teste da navegação fecha a visita guiada das Missões | T-28 | test |
| 2026-12-11 | `53d497e089` | "Ver o dia": domingo no passado | T-29 | test |
| 2026-12-11 | `7bd0e55b22` | Visitas guiadas dadas como vistas nos testes locais; pesquisa do Fórum repete | T-28 | test |
| 2026-12-11 | `2830eca4fd` | CI: tira a matriz de 5 execuções | T-28 | ci |
| 2026-12-11 | `52d3a13b8e` | Merge: T-28 e T-29 | T-28, T-29 | merge |
| 2026-12-11 | `f007d319ea` | Financinhas: propor sinais a partir do Diário | I-23 (docs/specs/I-23.md) | feat |
| 2026-12-11 | `2ad12dee96` | Atualizar o ramo do I-23 com o main | I-23 | merge |
| 2026-12-11 | `fa41b5f323` | Merge: I-23 | I-23 | merge |
| 2026-12-11 | `e5ed8f5831` | IA: recurso do Gemini com lista de modelos; e2e primeiro plano | T-30 (docs/specs/T-30.md) | fix |
| 2026-12-11 | `95361ebfab` | Atualizar o ramo do T-30 com o main | T-30 | merge |
| 2026-12-11 | `3e28f4a982` | Merge: T-30 (função generate-weekly-plan publicada) | T-30 | merge |
| 2026-12-11 | `7bf8833414` | Função temporária de medição do thinking | P-05 | chore |
| 2026-12-11 | `cc2e3d1251` | Merge: função de medição (publicada e apagada no mesmo dia) | P-05 | merge |
| 2026-12-11 | `1846d8cbf7` | Medição do thinking na cobertura; função removida | P-05 (docs/specs/P-05_thinking.md) | docs |
| 2026-12-11 | `5ccbe6bece` | Atualizar o ramo do P-05 com o main | P-05 | merge |
| 2026-12-11 | `7b4fa26836` | Merge: P-05 | P-05 | merge |
| 2026-12-11 | `15e9472316` | Plano: "guardado" só depois das atividades; versões vazias não escondem o plano | T-31 (docs/specs/T-31.md) | fix |
| 2026-12-11 | `c4be8cfc67` | Merge: T-31 | T-31 | merge |
| 2026-12-11 | `f772a15c29` | Portefólio: marcos de qualquer idade e no PDF | R-05 (docs/specs/R-05.md) | feat |
| 2026-12-11 | `7fc9bc71a9` | Atualizar o ramo do R-05 com o main | R-05 | merge |
| 2026-12-11 | `91eee7a125` | Spec do R-05 | R-05 | docs |
| 2026-12-11 | `6105de8d8f` | Merge: R-05 | R-05 | merge |

| 2026-12-11 | `51989db8c2` | Relatório da noite 5; backlog, estado, SYNC, roteiro do sábado, lançamento de janeiro | noite 5 | docs |
| 2026-12-11 | `c030e9b624` | Merge: docs da noite 5 | noite 5 | merge |
| 2026-12-11 | `6dd2ed256f` | Pesquisa do Fórum (teste) independente do teste anterior | T-28 | test |
| 2026-12-11 | `ec56632d51` | Espera pela resposta antes de recarregar | T-28 | test |
| 2026-12-11 | `337e6101f9` | Tira a matriz de 5 execuções (5 em 5) | T-28 | ci |
| 2026-12-11 | `e3836cd4e2` | Merge: T-28 pesquisa do Fórum | T-28 | merge |


- **11 dez, aplicado pelo Claude com os conectores Google:** tudo o que estava em "Por aplicar" das noites 1 a 4 e do T-27/B-13. Backlog (com a parte E10 criada em ✅ FEITO), Testes NexSeed (V-159 a V-189), Missões do Gil (B-13 e T-28 em "Urgente"; sementeira feita) e Sheet (74 linhas, de `afededb` a `726b29f`). Ficaram em "Por aplicar" só as entradas do doc 04 e da Política de Privacidade (para o Elton, com o jurista).


### Noite 4 (11 dez) · T-26, Planeador, Para ti lote 2, importação da Financinhas, T-23, sementeira do Fórum

#### NexSeed | Backlog
- Topo: "Última atualização: 11 de dezembro de 2026".
- **T-26** (secção E8), linha inteira: substituir pela linha nova e **mover para ✅ FEITO** (E8):
  - `| T-26 | No plano gerado, algumas atividades ficam na disciplina ao lado (ex.: em Matemática, uma atividade de escrever; em Estudo do Meio, uma de tabuada): a disciplina do horário não bate com o conteúdo | Claude, 8 dez (ao testar o P-47 com a conta de demonstração, nos planos de 7 dez e 4 jan). Parece um desvio de uma posição ao juntar a resposta da IA aos blocos do horário | A/A | S | Feito a 11 dez (noite 4). Causa: a resposta da IA era junta aos blocos pela posição; no plano de 7 dez a IA devolveu um objeto a mais no início e tudo ficou deslocado uma posição. Agora cada bloco tem um id e a chave da disciplina, a junção é pelo id, o que falta ou vem trocado pede-se outra vez (só esses) e fica registado só com contagens (evento `plan_join_repaired`). Planos guardados não foram alterados; nos das famílias não há sinal do desvio: não é preciso regenerar. `generate-weekly-plan` sem mudanças. Spec: docs/specs/T-26.md. V-182 |`
- **I-39, I-41, I-42, I-43, I-44** (secção E11), coluna Estado de cada uma: `Feito a 11 dez (noite 4), sem migração. Spec: docs/specs/I-42_importacao_historico.md. V-186, V-187` e **mover as cinco para ✅ FEITO** (E11).
- **T-23** (Qualidade técnica), linha inteira: substituir e **mover para ✅ FEITO**:
  - `| T-23 | Teste automático "o painel funciona por teclado" (Rumo do ano) falha de vez em quando: ao carregar em Escape, o painel do conteúdo fica aberto | Claude, 5 dez (I-45 revisão) | B/M | S | Feito a 11 dez (noite 4): causa no Radix (decide no render se a janela é a de cima e só atualiza o Escape depois de dois efeitos; um Escape logo a seguir a abrir era ignorado, 10 em 20 no teste, também em nexseed.pt; a versão 1.2 tem a mesma lógica). Escape de reserva nos nossos Dialog e Sheet (`src/lib/escapeFallback.ts`), só quando ninguém o tratou e na janela de cima. 20 em 20 seguidas. V-188 |`
- Qualidade técnica, duas linhas novas a seguir à T-23:
  - `| T-28 | O job de testes `e2e-equipa` do CI falha de vez em quando (merges f763025 e 23080ba6d8) | Claude, 10 e 11 dez | B/M | S | Por investigar. A 10 dez foi a pesquisa "setembro" do Fórum (anotação do Playwright); a 11 dez não houve anotação de teste, por isso falhou num passo de preparação (Supabase local ou dados); os 3 merges seguintes passaram. Ler os registos do CI precisa de login no GitHub (Gil, ou `gh` com sessão no Mac) |`
  - `| T-29 | O teste "Ver o dia" (`e2e/semana-e-dia.spec.ts`) depende do conteúdo do plano de demonstração do próprio dia (procura uma frase sobre o g e o j) | Claude, 11 dez (noite 4): à sexta 11 dez falhou porque o plano de 7 dez da conta de demonstração está deslocado (T-26) | B/B | S | Por fazer: o teste deve preparar o seu próprio plano, ou procurar só a estrutura (Objetivo, Para explicar, Materiais) |`
- **I-47**, linha inteira (fica onde está; acrescenta a noite 4 ao Estado):
  - `| I-47 | Fórum da comunidade: uma lista única com cinco espaços como filtros (Apresentações, Organizar o estudo, Lei e escola, Dia a dia, Perto de nós); perguntas com "Isto ajudou-me"; nome na comunidade; regras e moderação; "Direitos e deveres" passa a guia dentro de Lei e escola | Elton, 5 dez (problemas 1, 2, 3 e 6; D-001, D-002). Spec em docs/specs/I-47_forum.md (era I-46 na especificação, renumerado a 5 dez porque o I-46 é o "Para ti"). Aprovado: Elton, 5 dez 2026, 12:19, no chat ("Vamos implementar agora e esconder logo que esteja completo, para lançar em janeiro"; D-036). BD (049) | M/A | L | Publicado no main a 5 dez (merge 8759a7a; produção atualizada), escondido. Migração 049 aplicada a 5 dez (Fórum fechado: `aberto = false`); só a equipa vê até o Elton o abrir em janeiro em Fórum › Moderação. Até lá, as famílias veem "Fórum: em breve"; a equipa já vê o Fórum. A 5 dez: `export-family-data` publicada (exporta só o Fórum de quem pede; testada) e teste em nexseed.pt com a conta de demonstração (sem "Comunidade" nem "Fórum" no menu; /forum e /direitos com "Fórum: em breve"; o resto da app sem erros). Falta: teste no browser com uma conta da equipa (V-136 a V-141), escolher o nome no Fórum e correr a sementeira (`supabase/seeds/049_forum_sementeira.sql`). Antes de abrir: Política de Privacidade e Termos com o Fórum. Fases B e C depois Fase B feita a 9 dez (ainda fechado): pesquisa sem acentos, "Já se falou disto?", aviso do nome da criança, novidades no Início e no email de domingo, filtro de região e concelho em Perto de nós; migração 054 aplicada. Spec: docs/specs/I-47_forum_faseB.md. V-169 a V-171. Sementeira pronta a correr (comando no relatório da noite 2). Sementeira (supabase/seeds/049_forum_sementeira.sql) corrida na produção a 11 dez, com o OK do Elton (adenda da noite 4): ensaio em transação desfeita e depois a sério; 9 conversas em nome do perfil da equipa "Andrea" (o primeiro membro da equipa com regras aceites), "Quem somos" fixada, Fórum continua fechado (`aberto = false`). V-189 |`
- **I-54**, linha inteira (fica onde está; acrescenta a noite 4 ao Estado):
  - `| I-54 | "Para ti" pronto a crescer: conteúdo em ficheiros por percurso, estado rascunho/revisto (as famílias só veem o revisto), modelo de leitura testado, etiquetas fechadas e Caixa de ferramentas, calendário das palavras por semana, 5 percursos novos em rascunho e guia de escrita | Elton, missão da noite 2 (9 dez) | M/M | S | Feito a 9 dez. Sem migração; os vistos "Li esta" continuam válidos. Próximo: escrever o lote 2 (guia em docs/conteudos/para-ti-guia.md) e passar a "revisto" depois da revisão do Elton. Spec: docs/specs/I-54_para_ti_arquitetura.md. V-167, V-168. Lote 2 escrito a 11 dez (noite 4), **em rascunho**: 5 leituras para cada um dos 5 percursos novos e as palavras s9 a s24 (14 dez a 29 mar), sem linhas de apoio nem conselhos de saúde; para rever em docs/conteudos/para-ti-lote2-para-rever.md. A leitura "Pedir ajuda é parte do plano" (versão com dois pontos, 3 frases) foi confirmada pelo Elton a 11 dez. V-185 |`
- **I-55**, linha inteira (fica onde está; acrescenta a noite 4 ao Estado):
  - `| I-55 | Navegação essencial (UX-01): cinco entradas (Hoje, Semana, Ano, Registo, Comunidade) e Para ti; barra inferior no telemóvel; menu do perfil (Crianças, Metodologias, Extracurriculares, Definições, Ajuda, Equipa); Registo, Ideias para a semana e Comunidade com separadores | Elton, missão da noite 3 (10 dez) | A/A | L | Feito a 10 dez, **só a equipa vê** (flag `nav_v2`, `NAV_V2_FAMILIAS = false`). Investigação com uso real, toques por tarefa, avaliação heurística e capturas antes/depois na spec. Nada apagado; endereços antigos e atalhos curtos funcionam. Abrir a todos: o Elton diz "abre a nav_v2". Spec: docs/specs/I-55_navegacao_essencial.md. V-172 a V-175. Polimento do Planeador feito a 11 dez (noite 4), para todos: um só botão principal (Guardar plano / Enviar por email), PDFs ao lado e "Mais"; estados vazios explicados (sem crianças, semana de balanço, pré-escolar); erros visíveis em qualquer passo e aviso calmo quando a IA falha. Spec: docs/specs/I-55_planeador_polimento.md. V-183, V-184 |`
- Tabela "Para testar", oito linhas novas a seguir à V-181:
  - `| V-182 | Planeador (conta do Elton), semana de 14 dez | Gerar o plano da semana com as duas crianças | Cada atividade na disciplina certa: em Matemática, contas e medidas; em Português, letras e textos; os episódios da história só nos blocos de Leitura; no pré-escolar, as áreas das Orientações Curriculares (T-26) |  |`
  - `| V-183 | Planeador, num plano já guardado, no telemóvel | Ver os botões por cima do plano | Um só botão em destaque ("Enviar por email"), "Descarregar PDFs" ao lado e "Mais" com "Folha para imprimir"; por cima, discreto, "Ajustar e gerar de novo" (I-55) |  |`
  - `| V-184 | Planeador, num plano guardado | Trocar uma atividade (o botão de regenerar dessa atividade) | O botão em destaque passa a "Guardar alterações" e o subtítulo diz "Plano por guardar"; depois de guardar, volta a "Enviar por email" (I-55) |  |`
  - `| V-185 | Para ti (conta do Elton, equipa) | Abrir os percursos "Rotina sem rigidez", "O olhar dos outros", "Quando a criança não quer", "Irmãos de idades diferentes" e "Tempo para o casal e para ti"; ou ler docs/conteudos/para-ti-lote2-para-rever.md | 5 leituras em cada, com a etiqueta "Rascunho"; diz no chat o que passa a revisto ou o que muda (I-54) |  |`
  - `| V-186 | Financinhas › Importar histórico (conta do Elton) | Escolher o ficheiro do histórico das tuas aulas (o do script) | Lê as aulas das duas crianças; os níveis aparecem como propostas, nenhum aceite ("Aceitar todos" ou um a um); os sinais "o que observar" aparecem para confirmar; nada é gravado antes de "Importar" (I-42, I-39, I-41) |  |`
  - `| V-187 | Financinhas › Importar histórico | Importar outra vez o mesmo ficheiro com a data de uma aula mudada; depois colar um texto qualquer | A aula com outra data aparece em "Já existe uma aula com o mesmo título noutra data", com "Deixar como está", "Substituir" ou "Guardar as duas"; com o texto qualquer, a mensagem explica e há "Descarregar exemplo" (I-43, I-44) |  |`
  - `| V-188 | Rumo do ano › Áreas, só com o teclado | Tab até um conteúdo, Enter para abrir o painel e logo a seguir Escape | O painel fecha sempre à primeira (T-23) |  |`
  - `| V-189 | Fórum (conta do Elton, equipa) | Abrir o Fórum | 9 conversas de arranque, "Quem somos: apresentem-se aqui" fixada no topo; numa conta de família, o Fórum continua "em breve" (I-47) |  |`

#### Testes NexSeed
- Secção **2. Para testar**, subsecção nova **Noite 4 (11 dez)**: caixas V-182 a V-189 (textos iguais aos da tabela). As mais importantes no sábado: V-182 (plano com as disciplinas certas) e V-186 (importar o histórico).

#### Missões do Gil
- Caixa "Ligar o Fórum (I-47)", ponto 4 (sementeira): marcar como **feito**, com a nota `Corrida pelo Claude a 11 dez com o OK do Elton (ensaio em begin/rollback, depois commit): 9 conversas em nome do perfil da equipa "Andrea", "Quem somos" fixada, Fórum continua fechado (aberto = false).`
- Caixa nova: `T-28 · O job e2e-equipa do CI falhou no merge 23080ba6d8 (11 dez) sem anotação de teste, e passou nos três seguintes. Quando puderes, abre o registo desse job no GitHub (Actions › Testes › e2e-equipa) e diz-me em que passo falhou (Supabase local, setup ou testes).`

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d` (salvo indicação). Nos merges desta noite, Aprovado por `Elton (11 dez 2026, no chat: noite 4, T-26, Planeador, Para ti lote 2, importação da Financinhas e o que puder avançar)`, Data de aprovação `2026-12-11`.

Da entrada anterior (noite 3, docs) e da T-27 (outra sessão, `session_014yPfzqc2iC6zCjVB9ySSoy`, Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, `2026-12-09`):
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-09 | `73085d7761` | Relatório da noite 3; I-55, I-58 e matriz final no backlog (V-172 a V-179, Q-23), SYNC, estado, esquema | I-55, I-04, I-58 | docs |
| 2026-12-09 | `6e76053e25` | Merge: relatório da noite 3 | I-55, I-04, I-58 | merge |
| 2026-12-09 | `8d932211e9` | Erros de entrar e criar conta em português (outra sessão) | T-27 | fix |
| 2026-12-09 | `52d42d6112` | Texto do limite de pedidos escolhido pelo Elton (outra sessão) | T-27 | fix |
| 2026-12-09 | `4d0568c662` | Merge: T-27 (outra sessão) | T-27 | merge |

Noite 4:
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-11 | `6576b1aa1f` | Juntar a resposta da IA ao horário pelo id do bloco | T-26 (docs/specs/T-26.md) | fix |
| 2026-12-11 | `23080ba6d8` | Merge: T-26 | T-26 | merge |
| 2026-12-11 | `a397013735` | Planeador: um botão principal, estados vazios e mensagens calmas | I-55 (docs/specs/I-55_planeador_polimento.md) | feat |
| 2026-12-11 | `011e168e18` | Merge: polimento do Planeador | I-55 | merge |
| 2026-12-11 | `5c2447e336` | Para ti: lote 2 em rascunho (25 leituras, 16 palavras) | I-54 (docs/conteudos/para-ti-lote2-para-rever.md) | feat |
| 2026-12-11 | `7609f5b1f8` | Merge: Para ti lote 2 | I-54 | merge |
| 2026-12-11 | `ab94ea9586` | Financinhas: importação do histórico com propostas, sinais e conflitos | I-42, I-39, I-41, I-43, I-44 (docs/specs/I-42_importacao_historico.md) | feat |
| 2026-12-11 | `a91b61385d` | Merge: importação do histórico | I-42, I-39, I-41, I-43, I-44 | merge |
| 2026-12-11 | `45632f466c` | Escape de reserva nas janelas; testes dos manuais com criança do 1.º ciclo | T-23 | fix |
| 2026-12-11 | `25cfec49e4` | Merge: T-23 | T-23 | merge |

O commit deste registo (docs da noite 4: backlog, estado, SYNC, relatório) e o seu merge entram no SYNC seguinte.

### Noite 1 (8 dez) · I-04 Stripe pronto a ligar

#### NexSeed | Backlog (I-04)
- **I-04** (secção E10), linha inteira: substituir pela linha nova e **mover para ✅ FEITO** (E10):
  - `| I-04 | Subscrição com Stripe: dois planos (Comunidade grátis, Família pago pelo número de crianças), programa de arranque com cupão, tudo pronto a ligar e desligado | Docs (FASE 4.1). Para o lançamento de janeiro; missão da noite 1 (8 dez) | A/M | L | Feito a 8 dez, desligado (app_config.billing_enabled = false: ninguém paga, todos têm tudo). Migração 050 aplicada; funções billing-checkout, billing-portal, billing-prices e stripe-webhook (exceção ao verify_jwt, com assinatura) publicadas; matriz provisória em src/lib/billing/plans.ts (a final na noite 3); cartão em Definições e /planos só para a equipa; scripts/stripe/setup.mjs. Falta: a chave de teste do Stripe na Keychain (nexseed-stripe-test-key) para experimentar o Checkout; Q-22 (faturas); lista do dia em docs/STRIPE_LIGAR.md. Spec: docs/specs/I-04_stripe.md. V-159, V-160 |`
- Tabela "Perguntas à espera de resposta", linha nova a seguir à Q-20:
  - `| Q-22 | Que programa certificado emite as faturas (Portal das Finanças, InvoiceXpress, Moloni…) e em nome de quem? | I-04: em Portugal, os recibos do Stripe podem não valer como fatura certificada (hipótese a validar com o contabilista). Sem resposta, não se ligam os pagamentos (docs/STRIPE_LIGAR.md, passo 2) |  |`
- Tabela "Para testar", duas linhas novas a seguir à V-158:
  - `| V-159 | Definições (conta do Elton, da equipa; recarregar a app se não aparecer) | Ver o cartão "Plano e pagamento" | Diz "Só a equipa vê este cartão. Os pagamentos ainda não estão ligados: nada é cobrado." e "Hoje todas as famílias têm tudo, sem custos."; numa conta de família normal o cartão não aparece (I-04) |  |`
  - `| V-160 | nexseed.pt/planos (conta do Elton) | Abrir a página; trocar entre Mensal e Anual | Dois planos, Comunidade (grátis) e Família, cada um com o que inclui; no Família, o escalão pelas crianças ("2 crianças") e "Preço por definir" até haver a chave de teste do Stripe; no fim, "Cancelas quando quiseres. Os teus registos ficam sempre contigo." Numa conta de família normal, /planos volta ao Início (I-04) |  |`

#### Testes NexSeed (I-04)
- Secção **2. Para testar**, subsecção nova **Pagamentos (só a equipa, nada é cobrado)**: caixas V-159 e V-160 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (I-04)
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`. Spec `I-04 (docs/specs/I-04_stripe.md)`; no merge, Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `a90385c` | I-04 Stripe pronto a ligar, sem cobrar nada (migração 050, 4 funções, matriz, ecrãs só da equipa) | feat |
| 2026-12-08 | `637ee94` | I-04 spec, lista para ligar o Stripe e exceção ao verify_jwt | docs |
| 2026-12-08 | `f8a6d29` | Testes ponta a ponta também no motor do Safari (E2E_BROWSER=webkit) | chore |
| 2026-12-08 | `2372296` | Merge: I-04, Stripe pronto a ligar, sem cobrar nada | merge |

O commit deste registo (docs) e o seu merge entram na entrada seguinte, com os hashes.

### Noite 1 (8 dez) · I-51 Programa de arranque

#### NexSeed | Backlog (I-51)
- Secção **✅ FEITO**, parte E10, linha nova a seguir à I-04 (item novo já feito):
  - `| I-51 | Programa de arranque (ARR-01): até 20 famílias com metade do preço durante 3 meses em troca de um formulário de 3 minutos no fim de cada mês; quem não responde passa ao preço normal e continua com tudo | Elton, missão da noite 1 (8 dez). Liga-se ao I-04 (cupão ARRANQUE50) | A/A | M | Feito a 8 dez. Migração 051 aplicada (program_enrollments, program_feedback); cartão "Como correu este mês?" no Início nos últimos 5 dias de cada mês do programa (depois do Hoje); mensagem do prazo uma vez; página da equipa /equipa/programa (código da família, resumo por ronda, CSV, aviso "Retirar cupão no Stripe"). A inscrição nasce com o cupão no Stripe (I-04) ou à mão, pela equipa. Spec: docs/specs/I-51_programa_arranque.md. V-161, V-162 |`
- Tabela "Para testar", duas linhas novas a seguir à V-160:
  - `| V-161 | Menu › Programa de arranque (conta do Elton, da equipa) | Abrir a página | "Resumo por ronda" com as três rondas, a lista "Famílias no programa" (vazia até haver inscrições), "Exportar CSV" e "Inscrever uma família à mão"; as famílias aparecem só pelo código P-XXXXXX. Numa conta de família normal, a entrada não aparece no menu e o endereço volta ao Início (I-51) |  |`
  - `| V-162 | Início (conta do Elton; antes, pede no chat "inscreve a minha família no programa, para teste") | Abrir o Início; tocar em "Responder agora" e responder às 5 perguntas | O cartão "Como correu este mês?" aparece por baixo do Hoje; a pergunta 2 deixa escolher só 2; a 4 pede pelo menos 10 caracteres e tem a nota "Não escrevas nomes nem dados das crianças…"; no fim aparece "Obrigado. Lemos tudo. O preço do programa mantém-se no próximo mês." e o cartão desaparece. Depois, a inscrição de teste é apagada (I-51) |  |`

#### Testes NexSeed (I-51)
- Secção **2. Para testar**, subsecção **Pagamentos (só a equipa, nada é cobrado)**: caixas V-161 e V-162 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (I-51 e registo do I-04)
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`. Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-08 | `b264f90` | I-04 no backlog (V-159, V-160, Q-22), SYNC, estado e esquema da produção | I-04 | docs |
| 2026-12-08 | `57cf23b` | Merge: I-04 no backlog, SYNC, estado e esquema da produção | I-04 | merge |
| 2026-12-08 | `4657ea5` | I-51 programa de arranque e feedback mensal (migração 051, cartão, página da equipa) | I-51 (docs/specs/I-51_programa_arranque.md) | feat |
| 2026-12-08 | `49c23ad` | I-51 spec, migração 051 no CLAUDE.md e e2e do programa | I-51 | docs |
| 2026-12-08 | `38a703d` | Merge: I-51, programa de arranque e feedback mensal (ARR-01) | I-51 | merge |

O commit deste registo (docs) e o seu merge entram na entrada seguinte, com os hashes.

### Noite 1 (8 dez) · I-52 Agenda na Google Calendar

#### NexSeed | Backlog (I-52)
- Secção **✅ FEITO**, parte E10, linha nova a seguir à I-51 (item novo já feito):
  - `| I-52 | Agenda da família na Google Calendar (fase 1, um sentido): endereço privado que a Google Calendar, a Apple e o Outlook subscrevem, com eventos, pausas, extracurriculares, eventos da comunidade juntados e, se quiserem, dias de estudo; sem nomes das crianças por omissão | Elton, missão da noite 1 (8 dez) | M/M | M | Feito a 8 dez, só a equipa vê (app_config.calendar_sync_open = false) até o Elton testar. Migração 052 aplicada; função calendar-feed publicada (exceção ao verify_jwt, com token em hash); cartão "Ver na Google Calendar" na Agenda e em Definições. Abrir: update public.app_config set calendar_sync_open = true where id; (entra na matriz como agenda_sync_google). Fase 2 (dois sentidos, login Google) só especificada: docs/specs/I-52_fase2.md. Spec: docs/specs/I-52_agenda_google.md. V-163, V-164 |`
- Tabela "Para testar", duas linhas novas a seguir à V-162:
  - `| V-163 | Agenda › Minha família (conta do Elton, da equipa; no computador) | Descer até "Ver na Google Calendar"; tocar em "Criar endereço" e depois em "Abrir na Google Calendar"; aceitar | A Google Calendar abre com "Adicionar calendário" e o endereço; depois de adicionado, aparece "NexSeed · Agenda da família" com os eventos da agenda (a Google pode demorar algumas horas a mostrar alterações). As crianças aparecem só pela inicial (ex.: "C. · Natação") (I-52) |  |`
  - `| V-164 | Agenda › Ver na Google Calendar (conta do Elton) | Tocar em "Desligar"; no dia seguinte, ver a Google Calendar | O cartão volta a "Criar endereço"; a Google deixa de receber novidades (o calendário fica parado ou mostra erro). Ligar "Mostrar os nomes das crianças" pede confirmação e explica que os nomes ficam também na conta Google (I-52) |  |`
- Tabela "Perguntas à espera de resposta", **Q-04** (quem faz a revisão jurídica), coluna "Para quê": acrescentar no fim ` Juntar à lista do jurista (I-52): "A agenda na Google Calendar é um tratamento novo iniciado pelo adulto: os títulos, datas e horas da agenda da família passam para a Google (ou Apple, Microsoft) por escolha dele, para a conta dele; por omissão sem nomes das crianças (só iniciais) e sem notas. Chega a nota no doc 04 e a linha na Política de Privacidade, ou é preciso consentimento explícito à parte? E se o adulto ligar os nomes das crianças?"`

#### Testes NexSeed (I-52)
- Secção **2. Para testar**, subsecção nova **Agenda na Google Calendar (só a equipa)**: caixas V-163 e V-164 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (I-52 e registo do I-51)
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`. Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-08 | `e0a99d7` | I-51 no backlog (V-161, V-162), SYNC, estado e esquema da produção | I-51 | docs |
| 2026-12-08 | `234aada` | Merge: I-51 no backlog, SYNC, estado e esquema da produção | I-51 | merge |
| 2026-12-08 | `d2417b4` | I-52 agenda da família na Google Calendar (migração 052, calendar-feed, gerador iCalendar, cartão) | I-52 (docs/specs/I-52_agenda_google.md) | feat |
| 2026-12-08 | `81167a5` | I-52 spec (fases 1 e 2), exceção calendar-feed e migração 052 no CLAUDE.md | I-52 | docs |
| 2026-12-08 | `fbb60d1` | Merge: I-52, agenda da família na Google Calendar (fase 1) | I-52 | merge |

O commit deste registo (com a correção do teste do cookie) e o seu merge entram na entrada seguinte, com os hashes.

### Noite 1 (8 dez) · Relatório e últimas linhas do registo

Relatório completo: `docs/RELATORIO_NOITE1_2026-12-09.md` (resumo para o Elton, bloqueios e testes V-159 a V-164 prontos a colar).

#### Sheet de proveniência
Mesmas colunas e aprovação que as entradas acima.
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-08 | `8b95085` | I-52 no backlog (V-163, V-164), SYNC (jurista, doc 04, Política), estado e esquema; teste do cookie | I-52 | docs |
| 2026-12-08 | `85b4c2f` | Merge: I-52 no backlog, SYNC, estado e esquema da produção | I-52 | merge |

O commit do relatório e o seu merge entram no SYNC seguinte.

### Noite 2 (9 dez) · pendentes da noite 1 e I-53 Feedback da Financinhas

#### NexSeed | Backlog
- Cabeçalho: "Última atualização" passa a `9 de dezembro de 2026`.
- Secção **✅ FEITO**, parte E11, linha nova a seguir à I-50 (item novo já feito):
  - `| I-53 | Feedback da Financinhas: quatro inquéritos curtos ao adulto (depois da aula, aula por dar, pulso à 4.ª sessão, fim do Trilho ou 8 semanas) e métricas de uso agregadas, para saber se funciona e para que idades | Elton, missão da noite 2 (9 dez) | A/M | M | Feito a 9 dez. Migração 053 aplicada (`fin_feedback_*`, própria da Financinhas); no máximo um inquérito por semana por adulto, contando com os da NexSeed e o do programa; página da equipa `/equipa/financinhas` com uso por escalão, respostas e CSV. Plano de pesquisa e "como ler os resultados" na spec. Spec: docs/specs/I-53.md. V-165, V-166 |`
- Tabela "Para testar", duas linhas novas a seguir à V-164:
  - `| V-165 | Financinhas (conta do Elton; com uma aula gerada e por dar há mais de 7 dias, e sem outro inquérito da app nos últimos 7 dias) | Abrir a Financinhas | Aparece "A aula desta semana ficou por dar? O que aconteceu?" com as 6 opções e "Agora não"; respondendo ou dispensando, não volta a perguntar por essa aula. Por baixo da caixa de texto: "Não escrevas nomes nem dados das crianças." (I-53) |  |`
  - `| V-166 | Menu › Equipa › Feedback da Financinhas (conta do Elton) | Abrir a página; escolher um inquérito e um escalão | "Uso, por escalão" (aulas geradas, dadas, dias até dar, "Vi isto" por aula, apagadas por dar), respostas por inquérito com contagens (percentagens só a partir de 5 respostas) e "Exportar CSV" sem nomes nem emails. Numa conta de família normal, não aparece (I-53) |  |`

#### Testes NexSeed
- Secção **2. Para testar**, subsecção **Financinhas**: caixas V-165 e V-166 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`. Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-09`.
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-09 | `698e899` | Relatório da noite 1 (I-04, I-51, I-52) e últimas linhas do registo | I-04, I-51, I-52 | docs |
| 2026-12-09 | `e207dbf` | Merge: relatório da noite 1 | I-04, I-51, I-52 | merge |
| 2026-12-09 | `ada7584` | Pendentes da noite 1: só Financinhas, apagar conta com Stripe simulado, WebKit no CI | I-04, I-51, I-52 | chore |
| 2026-12-09 | `ac3bc7b` | Merge: pendentes da noite 1 | I-04, I-51, I-52 | merge |
| 2026-12-09 | `99ea71d` | Teste dos espaços com o interruptor do topo; erros do e2e como anotações no CI | I-45, I-48 | chore |
| 2026-12-09 | `8abe70f` | I-53 feedback da Financinhas (migração 053, inquéritos, página da equipa) | I-53 (docs/specs/I-53.md) | feat |
| 2026-12-09 | `4410111` | I-53 spec com o plano de pesquisa | I-53 | docs |
| 2026-12-09 | `70142e2` | Merge: I-53, feedback da Financinhas | I-53 | merge |

O commit deste registo e o seu merge entram na entrada seguinte, com os hashes.

### Noite 2 (9 dez) · I-54 Para ti e I-47 fase B

#### NexSeed | Backlog
- Secção **✅ FEITO**, parte E10, linha nova a seguir à I-46 (item novo já feito):
  - `| I-54 | "Para ti" pronto a crescer: conteúdo em ficheiros por percurso, estado rascunho/revisto (as famílias só veem o revisto), modelo de leitura testado, etiquetas fechadas e Caixa de ferramentas, calendário das palavras por semana, 5 percursos novos em rascunho e guia de escrita | Elton, missão da noite 2 (9 dez) | M/M | S | Feito a 9 dez. Sem migração; os vistos "Li esta" continuam válidos. Próximo: escrever o lote 2 (guia em docs/conteudos/para-ti-guia.md) e passar a "revisto" depois da revisão do Elton. Spec: docs/specs/I-54_para_ti_arquitetura.md. V-167, V-168 |`
- **I-47** (✅ FEITO ou E10, onde estiver), coluna Estado: acrescentar no fim ` Fase B feita a 9 dez (ainda fechado): pesquisa sem acentos, "Já se falou disto?", aviso do nome da criança, novidades no Início e no email de domingo, filtro de região e concelho em Perto de nós; migração 054 aplicada. Spec: docs/specs/I-47_forum_faseB.md. V-169 a V-171. Sementeira pronta a correr (comando no relatório da noite 2)`
- Tabela "Para testar", cinco linhas novas a seguir à V-166:
  - `| V-167 | Para ti › Caixa de ferramentas (qualquer conta; também no telemóvel) | Tocar em "Caixa de ferramentas" e escolher "comunicação" e depois "limites" | Aparecem as leituras desse tema, de todos os percursos, com o nome do percurso por baixo; as que já leram têm o visto. Os vistos de antes continuam marcados (I-54) |  |`
  - `| V-168 | Para ti (conta do Elton, da equipa) | Abrir o Para ti | Além de "Cuidar de ti" e "Os dois papéis", aparecem 5 percursos novos com a etiqueta "Rascunho" (Rotina sem rigidez, O olhar dos outros, Quando a criança não quer, Irmãos de idades diferentes, Tempo para o casal e para ti); ao abrir um, "As leituras deste percurso estão a ser escritas." Numa conta de família, não aparecem (I-54) |  |`
  - `| V-169 | Fórum (conta do Elton ou da Andrea, da equipa) | Escrever "ferias" (sem acento) na caixa "Procurar no Fórum" | Aparecem as conversas sobre férias, com a palavra marcada no excerto, também quando está só numa resposta (I-47 fase B) |  |`
  - `| V-170 | Fórum › Abrir conversa (conta do Elton) | Escrever um título parecido com uma conversa que já existe; no texto, escrever o primeiro nome de um dos filhos | Por baixo do título aparece "Já se falou disto?" com até 3 conversas (publicar continua possível); aparece "Escreveste o nome de uma criança. Queres trocar pela idade?" e "Trocar pela idade" troca o nome por "a criança de N anos" (I-47 fase B) |  |`
  - `| V-171 | Fórum › Perto de nós (conta do Elton) | Escolher uma região e depois um concelho | A lista fica só com as conversas dessa região ou desse concelho; "Limpar" volta a mostrar todas. Ao abrir conversa em Perto de nós, escolher o concelho preenche a região (I-47 fase B) |  |`

#### Testes NexSeed
- Secção **2. Para testar**, subsecção **Para ti**: caixas V-167 e V-168; subsecção **Fórum (só a equipa)**: caixas V-169, V-170 e V-171 (textos iguais aos da tabela "Para testar").

#### Sheet de proveniência
Mesmas colunas e aprovação que a entrada acima (Data de aprovação `2026-12-09`).
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-09 | `bdaa141` | WebKit no CI verde e ações do GitHub na versão 5 | pendente da noite 1 | chore |
| 2026-12-09 | `f46e331` | I-54 Para ti pronto a crescer | I-54 (docs/specs/I-54_para_ti_arquitetura.md) | feat |
| 2026-12-09 | `4015a5f` | I-54 spec e guia de escrita do Para ti | I-54 | docs |
| 2026-12-09 | `812cfe9` | Merge: I-54, Para ti pronto a crescer | I-54 | merge |
| 2026-12-09 | `1f35312` | Testes de BD em UTF-8 e com acesso às extensões | I-47 fase B | chore |
| 2026-12-09 | `54c6969` | I-47 fase B, Fórum: encontrar e proteger (migração 054) | I-47 fase B (docs/specs/I-47_forum_faseB.md) | feat |
| 2026-12-09 | `cc87f80` | I-47 fase B spec e migração 054 no CLAUDE.md | I-47 fase B | docs |
| 2026-12-09 | `499480a` | Merge: I-47 fase B, Fórum: encontrar e proteger | I-47 fase B | merge |

O commit deste registo, o relatório da noite 2 e os seus merges entram na entrada seguinte.

### Noite 3 (10 dez) · I-55, I-04 matriz final, I-58

Relatório: `docs/RELATORIO_NOITE3_2026-12-11.md`.

#### NexSeed | Backlog
- Cabeçalho: "Última atualização" passa a `10 de dezembro de 2026`.
- Tabela "Perguntas à espera de resposta", linha nova a seguir à Q-22:
  - `| Q-23 | Retenção das contas grátis (decisão do Elton, 8 dez): uma conta no Comunidade sem atividade há 9 meses recebe um aviso com o botão para exportar tudo e, 30 dias depois, apagam-se as fotos. Para o jurista: o prazo é adequado? Qual a base legal (minimização, art. 5.º RGPD)? Apagam-se só as fotos ou a conta inteira? Chega o aviso por email ou é preciso consentimento? | I-04: está construído só em ensaio (lista na página da equipa, sem enviar nem apagar). Sem resposta, não se liga |  |`
- **I-04**, coluna Estado: acrescentar no fim ` Noite 3 (10 dez): matriz final (decisão do Elton, 8 dez) em src/lib/billing/plans.ts e no servidor (migração 055); etiqueta "Família" e pontos de conversão desligados com a faturação; retenção das contas grátis em ensaio (/equipa/retencao, sem emails nem apagar; Q-23). V-176, V-177`
- Secção **✅ FEITO**, parte E10, duas linhas novas a seguir à I-54:
  - `| I-55 | Navegação essencial (UX-01): cinco entradas (Hoje, Semana, Ano, Registo, Comunidade) e Para ti; barra inferior no telemóvel; menu do perfil (Crianças, Metodologias, Extracurriculares, Definições, Ajuda, Equipa); Registo, Ideias para a semana e Comunidade com separadores | Elton, missão da noite 3 (10 dez) | A/A | L | Feito a 10 dez, **só a equipa vê** (flag `nav_v2`, `NAV_V2_FAMILIAS = false`). Investigação com uso real, toques por tarefa, avaliação heurística e capturas antes/depois na spec. Nada apagado; endereços antigos e atalhos curtos funcionam. Abrir a todos: o Elton diz "abre a nav_v2". Spec: docs/specs/I-55_navegacao_essencial.md. V-172 a V-175 |`
  - `| I-58 | Semana de experiência e caminho curto até ao 1.º plano: arranque com 3 ecrãs (crianças, semana, interesses) e o plano gerado logo; convites para afinar; 7 dias de Família completo com teto de 20 gerações (só com a faturação ligada); funil para a equipa | Elton, missão da noite 3 (10 dez) | A/A | L | Feito a 10 dez. Caminho curto atrás de `onboarding_v2` (equipa e contas de teste) até o Elton testar (semana de 14 dez); migração 056; teto verificado no servidor. Medição: mediana de cerca de 1 dia da conta ao 1.º plano; com o caminho curto, menos de 1 minuto no teste. Spec: docs/specs/I-58.md. V-178, V-179 |`
- Tabela "Para testar", linhas novas a seguir à V-171:
  - `| V-172 | Navegação nova, no telemóvel (conta do Elton, da equipa) | Abrir a app | Em baixo, uma barra com Hoje, Semana, Ano, Registo e Comunidade; em cima, o círculo com as iniciais abre Crianças, Metodologias, Extracurriculares, Definições, Ajuda, Para ti e a Equipa. Os botões "Conta-nos" e de ajuda ficam acima da barra (I-55) |  |`
  - `| V-173 | Navegação nova, Registo e Semana (conta do Elton) | Tocar em Registo e passar por Diário, Portefólio e Relatórios; tocar em Semana e em "Ideias para a semana" | Os três aparecem como separadores no mesmo sítio; Projetos, Ideias rápidas e Missões do Mundo estão em "Ideias para a semana" e a barra continua em Semana (I-55) |  |`
  - `| V-174 | Endereços antigos (conta do Elton) | Abrir um favorito ou link antigo (ex.: nexseed.pt/portfolio) e os novos nexseed.pt/semana, /registo, /comunidade | Abrem a página certa, sem erro (I-55) |  |`
  - `| V-175 | Definições › Navegação nova (só a equipa) | Desligar e voltar a ligar | Desligada, a app fica como as famílias a veem hoje; ligada, volta a nova (I-55) |  |`
  - `| V-176 | nexseed.pt/planos (conta do Elton) | Ver as listas | Comunidade: Fórum, Agenda (Perto de nós e Minha família), Para ti, Diário com até 30 fotos por mês, exportar, 1.ª sessão da Financinhas, pré-visualização do Rumo e a semana de experiência; Família: o resto. Não aparece nenhuma etiqueta "Família" nem lembrete (a faturação está desligada) (I-04) |  |`
  - `| V-177 | Menu › Equipa › Contas inativas (conta do Elton) | Abrir | Aviso "Modo de ensaio: nenhum email é enviado e nada é apagado"; a lista (pode estar vazia) só com códigos P-XXXXXX; o texto do aviso por email, com a ligação para exportar (I-04) |  |`
  - `| V-178 | Arranque curto (pede-me no chat uma conta de teste nova) | Entrar com a conta de teste e seguir o arranque | 3 ecrãs: crianças (nome e ano), a semana (dias e tempo), interesses (opcional); "Ver o primeiro plano" leva ao Planeador, que gera o plano sozinho; aparecem os convites para afinar (I-58) |  |`
  - `| V-179 | Menu › Equipa › Funil até ao 1.º plano (conta do Elton) | Abrir e mudar entre 30, 90 e 365 dias | Barras de conta criada até plano Família, a mediana da conta ao 1.º plano e quantas em 10 minutos ou menos; só números (I-58) |  |`

#### Testes NexSeed
- Secção **2. Para testar**, subsecção nova **Navegação nova e primeiro plano (conta do Elton, equipa)**: caixas V-172 a V-179 (textos iguais aos da tabela).

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`. Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-10`.
| Data | Commit | Descrição | Spec | Tipo |
|---|---|---|---|---|
| 2026-12-10 | `1bf96cb` | Merge: fotografia do esquema completa (CI do db:test verde) | I-47 fase B | merge |
| 2026-12-10 | `e5ec07e` | Merge: teste ponta a ponta do inquérito "depois da aula" | I-53 | merge |
| 2026-12-10 | `6a2899b` | Testes com o papel de equipa contra um Supabase local | I-47, I-51, I-53 | ci |
| 2026-12-10 | `e412d79` | Merge: testes de equipa no Supabase local | I-47, I-51, I-53 | merge |
| 2026-12-10 | `34df58b` | I-55 navegação essencial atrás da flag nav_v2 | I-55 (docs/specs/I-55_navegacao_essencial.md) | feat |
| 2026-12-10 | `b62c2b4` | I-55 investigação, proposta e capturas | I-55 | docs |
| 2026-12-10 | `2ff84f1` | I-55 visita espera pela navegação; barra lateral acessível | I-55 | fix |
| 2026-12-10 | `168c22f` | Merge: I-55 | I-55 | merge |
| 2026-12-10 | `a98489b` | I-04 matriz final, conversão e retenção em ensaio | I-04 (docs/specs/I-04_stripe.md) | feat |
| 2026-12-10 | `e12383b` | I-04 matriz final na spec | I-04 | docs |
| 2026-12-10 | `e58d84e` | Teste do FeatureGate sem variáveis VITE_ | I-04 | fix |
| 2026-12-10 | `19a2097` | Merge: I-04 matriz final | I-04 | merge |
| 2026-12-10 | `74a316c` | I-58 semana de experiência e caminho curto | I-58 (docs/specs/I-58.md) | feat |
| 2026-12-10 | `0cec4dc` | I-58 medição e spec | I-58 | docs |
| 2026-12-10 | `c98d568` | Pesquisa do Fórum no CI à espera da nova pesquisa | I-47 fase B | test |
| 2026-12-10 | `f763025` | Merge: I-58 | I-58 | merge |

O commit deste registo e o seu merge entram no SYNC seguinte.

### 9 dez (noite) · Erro "email rate limit exceeded" ao criar conta (B-13, T-27)

#### NexSeed | Backlog
- Secção **E1**, linha nova a seguir à B-12:
  - `| B-13 | Emails de conta (confirmação de registo) por um serviço próprio: SMTP do Resend no Supabase e limite de envios subido | Elton, 9 dez (captura de uma família: "email rate limit exceeded" ao criar conta). O Supabase usa o serviço de email de testes, que só envia cerca de 2 emails por hora para o projeto todo: com mais de uma família a registar-se na mesma hora, as seguintes ficam de fora. Tem de estar resolvido antes do lançamento de janeiro. O Resend já é subcontratante (B-07), por isso não entra um novo | A/A | S | Aguarda o Gil (o Claude não tem o token do Supabase nas sessões na nuvem e o Elton não tem acesso ao painel). Passos no Missões do Gil (9 dez). Depois: subir "Rate limits › emails por hora" para 30 e confirmar que o email de confirmação chega em português. ⚠️ O plano grátis do Resend tem cerca de 100 emails por dia para tudo (planos, lembretes, convites, confirmações): vigiar quando as inscrições crescerem. V-181 |`
- Secção **✅ FEITO**, parte E8, linha nova:
  - `| T-27 | Os erros de entrar e criar conta apareciam em inglês técnico (ex.: "email rate limit exceeded", "Invalid login credentials") | Elton, 9 dez (captura de uma família) | M/A | S | Feito a 9 dez: frases em português, calmas e com o que fazer a seguir (limite de pedidos, conta já existente, password errada, email por confirmar, password fraca, sem rede); caso desconhecido, frase genérica e o detalhe fica na consola. `src/lib/authErrors.ts`. Sem migração. V-180 |`
- Tabela "Para testar", linhas novas a seguir à V-179:
  - `| V-180 | Criar conta / Entrar (nexseed.pt, sem sessão) | Entrar com um email certo e uma password errada | Aparece "O email ou a password não estão certos. Confirma e tenta outra vez.", em português (T-27) |  |`
  - `| V-181 | Criar conta (depois de o Gil ligar o SMTP do Resend, B-13) | Criar uma conta de teste nova com um email teu (ex.: elton+teste1@…) e, logo a seguir, outra (elton+teste2@…) | Chegam os dois emails de confirmação, em português, de geral@nexseed.pt; nenhum erro de limite |  |`

#### Testes NexSeed
- Secção **2. Para testar**, caixas novas V-180 e V-181 (textos iguais aos da tabela).

#### Missões do Gil (9 dez, B-13: emails de conta pelo Resend)
- Caixa nova: `B-13 · Ligar o SMTP do Resend ao Supabase (uns 15 minutos). Uma família não conseguiu criar conta a 9 dez: o serviço de email de testes do Supabase só envia ~2 emails por hora. (1) No Resend: API Keys › Create, nome "supabase-auth", permissão "Sending access", domínio nexseed.pt. (2) No Supabase (projeto lqznbdfgyeikeepxgeoo): Authentication › Emails › SMTP Settings › Enable custom SMTP: host smtp.resend.com, porta 465, utilizador resend, password = a chave do passo 1, remetente geral@nexseed.pt, nome NexSeed. (3) Authentication › Rate Limits: emails por hora = 30. (4) Confirmar que o modelo "Confirm signup" está em português. (5) Dizer ao Elton para fazer o V-181. Alternativa: numa sessão no teu Mac, pedir ao Claude que o faça pela API de gestão (PATCH /v1/projects/{ref}/config/auth), com a chave do Resend.`

#### Sheet de proveniência
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `session_014yPfzqc2iC6zCjVB9ySSoy`. Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-09`. Os hashes entram no SYNC seguinte (commit `fix: T-27` e o seu merge, ramo `fix/T-27-erros-entrada`).


- **8 dez, 15h10, aplicado pelo Claude com os conectores Google:** P-49, 2.ª e 3.ª partes (Planeador, "Ver o dia" e PDF do pré-escolar). Estado do P-49 e linha V-158 no Doc do backlog; atualização por baixo da nota do pré-escolar e caixa V-158 no Testes NexSeed; no Sheet entraram `b11c677`, `9918999`, `ca57613`, `bd56feb`, `a08b2c8`, `5cbcf2f` e `224f035`.

#### NexSeed | Backlog (8 dez, P-49 2.ª parte)
- **P-49** (✅ FEITO › E3), coluna Estado: substituir `Rumo do ano › Áreas com texto próprio. Sem migração;` por `Rumo do ano › Áreas com texto próprio. 8 dez, 2.ª parte (a nota era sobre o Planeador, confirmado pelo Elton com imagem): "Ajustar os conteúdos desta semana" do pré-escolar passa às três áreas (em vez de Linguagem, Matemática, Expressão Artística e Explorar o Mundo) e as atividades do pré-escolar mostram a área das OCEPE no Planeador, no "Ver o dia" e nos PDF do plano (guia e folha da semana; só a etiqueta, os dados não mudam). Sem migração;` e, no fim, `V-157` por `V-157, V-158`.
- Tabela "Para testar", linha nova a seguir à V-157:
  - `| V-158 | Plano Semanal, criança do pré-escolar | Abrir "Ajustar os conteúdos desta semana"; gerar o plano e ver as atividades | Os campos são Formação Pessoal e Social, Expressão e Comunicação e Conhecimento do Mundo; no Planeador, no "Ver o dia" do Início e no guia em PDF, as atividades do pré-escolar dizem "Expressão e Comunicação" ou "Conhecimento do Mundo" em vez de "Português" ou "Matemática" (P-49) |  |`

#### Testes NexSeed (8 dez, P-49 2.ª parte)
- Nota "está um erro com esta parte no site, quando se trata de uma criança em idade pré-escolar…" (em Notas já respondidas): acrescentar por baixo da resposta, na mesma caixa: `Atualização (8 dez, tarde): era o Planeador, obrigado pela imagem. Em "Ajustar os conteúdos desta semana", o pré-escolar passa a ter Formação Pessoal e Social, Expressão e Comunicação e Conhecimento do Mundo; e no Planeador, no "Ver o dia" e no guia em PDF as atividades dela dizem a área (por exemplo "Expressão e Comunicação") em vez de "Português" ou "Matemática". Teste V-158.`
- Secção **2. Para testar › Plano Semanal e Rumo do ano**, caixa nova a seguir à V-157: V-158 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (8 dez, P-49 2.ª parte)
Mesmas colunas. Coautoria IA: `Claude Opus 5.5`, sessão `014yPfzooPmbKuhkn5cNqrpj`. Spec `P-49 (docs/specs/P-49_areas_pre_escolar.md)`; no merge, Aprovado por `Elton ("No fim de cada prompt, podes publicar tudo", no chat, 8 dez 02:11; ecrã confirmado a 8 dez 14:52)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `b11c677` | Merge: SYNC de 8 dez aplicado nos Google Docs (Spec R-18, P-49) | merge |
| 2026-12-08 | `9918999` | Planeador do pré-escolar com as áreas das OCEPE (P-49) | fix |
| 2026-12-08 | `a08b2c8` | Áreas das OCEPE também no "Ver o dia" e nos PDF do plano (P-49) | fix |

O commit deste registo (docs) e o merge entram na entrada seguinte, com os hashes.

- **8 dez, 14h50, aplicado pelo Claude com os conectores Google:** P-47, P-48, R-18 e P-49. O P-47 e o P-48 já estavam no Doc do backlog, no Testes NexSeed e no Sheet (aplicados antes); entraram agora R-18 e P-49 em ✅ FEITO (E6 e E3), V-156 e V-157 na tabela "Para testar" e no Testes NexSeed, as duas notas de 7 dez passaram para "Notas já respondidas", e no Sheet entraram `d5907f8`, `d5ead40`, `990abc0`, `56dfe06`, `7ebee5b` e `c562236`.

#### NexSeed | Backlog (8 dez, P-49)
- Secção **✅ FEITO**, parte E3 · Rumo do ano, linha nova a seguir à P-48 (item novo já feito):
  - `| P-49 | Criança do pré-escolar passa a ver as áreas das OCEPE (Formação Pessoal e Social, Expressão e Comunicação, Conhecimento do Mundo) em vez das disciplinas do 1.º ciclo | Elton, nota de 7 dez no Testes NexSeed: "quando se trata de uma criança em idade pré-escolar, não são estas as disciplinas que ela tem" | A/A | S | Feito a 8 dez: Diário › Nova Atividade ("Área Curricular", "Também trabalhou" e "Do plano da semana") com as áreas pela etapa (e sem os blocos fixos do dia, como Almoço, que apareciam a todos); Manuais no pré-escolar mostram uma frase em vez de "Adicionar manual" (o rumo do ano começa no 1.º ano; os já guardados ficam); Rumo do ano › Áreas com texto próprio. Sem migração; registos antigos ficam como estão. Spec: docs/specs/P-49_areas_pre_escolar.md. V-157 |`
- Tabela "Para testar", linha nova a seguir à V-156:
  - `| V-157 | Criança do pré-escolar | Abrir os Manuais (Rumo do ano › Calendário), o Diário › Nova Atividade e o Rumo do ano › Áreas | Só aparecem as áreas do pré-escolar (Formação Pessoal e Social, Expressão e Comunicação, Conhecimento do Mundo), ou a frase de que os manuais entram no 1.º ano (P-49) |  |`

#### Testes NexSeed (8 dez, P-49)
- Nota do Elton "está um erro com esta parte no site, quando se trata de uma criança em idade pré-escolar…": marcar a caixa, mover para **Notas já respondidas** e acrescentar por baixo, na mesma caixa: `Resposta (8 dez): corrigido em três sítios. (1) Diário › Nova Atividade: a "Área Curricular" e o "Também trabalhou" mostravam as disciplinas do 1.º ciclo (e até o Almoço e a Pausa); agora, para o pré-escolar, mostram só Formação Pessoal e Social, Expressão e Comunicação e Conhecimento do Mundo. (2) Manuais: no pré-escolar já não aparece "Adicionar manual", porque o rumo do ano começa no 1.º ano; aparece uma frase a explicar. (3) Rumo do ano › Áreas: texto próprio para o pré-escolar. Se a nota era sobre outro ecrã (por exemplo o Planeador, que mostra "Português" e "Matemática" nas atividades do pré-escolar), diz-me qual. Teste V-157.`
- Secção **2. Para testar**, caixa nova: V-157 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (8 dez, P-49)
Mesmas colunas das outras entradas. Coautoria IA: `Claude Opus 5.5` (modelo `claude-opus-5-5`), sessão `014yPfzooPmbKuhkn5cNqrpj`. Spec `P-49 (docs/specs/P-49_areas_pre_escolar.md)`; no merge, Aprovado por `Elton ("No fim de cada prompt, podes publicar tudo", no chat, 8 dez 02:11)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `d5ead40` | R-18 no backlog, teste V-156, SYNC (5 e 8 dez aplicados) e estado (da entrada anterior; Spec R-18) | docs |
| 2026-12-08 | `990abc0` | Merge: R-18, nova atividade para várias crianças de uma vez (da entrada anterior; Spec R-18) | merge |
| 2026-12-08 | `56dfe06` | Áreas do pré-escolar na Nova Atividade, nos Manuais e nas Áreas (P-49) | fix |

O commit deste registo (docs) e o merge `Merge: P-49` entram na entrada seguinte, com os hashes.

#### NexSeed | Backlog (8 dez, R-18)
- Secção **✅ FEITO**, parte E6 · Registo, portefólio e relatórios, linha nova (item novo já feito):
  - `| R-18 | Nova atividade para várias crianças de uma vez: no Diário › Nova Atividade (e pelo botão do portefólio), caixas com o nome de cada criança e "Todas"; guarda um registo por criança, cada um com a sua cópia das fotos | Elton, nota de 7 dez no Testes NexSeed: "Quando adicionamos uma nova atividade pelo portefólio deveria dar para adicionar mais do que uma criança ao mesmo tempo." | M/A | S | Feito a 8 dez: com uma só criança fica como antes; fotos comprimidas uma vez e carregadas para cada criança à parte, por isso apagar uma não mexe na outra; se uma gravação falhar, a app diz quais ficaram e deixa marcadas só as que faltam; "Do plano da semana" marca a criança da atividade e deixa marcar outras. Sem migração. V-156 |`
- Tabela "Para testar", linha nova a seguir à V-155:
  - `| V-156 | Portefólio › Nova atividade (família com duas crianças) | Marcar as duas crianças, juntar uma foto e guardar; depois apagar a de uma | As duas ficam com a atividade e a foto; apagar uma não mexe na outra (R-18) |  |`

#### Testes NexSeed (8 dez, R-18)
- Nota do Elton "Quando adicionamos uma nova atividade pelo portfólio deveria dar para adicionar mais do que uma criança ao mesmo tempo": marcar a caixa, mover para **Notas já respondidas** e acrescentar por baixo, na mesma caixa: `Resposta (8 dez): feito. Em Nova Atividade aparecem caixas com o nome de cada criança e "Todas". Ao guardar, cada criança fica com a atividade e as fotos no seu portefólio; apagar a de uma não mexe na da outra. Teste V-156.`
- Secção **2. Para testar**, caixa nova: V-156 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (8 dez, R-18)
Mesmas colunas das outras entradas. Coautoria IA: `Claude Opus 5.5` (modelo `claude-opus-5-5`), sessão `014yPfzooPmbKuhkn5cNqrpj`. Spec `R-18 (BACKLOG.md, E6)`; no merge, Aprovado por `Elton ("No fim de cada prompt, podes publicar tudo", no chat, 8 dez 02:11)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `b0cb210` | P-48 no backlog, teste V-155, SYNC e estado (da entrada anterior; Spec P-48) | docs |
| 2026-12-08 | `88583d7` | Merge: P-48, "Como seguem este livro?" diz quem marca o ritmo (da entrada anterior; Spec P-48) | merge |
| 2026-12-08 | `d5907f8` | Nova atividade para várias crianças de uma vez (R-18) | feat |

O commit deste registo (docs) e o merge `Merge: R-18` entram na entrada seguinte, com os hashes.

#### NexSeed | Backlog (8 dez, P-48)
- Secção **✅ FEITO**, parte E3 · Rumo do ano, linha nova (item novo já feito):
  - `| P-48 | "Como seguem este livro?" (Manuais) passa a duas opções claras, lado a lado: "A NexSeed marca o ritmo" e "Vocês marcam o ritmo", cada uma com uma frase; "Na dúvida, escolham a primeira." | Elton, nota de 7 dez no Testes NexSeed (com imagem): "Isto aqui está confuso. Qual é a diferença?" | M/A | S | Feito a 8 dez: rádio com nome e descrição (teclado e leitor de ecrã), uma por baixo da outra no telemóvel; cartão Manuais e manual de ajuda com as mesmas palavras; a lógica e os dados guardados não mudam. V-155 |`
- Tabela "Para testar", linha nova a seguir à V-154:
  - `| V-155 | Rumo do ano › Manuais › Adicionar manual (também no telemóvel) | Ler as duas opções de "Como seguem este livro?" | Percebe-se sem ajuda quem marca o ritmo em cada uma; escolher e guardar funciona como antes (P-48) |  |`

#### Testes NexSeed (8 dez, P-48)
- Nota do Elton "isto aqui está confuso. qual é a diferença?…" (Como seguem este livro?): marcar a caixa, mover para **Notas já respondidas** e acrescentar por baixo, na mesma caixa: `Resposta (8 dez): ficou mais claro. A diferença é quem marca o ritmo. "A NexSeed marca o ritmo": escrevem o índice e a NexSeed reparte os temas e as páginas pelas semanas do ano, e cada semana sabem o que fazer. "Vocês marcam o ritmo": fazem a lição seguinte do livro quando der; o plano diz "lição seguinte" e prepara o resto à volta (com o índice, mostra também as lições previstas). Agora são duas opções lado a lado, cada uma com esta frase. Teste V-155.`
- Secção **2. Para testar**, caixa nova: V-155 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (8 dez, P-48)
Mesmas colunas das outras entradas. Coautoria IA: `Claude Opus 5.5` (modelo `claude-opus-5-5`), sessão `01054ffa-c1a6-4a7a-8042-314765b782d4`. Spec `P-48 (BACKLOG.md, E3)`; no merge, Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `0785106` | P-47 no backlog, teste V-154, T-26 registado, SYNC e estado (da entrada anterior; Spec P-47) | docs |
| 2026-12-08 | `8907c73218` | Merge: P-47, páginas de cada manual no plano da semana (da entrada anterior; Spec P-47) | merge |
| 2026-12-08 | `8c7b112` | "Como seguem este livro?" diz quem marca o ritmo (P-48) | feat |

O commit deste registo (docs) e o merge `Merge: P-48` entram na entrada seguinte, com os hashes.

#### NexSeed | Backlog (8 dez, P-47 e T-26)
- Secção **✅ FEITO**, parte E2 · Atividades melhores no plano semanal, linha nova (item novo já feito):
  - `| P-47 | O plano da semana diz, para cada criança, que páginas (ou que lição) fazer em cada manual: "📖 <manual>: <tema> (pp. …)", feito pela app a partir do rumo do ano e guardado com o plano | Elton, nota de 7 dez no Testes NexSeed. Causa: as páginas só apareciam se a IA as escrevesse na descrição e, desde as regras de 3 dez, deixou de as escrever (confirmado a 8 dez: 0 de 23 atividades com páginas) | A/A | S | Feito a 8 dez: quadro "Manuais desta semana" no Planeador, no "Ver o dia" e no guia em PDF (e por isso no email); "lição seguinte" e as lições previstas, quando há índice; sem migração. Spec: docs/specs/P-47_paginas_do_manual.md. V-154 |`
- Secção **E8 · Correções rápidas**, linha nova por fazer (fica na E8, a seguir à T-25):
  - `| T-26 | No plano gerado, algumas atividades ficam na disciplina ao lado (ex.: em Matemática, uma atividade de escrever; em Estudo do Meio, uma de tabuada): a disciplina do horário não bate com o conteúdo | Claude, 8 dez (ao testar o P-47 com a conta de demonstração, nos planos de 7 dez e 4 jan). Parece um desvio de uma posição ao juntar a resposta da IA aos blocos do horário | A/A | S | Por investigar |`
- Tabela "Para testar", linha nova a seguir à V-153:
  - `| V-154 | Plano Semanal (criança com manual com páginas, numa semana de aulas, não de balanço) | Gerar o plano; abrir o Planeador, o "Ver o dia" do Início e o guia em PDF | Aparece "Manuais desta semana" e cada disciplina com manual diz "📖 <manual>: <tema> (pp. …)" com as páginas desta semana; em "Lição seguinte" diz "lição seguinte". No PDF a linha vai sem o 📖 (P-47) |  |`

#### Testes NexSeed (8 dez, P-47)
- Nota do Elton "Porque é que agora o plano da semana já não indica quais as páginas dos manuais/PDFs que são para fazer?…": marcar a caixa, mover para **Notas já respondidas** e acrescentar por baixo, na mesma caixa: `Resposta (8 dez): sim, o plano segue os índices e o ponto onde vão: a NexSeed reparte o que falta de cada manual pelas semanas que restam, a partir do tema ou da página que indicaram. As páginas tinham deixado de aparecer porque dependiam de a IA as escrever na descrição; agora é a app que as escreve, num quadro "Manuais desta semana" no Planeador, no "Ver o dia" e no guia em PDF. Nas semanas de balanço (fim de período) não há páginas, de propósito. Teste V-154.`
- Secção **2. Para testar**, caixa nova: V-154 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (8 dez, P-47)
Mesmas colunas das outras entradas. Coautoria IA: `Claude Opus 5.5` (modelo `claude-opus-5-5`), sessão `01054ffa-c1a6-4a7a-8042-314765b782d4`. Spec `P-47 (docs/specs/P-47_paginas_do_manual.md)`; no merge, Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `57c10a7` | T-24 e T-25 no backlog, testes V-152 e V-153, SYNC e estado (da entrada anterior) | docs |
| 2026-12-08 | `ef05f08cdd` | Merge: T-24 e T-25, tema onde vão nos manuais e plural de "missões" (da entrada anterior) | merge |
| 2026-12-08 | `dbd6a7f` | O plano da semana diz que páginas fazer em cada manual (P-47) | feat |

O commit deste registo (docs) e o merge `Merge: P-47` entram na entrada seguinte, com os hashes.

- **8 dez, aplicado a 8 dez pelo Claude com os conectores Google:** todas as entradas de 5 dez e a de 8 dez (T-24 e T-25), incluindo o Sheet de proveniência (entraram `5956c671ae`, `374f2e4c03`, `14d5b46d28`, `d42ca5e542`, `7c1fd03739` e `06780b8b85`). No Doc do backlog, T-24 e T-25 ficaram numa tabela nova **"E8 · Correções rápidas" dentro de ✅ FEITO**. Os commits de documentação e de merge de cada trabalho passam a entrar na entrada seguinte, com os hashes. As entradas de P-47 e P-48 (8 dez, depois) continuam em "Por aplicar".

#### NexSeed | Backlog (8 dez, T-24 e T-25)
- "Última atualização": `8 de dezembro de 2026`.
- Secção **✅ FEITO**, parte E8 · Correções rápidas, duas linhas novas (itens novos já feitos):
  - `| T-24 | No Rumo do ano, num manual sem páginas, "Tema onde vão agora" voltava a "Escolher o tema" depois de guardado | Elton, nota de 7 dez no Testes NexSeed (com imagem). Causa: escolher o 1.º tema não guardava nada (só se marcavam como feitos os temas antes dele), por isso ao reabrir a app não sabia onde iam; num índice com páginas só em algumas linhas, a janela procurava uma página em vez do tema | M/A | S | Feito a 8 dez: o tema escolhido fica guardado com o manual (sem migração); o "Já demos" não o apaga enquanto não for dado; mudar só o nome do manual já não apaga as marcas do "Já demos". V-152 |`
  - `| T-25 | Erro ortográfico nas Missões do Mundo: "4 missãoões encontradas" | Elton, nota de 7 dez no Testes NexSeed (com imagem) | M/A | S | Feito a 8 dez: "N missões encontradas" e "1 missão encontrada". Não havia outros casos iguais na app. V-153 |`
- Tabela "Para testar", linhas novas a seguir à V-151:
  - `| V-152 | Rumo do ano › Manuais (escolher uma criança) | Editar um manual sem páginas (ou adicionar um, sem números de página no índice); em "Onde vão neste manual?" escolher "Já começámos" e o 1.º tema; Guardar; voltar a abrir | O tema continua escolhido e a lista diz "vão em …" com esse tema. O mesmo com um tema do meio (T-24) |  |`
  - `| V-153 | Missões do Mundo | Tocar num filtro (por exemplo "Individual") | O título diz "N missões encontradas" (ou "1 missão encontrada"), sem "missãoões" (T-25) |  |`

#### Testes NexSeed (8 dez, T-24 e T-25)
- Nota do Elton "mesmo depois do tema já estar selecionado no site continua a aparecer assim [Tema onde vão agora · Escolher o tema]…": marcar a caixa, mover para **Notas já respondidas** e acrescentar por baixo, na mesma caixa: `Resposta (8 dez): corrigido. Quando o tema escolhido era o primeiro, a app não o guardava, por isso ao voltar a abrir a janela não sabia onde iam; agora fica guardado com o manual. Teste V-152.`
- Nota do Elton "corrige este erro ortográfico no site" (missãoões): marcar a caixa, mover para **Notas já respondidas** e acrescentar por baixo, na mesma caixa: `Resposta (8 dez): corrigido. Teste V-153.`
- Secção **2. Para testar**, caixas novas: V-152 e V-153 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (8 dez, T-24 e T-25)
Mesmas colunas das outras entradas. Coautoria IA: `Claude Opus 5.5` (modelo `claude-opus-5-5`), sessão `01054ffa-c1a6-4a7a-8042-314765b782d4`. Spec `T-24, T-25 (BACKLOG.md, E8)`; no merge, Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`, Data de aprovação `2026-12-08`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-08 | `5956c671ae` | Tema onde vão fica escolhido nos manuais; plural de "missões" (T-24, T-25) | fix |

O commit deste registo (docs) e o merge `Merge: T-24 e T-25` entram na entrada seguinte, com os hashes.

#### NexSeed | Backlog (5 dez, I-49 e I-50)
- Secção E11 · Financinhas, linhas novas (vão para ✅ FEITO; texto igual ao do `BACKLOG.md`): **I-49** (personagens de marca pelo nome para qualquer família) e **I-50** (slides sem título).
- Tabela "Para testar", linhas novas: **V-150** e **V-151** (texto igual ao do `BACKLOG.md`).

#### Testes NexSeed (5 dez, I-49 e I-50)
- Na secção da Financinhas, caixas novas: V-150 e V-151 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (5 dez, I-49 e I-50)
Spec `I-49, I-50 (BACKLOG.md, E11)`; Aprovado por `Elton (5 dez 2026, no chat: "Vamos fazer dos ajustes ao Financinhas")`, Data de aprovação `2026-12-05`. Commit: o do merge de hoje (`Merge: I-49 e I-50`), tipo feat.

#### NexSeed | Backlog (5 dez, I-47 ligação do Fórum)
- **I-47** (secção E10), coluna Estado: o trecho "Falta: publicar export-family-data, teste no browser (V-136 a V-141), escolher o nome no Fórum e correr a sementeira" passa a `A 5 dez: export-family-data publicada (exporta só o Fórum de quem pede; testada) e teste em nexseed.pt com a conta de demonstração (sem "Comunidade" nem "Fórum" no menu; /forum e /direitos com "Fórum: em breve"; o resto da app sem erros). Falta: teste no browser com uma conta da equipa (V-136 a V-141), escolher o nome no Fórum e correr a sementeira`. O resto da célula fica igual.

#### Missões do Gil (5 dez, I-47 ligação do Fórum)
- Caixa "Ligar o Fórum (I-47)": ponto 2 (publicar `export-family-data`) feito pelo Claude a 5 dez, testado com a conta de demonstração. Ponto 4 (sementeira) por correr: ainda não há perfil da equipa no Fórum. Ponto 3 (V-136 a V-141 com uma conta da equipa) por fazer. Fórum continua fechado.

#### Sheet de proveniência (5 dez, correção da fotografia do esquema)
Mesmas colunas das outras entradas. Spec `I-46 (048) e I-47 (049)`; no merge, Aprovado por `Elton (5 dez 2026, no chat: "Agora avança com a missão anterior até ao fim")`, Data de aprovação `2026-12-05`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `d42ca5e542` | Fotografia do esquema carrega e tem as permissões da produção | fix |
| 2026-12-05 | `14d5b46d28` | Merge: fotografia do esquema carrega e tem as permissões da produção | merge |

O commit e o merge deste registo (ramo `chore/forum-ligacao`, Spec `I-47`, Aprovado por `Elton (5 dez 2026, no chat: terminar a ligação do Fórum, I-47)`) entram na entrada seguinte.

#### NexSeed | Backlog (5 dez, I-48, logótipo em todos os sítios)
- **I-48** (✅ FEITO), coluna Estado, substituir por: `Publicado a 5 dez. No mesmo dia, o logótipo (emblema com a moeda) passa a estar em todos os sítios onde havia o porquinho ao lado de "Financinhas": menu do espaço, título da página, escolha de espaços, cartões e manual. V-149`
- **V-149** (tabela "Para testar"), coluna "O que deve acontecer", acrescentar no fim: `O mesmo logótipo aparece no menu do espaço ao lado de "Financinhas", no título da página, na escolha de espaços, nos cartões e no manual, sem nenhum porquinho solto.`

#### Testes NexSeed (5 dez, I-48, logótipo em todos os sítios)
- Na caixa do V-149, acrescentar o mesmo texto.

#### NexSeed | Backlog (5 dez, migrações 048 e 049 aplicadas)
- **I-46**, coluna Estado: substituir `Migração 048 por aplicar (prompt para o Antigravity dado no chat a 5 dez); sem ela, o visto fica só no browser` por `Migração 048 aplicada a 5 dez: o visto fica guardado em todos os dispositivos`.
- **I-47**, coluna Estado: substituir `⚠️ Invisível para todos até se aplicar a migração 049 (por aplicar: precisa de uma sessão com os tokens da produção); depois, ` por `Migração 049 aplicada a 5 dez (Fórum fechado: aberto = false); `; substituir `Até lá, nexseed.pt/direitos mostra "Fórum: em breve" também à equipa.` por `Até lá, as famílias veem "Fórum: em breve"; a equipa já vê o Fórum.`; em "Falta:", tirar `aplicar a 049, `.

#### Missões do Gil (5 dez, migrações 048 e 049 aplicadas)
- Caixa "Aplicar a migração 048 (Para ti)": marcar como feita, com a nota `Aplicada pelo Claude a 5 dez (ensaio com rollback e depois commit; RLS e 3 políticas confirmadas; snapshot e tipos atualizados)`.
- Caixa "Ligar o Fórum (I-47)", ponto 1: marcar como feito, com a nota `048 e 049 aplicadas pelo Claude a 5 dez, por ordem (ensaio das duas com rollback; depois commit); 7 tabelas forum_* com RLS, 14 funções, Fórum fechado; snapshot e tipos atualizados`. Os pontos 2 a 5 continuam por fazer.

#### Sheet de proveniência (5 dez, migrações 048 e 049)
Mesmas colunas das outras entradas. Spec `I-46 (048) e I-47 (049)`; nos merges, Aprovado por `Elton (5 dez 2026, no chat: aplicar a 048; "consegues fazer a migração 049?")`, e no da correção da fotografia `Elton (5 dez 2026, no chat: "Agora avança com a missão anterior até ao fim")`. Data de aprovação `2026-12-05`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `06780b8b85` | Migrações 048 e 049 aplicadas na produção (fotografia, tipos, registos) | chore |
| 2026-12-05 | `7c1fd03739` | Merge: migrações 048 e 049 aplicadas na produção | merge |

O commit e o merge da correção da fotografia do esquema (ramo `fix/db-snapshot-ordem`) entram na entrada seguinte.

#### NexSeed | Backlog (5 dez, I-48 logótipo da Financinhas)
- Secção E11 · Financinhas, a seguir à última linha I, linha nova (vai para ✅ FEITO; texto igual ao do `BACKLOG.md`): `I-48 | Financinhas: novo logótipo (mealheiro com uma moeda por cima, a traço branco num círculo verde-azulado, no estilo do logótipo NexSeed) em vez da moeda cor de laranja com rebento; e a Financinhas sai da barra lateral da NexSeed ("Aprender"): é um espaço à parte e entra-se pelo interruptor do topo | Elton, 5 dez | M/B | S | Publicado a 5 dez. V-149`
- Tabela "Para testar", linha nova: `V-149 | Menu da NexSeed e espaço Financinhas | Ver a barra à esquerda da NexSeed; mudar para Financinhas no interruptor do topo | A Financinhas já não aparece em "Aprender"; entra-se só pelo interruptor. No espaço Financinhas, o logótipo é um círculo verde-azulado com um mealheiro e uma moeda por cima, a branco (I-48)`

#### Testes NexSeed (5 dez, I-48)
- Na secção da Financinhas (ou, se não houver, no fim dos testes), caixa nova: V-149 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (5 dez, I-48)
Spec `I-48 (BACKLOG.md, E11)`; no merge, Aprovado por `Elton (5 dez 2026, no chat: "Aplica estas duas alterações e podes publicar")`, Data de aprovação `2026-12-05`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `6708633` | Novo logótipo da Financinhas e saída da barra lateral da NexSeed (I-48) | feat |

#### NexSeed | Backlog (5 dez, P-46 fase 4)
- **P-46** (secção E3; se já estiver em ✅ FEITO, fica lá), coluna Estado, acrescentar no fim: `Fase 4 publicada a 5 dez: na vista Áreas, o bloco "Cobertura das Aprendizagens Essenciais" (fechado por omissão, só o que já foi tocado, reutiliza o relatório de Crianças; sem chamar a IA); "A família" → Áreas abre a última criança escolhida. V-148`
- Tabela "Para testar", linha nova (texto igual ao do `BACKLOG.md`): `V-148 | Rumo do ano › Áreas (conta da Andrea) | Ver o bloco "Cobertura das Aprendizagens Essenciais" e tocar em "Ver cobertura"; depois, no Calendário, escolher uma criança, depois "A família", e passar para Áreas e de volta ao Calendário | O bloco aparece fechado, com uma linha do que a criança já tocou; "Ver cobertura" mostra só o que foi tocado; nas Áreas aparece a criança escolhida antes; no Calendário volta "A família" (P-46 fase 4)`

#### Testes NexSeed (5 dez, P-46 fase 4)
- Na secção "Plano Semanal e Rumo do ano", a seguir ao V-129, caixa nova: V-148 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (5 dez, P-46 fase 4)
Mesmas colunas das entradas do P-46. Spec `P-46 (docs/specs/P-46_rumo_do_ano_unificado.md)`; no merge, Aprovado por `Elton (5 dez 2026, no chat: P-46 fase 4, cobertura na vista Áreas e seletor da família)`, Data de aprovação `2026-12-05`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `96a1828e33` | Cobertura na vista Áreas e "A família" lembra a última criança (P-46 fase 4) | feat |
| 2026-12-05 | `da59fe7db2` | P-46 fase 4 no backlog, progresso, relatório e SYNC | docs |
| 2026-12-05 | `0bb9d42e50` | Merge: P-46 fase 4, cobertura na vista Áreas e seletor da família | merge |

O commit e o merge desta arrumação do SYNC entram na entrada seguinte.

- **5 dez, 17h30, sincronizado pelo Claude com os conectores Google:** I-45 revisão (correções, V-144 a V-147, T-23); I-46 "Para ti" e "aberto a todas as famílias"; I-47 Fórum; Missões do Gil (migrações 048 e 049); 30 linhas no Sheet de proveniência, de `5180836` a `643dc6e`. As entradas, tal como estavam em "Por aplicar":

#### NexSeed | Backlog (5 dez, I-45 revisão: correções)
- **I-45** (secção E11), coluna Estado: antes de "Relatório:", acrescentar `Correções da revisão a 5 dez: (1) as páginas da equipa (Triagem da Agenda, Feedback) abrem em qualquer espaço, só para a equipa, com a entrada "Equipa" no menu da Financinhas; (2) Crianças no espaço Financinhas só com nome, data de nascimento e ano escolar, sem apagar os campos da NexSeed, e aviso de eliminar com o que se apaga mesmo; (3) lembrete de domingo para o responsável e os membros que usam a NexSeed, num só email; (4) ajuda e visitas guiadas certas no espaço Financinhas.`; no fim, "V-119 a V-125, V-130" → "V-119 a V-125, V-130, V-144 a V-147".
- Secção Qualidade técnica, linha nova a seguir à T-21 (por fazer, fica na secção): `T-23 | Teste automático "o painel funciona por teclado" (Rumo do ano) falha de vez em quando: ao carregar em Escape, o painel do conteúdo fica aberto | Claude, 5 dez (I-45 revisão) | B/M | S | Por fazer. Já falhava antes da revisão do I-45 (2 em 6; 1 em 6 depois). Não se viu ainda em uso real`
- Tabela "Para testar", linhas novas (texto igual ao do `BACKLOG.md`): V-144 (equipa só na Financinhas), V-145 (Crianças no espaço Financinhas), V-146 (lembrete de domingo para os adultos com a NexSeed), V-147 (ajuda no espaço Financinhas).
- IDs: V-131 e V-132 são do T-22 (como já está no Doc). O teste do I-46 "Menu › Para ti", que era V-132, passa a V-143 (ver a entrada do I-46 acima). Os testes desta revisão começam em V-144, porque V-133 a V-142 já são do I-46 e do I-47.

#### Testes NexSeed (5 dez, I-45 revisão)
- Na secção "NexSeed e Financinhas: cada um no seu espaço (5 dez)", caixas novas: V-144, V-145, V-146, V-147 (texto igual ao da tabela "Para testar").

#### Sheet de proveniência (5 dez, I-45 revisão)
Mesmas colunas das entradas do I-45. Spec `I-45 (docs/specs/I-45_separacao_espacos.md)` (a linha `10fa6223fb`: Spec `P-46 (docs/specs/P-46_rumo_do_ano_unificado.md)`); nos merges, Aprovado por `Elton (5 dez 2026, no chat: fechar as falhas do I-45 encontradas na revisão)`, Data de aprovação `2026-12-05`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `885cec8c83` | Páginas da equipa em qualquer espaço, só para a equipa (I-45 revisão 1) | fix |
| 2026-12-05 | `e25a024948` | Merge: I-45 revisão 1, páginas da equipa em qualquer espaço | merge |
| 2026-12-05 | `edef681fb1` | Página Crianças mínima no espaço Financinhas (I-45 revisão 2) | fix |
| 2026-12-05 | `43b141e4ae` | Merge: I-45 revisão 2, Crianças mínima no espaço Financinhas | merge |
| 2026-12-05 | `3311d5d156` | Lembrete de domingo para todos os adultos com a NexSeed (I-45 revisão 3) | fix |
| 2026-12-05 | `f0594e542b` | Merge: I-45 revisão 3, lembrete de domingo | merge |
| 2026-12-05 | `e3a5758828` | Ajuda e visitas guiadas certas no espaço Financinhas (I-45 revisão 4) | fix |
| 2026-12-05 | `0e577d0c13` | .gitignore apanha também o link node_modules | chore |
| 2026-12-05 | `3ba4f8a461` | Tirar o link node_modules do repositório | chore |
| 2026-12-05 | `10fa6223fb` | Links antigos das Áreas guardam a âncora; testes do Rumo estáveis (P-46) | fix |
| 2026-12-05 | `c6ff1c9137` | Merge: I-45 revisão 4, ajuda e visitas; node_modules; âncora das Áreas | merge |

O commit e o merge desta documentação entram na entrada seguinte.

#### NexSeed | Backlog (5 dez, I-47 Fórum; era I-46 na especificação)
- ⚠️ O Fórum passou de **I-46 a I-47** (o I-46 é o "Para ti", publicado antes). Se já acrescentaste ao Doc uma linha "I-46 | Fórum da comunidade…" ou a pergunta **Q-21**: mudar o ID dessa linha para I-47 e apagar a Q-21 (respondida a 5 dez, 12:19).
- Secção E10, linha nova (ou a linha renomeada), a seguir à I-03: `I-47 | Fórum da comunidade: uma lista única com cinco espaços como filtros (Apresentações, Organizar o estudo, Lei e escola, Dia a dia, Perto de nós); perguntas com "Isto ajudou-me"; nome na comunidade; regras e moderação; "Direitos e deveres" passa a guia dentro de Lei e escola | Elton, 5 dez. Aprovado: Elton, 5 dez, 12:19 (D-036) | M/A | L | Publicado no código a 5 dez, escondido: só a equipa vê e só depois de aplicada a migração 049 (por aplicar). Abre-se em janeiro em Fórum › Moderação. V-136 a V-142`
- **I-13**, coluna Estado, acrescentar no fim: `Passou a guia dentro do espaço Lei e escola do Fórum (I-47). Até a migração 049 estar aplicada, a equipa vê "Fórum: em breve" em vez do guia.`
- Tabela "Para testar", linhas novas V-136 a V-142, tal como estão no `BACKLOG.md` (só depois de aplicada a 049).

#### Testes NexSeed (5 dez, I-47)
Acrescentar, como caixas, os testes V-136 a V-142 do `BACKLOG.md`, com a nota: "Só depois de aplicada a migração 049. Testar com a conta do Elton e a da Andrea; o Fórum continua fechado às famílias."

#### Missões do Gil (5 dez, I-47 Fórum, já no main)
Caixa nova: "Ligar o Fórum (I-47)". O código está no `main` (verificação automática do GitHub a passar). Falta, a partir do `main`, numa sessão com os tokens:
1. Aplicar a 048 do "Para ti" primeiro (se ainda não estiver), depois a 049: `npm run db:test -- supabase/migrations/048_para_ti_leituras_lidas.sql supabase/migrations/049_forum.sql`; testar a 049 numa transação desfeita (`begin; … rollback;`) na produção; aplicar com `begin; … commit;`; `npm run db:snapshot` e `npm run db:types`.
2. Publicar a função `export-family-data` (passa a exportar só o Fórum de quem pede).
3. Teste no browser com uma conta da equipa e a conta de demonstração: V-136 a V-141. Corrigir o que falhar.
4. Depois de o Elton entrar no Fórum e escolher o nome: correr `supabase/seeds/049_forum_sementeira.sql` (o Elton revê os textos antes).
5. O Fórum fica fechado (`forum_config.aberto = false`). Não abrir: é o Elton que abre em janeiro, em Fórum › Moderação.

#### Sheet de proveniência (5 dez, I-47)
Linha nova: Spec `I-47 (docs/specs/I-47_forum.md; claude/FORUM_Especificacao.md no projeto)`; Aprovado por `Elton, no chat a 5 dez 2026 12:19: "Vamos implementar agora e esconder logo que esteja completo, para lançar em janeiro quando houver mais famílias"; publicar: 16:30, "podes avançar e publicar"`; Data de aprovação `2026-12-05`.

#### NexSeed | Backlog (5 dez, tarde, I-46 aberto a todas as famílias)
- Linha I-46, última coluna, substituir por: `Publicado a 5 dez, aberto a todas as famílias (Elton: "Podes publicar"). "Quando é demais" sem linhas de aconselhamento psicológico (decisão do Elton, 5 dez). Migração 048 por aplicar (prompt para o Antigravity dado no chat a 5 dez); sem ela, o visto fica só no browser`
- V-143 (era V-132; o número passou para o T-22): onde passa a `Menu › Para ti (qualquer conta; recarregar a app se não aparecer)`; no resultado, tirar a frase final sobre as contas de família normais.
- V-133: onde passa a `Início (qualquer conta)`.

#### Sheet de proveniência (5 dez, tarde, I-46 aberto)
Spec `I-46`; Aprovado por `Elton, no chat a 5 dez 2026 16:30: "Ainda não me aparece a alteração. Podes publicar."`; Data de aprovação `2026-12-05`. Ramo `feat/para-ti-publico`.


#### NexSeed | Backlog (5 dez, I-46 "Para ti")
- Linha nova na secção E10 · Comunidade, conteúdos e negócio (por publicar, fica na E10): `I-46 | "Para ti" (CUI-01): último separador, cuidar de quem cuida. Palavra da semana (uma linha no Início) e percursos de leituras curtas com visto; v1 com "Cuidar de ti" e "Os dois papéis" e a página "Quando é demais" | Elton, 27 nov e 5 dez (chat). Problema 3 | M/M | S | Código no ramo feat/para-ti (5 dez); só a equipa vê até o Elton rever os textos na app. Migração 048 por aplicar`
- Tabela "Para testar", linhas novas:
  - `V-143 | Menu › Para ti (conta da equipa, depois de publicado) | Abrir "Para ti"; "Cuidar de ti"; "Uma só coisa"; "Li esta"; "Seguinte" | No fim do menu há "Cuidar de quem cuida › Para ti"; palavra da semana, dois percursos e "Quando é demais"; o percurso diz "1 de 5 lidas"; contas de família normais não veem o separador (I-46)`
  - `V-133 | Início (conta da equipa) | Ver o fim do Início; "Agora não"; recarregar | Aparece "🌱 A palavra desta semana, para ti." com Ler e Agora não; não volta nessa semana; volta na segunda seguinte (I-46)`
  - `V-134 | Para ti noutro dispositivo (só depois da migração 048) | Abrir no telemóvel com a mesma conta | As leituras marcadas noutro dispositivo aparecem como lidas; a outra pessoa da família não vê os vistos (I-46)`
  - `V-135 | Para ti › Quando é demais (no telemóvel) | Tocar em "SNS 24 · 808 24 24 24" | Abre a chamada para a linha do SNS 24; sem linhas de aconselhamento psicológico nem de crise; no fim, a nota de que não substitui um profissional de saúde; sem "Li esta" (I-46)`

#### Sheet de proveniência (5 dez, I-46)
Mesmas colunas da entrada do I-45. Spec `I-46 (docs/specs/I-46_para_ti.md; CUI-01 no projeto claude.ai)`; Aprovado por `Elton, no chat a 5 dez 2026 12:18: "OK, publica o Para Ti, mas antes retira o aconselhamento psicológico com contacto"`, Data de aprovação `2026-12-05`. Commits do ramo `feat/para-ti`: `260c183` (feat), `171abd7` (test), `9ea386c` (fix: sem aconselhamento psicológico); o hash do merge fica no histórico do `main`.

#### Missões do Gil (5 dez, I-46)
- `Aplicar a migração 048 (supabase/migrations/048_para_ti_leituras_lidas.sql) a partir do main, depois do merge do ramo feat/para-ti: npm run db:test -- supabase/migrations/048_para_ti_leituras_lidas.sql, begin; … commit; na produção, depois npm run db:snapshot e npm run db:types. Só acrescenta uma tabela (leituras lidas do "Para ti", por adulto).`

- **5 dez, sincronizado pelo Claude com os conectores Google (T-22 com os testes V-131 e V-132):** I-45 fases 1 a 5, fecho e email de boas-vindas; P-46 fases 1 a 3; T-22, incluindo as 4 linhas do Sheet `b4b231e`, `d41c011`, `8d2305b` e `ece54f5`. As entradas, tal como estavam em "Por aplicar":

#### NexSeed | Backlog (5 dez, T-22)
- Linha nova na secção E8 · Correções rápidas (feito, vai para ✅ FEITO): `T-22 | Ao entrar, aparecia "Sem acesso à família"; ao abrir uma página, "Failed to fetch dynamically imported module" | Elton, 5 dez (chat) | A/A | S | Publicado a 5 dez: a app espera pela família e tenta de novo se a rede falhar; quando há versão nova, recarrega sozinha. V-130, V-131`
- Tabela "Para testar", linhas novas:
  - `V-130 | Entrar em nexseed.pt (várias vezes, também no telemóvel) | Abrir a app já com sessão iniciada | Círculo a carregar e depois o Início; nunca "Sem acesso à família" (T-22)`
  - `V-131 | Qualquer página, com a app aberta antes de uma publicação nova | Depois de uma publicação, abrir o Financinhas ou o Planeador | A página recarrega sozinha e abre, sem erro (T-22)`

#### Sheet de proveniência (5 dez, T-22)
Mesmas colunas da entrada do I-45. Spec `T-22 (BACKLOG.md)`; no merge, Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026; pedido no chat a 5 dez)`, Data de aprovação `2026-12-05`. Linhas: `2026-12-05 | b4b231e | Entrada sem "Sem acesso à família"; recarga quando há versão nova (T-22) | fix`; `2026-12-05 | d41c011 | Teste contentStatus sem cliente Supabase real (CI vermelho desde P-46) | test`; `2026-12-05 | ece54f5c0e | Merge: T-22 | merge`.

#### NexSeed | Backlog (5 dez, I-45 fase 1)
- Linha nova na secção E11 · Financinhas (por fazer, fica na E11): `I-45 | Separar a navegação da NexSeed e da Financinhas: a família liga ou desliga a Financinhas; cada adulto escolhe NexSeed, Financinhas ou as duas | Elton, 5 dez | A/A | L | Fase 1 publicada a 5 dez: migração 047; Definições › "O que uso na app"; menu, Planeador, Relatórios, manual e PDF do email só mostram a Financinhas a quem a usa. Fases 2 a 5 em curso. V-119`
- Tabela "Para testar", linha nova: `V-119 | Definições › O que uso na app (conta do Elton e da Andrea) | O Elton desmarca "NexSeed"; a Andrea desmarca "Financinhas" | A Andrea deixa de ver a Financinhas; a família continua com ela e o Elton continua a vê-la (I-45)`

#### NexSeed | Backlog (5 dez, I-45 fase 2)
- **I-45**, coluna Estado, acrescentar: `Fase 2 publicada a 5 dez: espaço Financinhas com aspeto próprio, seletor de espaço no topo para quem usa as duas, guardas de rota com mensagem, entrada no último espaço usado. V-120, V-121`
- Tabela "Para testar", linhas novas:
  - `V-120 | Entrar com a conta do Elton depois de escolher só a Financinhas | Entrar; depois abrir nexseed.pt/weekly-planner | Abre logo a Financinhas, com o logótipo e as cores dela e um menu só dela; o link do Planeador volta à Financinhas com a mensagem "Essa página é da NexSeed" (I-45)`
  - `V-121 | Conta com as duas | Usar o seletor no topo; sair e voltar a entrar | O seletor muda de espaço; ao voltar a entrar, a app abre no último espaço usado (I-45)`

#### NexSeed | Backlog (5 dez, I-45 fase 3)
- **I-45** (secção E11, fica na E11), coluna Estado, acrescentar: `Fase 3 publicada a 5 dez: no arranque, "O que querem usar?" (NexSeed, Financinhas ou as duas), com caminho curto só para a Financinhas; quem junta a NexSeed mais tarde faz só os passos que faltam; quem aceita um convite escolhe o que usa. V-122, V-123`
- Tabela "Para testar", linhas novas:
  - `V-122 | Conta do Elton, só com a Financinhas › Definições › O que uso na app | Voltar a marcar "NexSeed" | Abre um arranque curto da NexSeed, só com o que falta; no fim volta à NexSeed, sem repetir o nome da família nem as crianças (I-45)`
  - `V-123 | Convidar um adulto novo e abrir o convite com essa conta | Aceitar o convite | Aparece "O que querem usar?" (as duas já marcadas, porque a família tem a Financinhas); a escolha abre o espaço certo (I-45)`
- Topo do Doc: "Última atualização" → 5 de dezembro de 2026.

#### NexSeed | Backlog (5 dez, I-45 fase 4)
- **I-45** (secção E11, fica na E11), coluna Estado, acrescentar: `Fase 4 publicada a 5 dez: o email do plano e o lembrete de domingo só vão para os adultos que usam a NexSeed; a exportação de dados inclui as escolhas de espaço. V-124`
- Tabela "Para testar", linha nova: `V-124 | Planeador › Enviar por email (conta da Andrea, só NexSeed), com o Elton só na Financinhas | Enviar o plano da semana | O email chega à Andrea e não ao Elton (I-45)`

#### NexSeed | Backlog (5 dez, I-45 fase 5)
- **I-45** (secção E11), coluna Estado, acrescentar: `Fase 5 publicada a 5 dez: manual separado por espaço e entrada "Como escolher o que vejo na app"; Definições sem os cartões da NexSeed para quem usa só a Financinhas; quem usa as duas vê a Financinhas no espaço dela. Relatório: docs/RELATORIO_ESPACOS_2026-12-05.md. V-125`. A linha fica na E11 até o Elton confirmar os testes V-119 a V-125; depois vai para ✅ FEITO.
- Tabela "Para testar", linha nova: `V-125 | Ajuda (conta do Elton, só Financinhas) | Abrir a Ajuda no menu da Financinhas | Só "Financinhas", "Como escolher o que vejo na app" e "Família, conta e privacidade"; nas Definições não aparecem o lembrete de domingo, a Tradição nem as preferências da Agenda (I-45)`

#### NexSeed | Backlog (5 dez, I-45 fecho)
- Linha nova na secção E8 · Técnica (por fazer, fica na secção técnica onde está o T-20): `T-21 | Teste automático da ajuda "i" no Rumo do ano falha de vez em quando ao fechar com Escape | Claude, 5 dez (I-45) | B/M | S | Por investigar. Já falhava antes do I-45; a 5 dez corrigido um defeito real do InfoTip e passou a falhar cerca de 1 em 3. Sem efeito conhecido nas famílias`

#### Testes NexSeed (5 dez, I-45)
- Na parte dos testes, uma caixa por linha, por esta ordem (texto igual ao da tabela "Para testar"): V-119, V-120, V-125, V-124, V-122, V-121, V-123. Ordem e contexto em `docs/RELATORIO_ESPACOS_2026-12-05.md`.

#### Sheet de proveniência (5 dez, I-45)
Uma linha por commit e merge, no topo. Colunas: Data · Commit · Autor · Descrição · IDs · Coautoria IA · Modelo · Sessão · Tipo · Link · Spec · Aprovado por · Data de aprovação. Em todas: Autor `Elton Malta (Claude Code)`, Coautoria IA `sim`, Modelo `Claude Opus 5.5`, Sessão `86efc238-cdb1-4e1a-82d6-0e57ec81a149`, Link `https://github.com/gmsr99/NextSeed/commit/<commit>`, Spec `I-45 (docs/specs/I-45_separacao_espacos.md)`. Nos merges, Aprovado por `Elton (pedido de 5 dez 2026 no chat: separar a navegação NexSeed / Financinhas, modo autónomo)` e Data de aprovação `2026-12-05`; nos commits, vazio.

| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `7077785c1f` | I-45: migração 047 (espaços por adulto, Financinhas por família), spec e plano | feat |
| 2026-12-05 | `f9b0966dd4` | Merge: migração 047 dos espaços (I-45, fase 1, parte 1) | merge |
| 2026-12-05 | `eb2f3fbef8` | I-45 fase 1: useSpaces, Definições "O que uso na app" e Financinhas só para quem a usa | feat |
| 2026-12-05 | `abb6269167` | Merge: I-45 fase 1 (dados, useSpaces, definições, pontes) | merge |
| 2026-12-05 | `c47b65dff5` | I-45 fase 2: espaço Financinhas com aspeto próprio, seletor, guardas e entrada no último espaço | feat |
| 2026-12-05 | `04c2cbf6ef` | Merge: I-45 fase 2 (layouts, guardas, entrada, seletor) | merge |
| 2026-12-05 | `6750a0cf9d` | Arranque com escolha, caminho só-Financinhas e escolha no convite (I-45 fase 3) | feat |
| 2026-12-05 | `dad0c1c0bf` | Merge: I-45 fase 3, arranque com escolha de espaços e convites | merge |
| 2026-12-05 | `edefabd02e` | Emails da NexSeed só para quem a usa; exportação com as escolhas (I-45 fase 4) | feat |
| 2026-12-05 | `84c2348610` | Merge: I-45 fase 4, emails e exportação | merge |
| 2026-12-05 | `1590532da3` | Manual por espaço, definições e espaço Financinhas para quem usa as duas (I-45 fase 5) | feat |
| 2026-12-05 | `57377bc5ab` | Merge: I-45 fase 5, manual por espaço, definições e polimento | merge |

O commit e o merge do relatório (ramo `feat/espacos-convite-relatorio`) entram na entrada seguinte, porque o hash só existe depois do merge.

#### NexSeed | Backlog (5 dez, P-46 fase 1)
- Linha nova na secção E3 · Rumo do ano (por fazer, fica na E3): `P-46 | Rumo do ano e Áreas de Aprendizagem num só separador "Rumo do ano": vistas Calendário e Áreas, faixa "Ritmo do ano", um painel por conteúdo | Elton, 5 dez, 01:54 (chat) | A/A | L | Fase 1 publicada a 5 dez: um só separador com as vistas Calendário e Áreas, seletor de criança partilhado, faixa "Ritmo do ano", uma só entrada no menu, caixa "O ano" do Início abre o Calendário; endereços antigos redirecionam. V-126, V-127`
- Tabela "Para testar", linhas novas:
  - `V-126 | Menu › Rumo do ano (conta da Andrea) | Passar entre "Calendário" e "Áreas" com outra criança escolhida; usar o "voltar" do browser | Uma só entrada no menu; a criança mantém-se; o "voltar" regressa à vista anterior; a faixa "Ritmo do ano" abre o detalhe (P-46)`
  - `V-127 | Início › caixa "O ano"; favorito antigo de nexseed.pt/learning-areas | Tocar na caixa; abrir o favorito | A caixa abre o Calendário; o favorito abre a vista Áreas, sem erro (P-46)`

#### Sheet de proveniência (5 dez, fecho do I-45)
Mesmas colunas e valores da entrada do I-45 acima:
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `d1d97163ef` | Convite com escolha de espaço; relatório da manhã (I-45, T-21) | test |
| 2026-12-05 | `50aa3ddbee` | Merge: I-45 fecho, teste do convite e relatório da manhã | merge |

#### NexSeed | Backlog (5 dez, P-46 fase 2)
- **P-46** (secção E3, fica na E3), coluna Estado, acrescentar: `Fase 2 publicada a 5 dez: um painel por conteúdo, o mesmo nas duas vistas, onde se muda o estado (vê-se logo na outra vista); um só caminho para gravar o estado; estados vazios sem culpa. V-128`
- Tabela "Para testar", linha nova: `V-128 | Rumo do ano › Áreas | Tocar num conteúdo, escolher "Em progresso"; passar ao Calendário › Por disciplina e tocar no mesmo conteúdo | O mesmo painel nas duas vistas, com o mesmo estado; depois repor o estado que tinha (P-46)`

#### Sheet de proveniência (5 dez, P-46 fase 1)
Colunas e valores como nas entradas do I-45, com Spec `P-46 (docs/specs/P-46_rumo_do_ano_unificado.md)` e, nos merges, Aprovado por `Elton (5 dez 2026, 01:54, no chat: juntar o Rumo do ano e as Áreas de Aprendizagem no separador "Rumo do ano", vistas Calendário e Áreas, faixa Ritmo do ano)`.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `0901d3b8a4` | Rumo do ano e Áreas de Aprendizagem num só separador (P-46 fase 1) | feat |
| 2026-12-05 | `922329e139` | Merge: P-46 fase 1, Rumo do ano num só separador | merge |

#### NexSeed | Backlog (5 dez, P-46 fase 3)
- **P-46** (secção E3), coluna Estado, acrescentar: `Fase 3 publicada a 5 dez: visita guiada do Rumo do ano, manual numa só secção (com "Onde estão as Áreas de Aprendizagem?"), ajudas "i", contador de aberturas (vista e origem). Relatório: docs/RELATORIO_RUMO_2026-12-05.md. V-129`. A linha fica na E3 até o Elton confirmar os testes V-126 a V-129; depois vai para ✅ FEITO.
- **T-21**: Estado → `Feito a 5 dez (P-46): a ajuda reabria depois do Escape quando o rato estava parado por cima; agora só reabre quando o rato sai e volta`; mover a linha para ✅ FEITO.
- Tabela "Para testar", linha nova: `V-129 | Rumo do ano pela primeira vez num dispositivo; Ajuda › "Onde estão as Áreas de Aprendizagem?" | Abrir o Rumo do ano; depois a entrada da ajuda e o link dela | Aparece a visita guiada; a entrada leva à vista Áreas (P-46)`

#### Testes NexSeed (5 dez, P-46)
- Na parte dos testes, uma caixa por linha, por esta ordem: V-126, V-127, V-128, V-129 (texto igual ao da tabela "Para testar"). Contexto em `docs/RELATORIO_RUMO_2026-12-05.md`.

#### Sheet de proveniência (5 dez, P-46 fase 2)
Colunas e valores como na entrada da fase 1 do P-46.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `357ec05a84` | Um painel por conteúdo e um só caminho para o estado (P-46 fase 2) | feat |
| 2026-12-05 | `34aa755368` | Merge: P-46 fase 2, painel por conteúdo e estado único | merge |

O commit e o merge da fase 3 entram na entrada seguinte (o hash só existe depois do merge).

#### Sheet de proveniência (5 dez, P-46 fase 3)
Colunas e valores como na entrada da fase 1 do P-46.
| Data | Commit | Descrição | Tipo |
|---|---|---|---|
| 2026-12-05 | `6d5e4d978b` | Visita guiada, manual, ajudas e contador do Rumo do ano (P-46 fase 3) | feat |
| 2026-12-05 | `cbd0c23564` | Merge: P-46 fase 3, visita, manual, ajudas e contador | merge |

#### NexSeed | Backlog (5 dez, I-45 correção do email de boas-vindas)
- **I-45** (secção E11), coluna Estado, acrescentar antes de "Relatório:": `Correção a 5 dez: o email de boas-vindas sai depois da escolha do arranque e fala da NexSeed, da Financinhas ou das duas, uma só vez.`; no fim, "V-119 a V-125" → "V-119 a V-125, V-130".
- Tabela "Para testar", linha nova: `V-130 | Email de boas-vindas (conta nova, com um email a que tenham acesso) | Criar conta e, no arranque, escolher só "Financinhas" | Chega "Bem-vindos à Financinhas", com o botão "Abrir a Financinhas" e sem falar do plano semanal; com "NexSeed" ou "As duas" chega o de sempre (nas duas, com um parágrafo da Financinhas). Sai só uma vez (I-45)`

#### Testes NexSeed (5 dez, I-45 email de boas-vindas)
- Na parte dos testes, uma caixa nova: V-130 (texto igual ao da tabela "Para testar").

O commit e o merge desta correção entram na entrada seguinte do Sheet de proveniência, com Spec `I-45 (docs/specs/I-45_separacao_espacos.md)` e Aprovado por `Elton (5 dez 2026, no chat: "O email de boas-vindas ainda fala da NexSeed a quem depois escolhe só a Financinhas. - corrige isto")`.

- **3 dez (aplicado pelo Elton, confirmado no chat a 3 dez):** todas as entregas de 3 dez (1 a 9, fim do dia e a decisão da cópia oculta): Backlog, Testes NexSeed, Missões do Gil e Sheet de proveniência (linha do selo). IDs: B-05, B-11, I-03a, I-08, P-24, P-35, P-36, P-37, P-39, P-41, P-42, P-43, P-44, P-45, R-15, R-16, R-17, T-02, T-03, T-04, T-13, T-16, T-17, T-18, T-19, T-20, V-68, V-69, V-70, V-71, V-100, V-101, V-103, V-104, V-105, V-106, V-107, V-108, V-109, V-110, V-111, V-112, V-113, V-114, V-115, V-116, V-117, V-118. No Doc do Backlog, os itens feitos ficaram na secção ✅ FEITO.


- **3 dez (sincronização pelo Claude com os conectores Google):** Sheet de proveniência: linhas `b22b4d2921` (merge do modo autónomo) e `395957bf52` (chore do modo autónomo), no topo.

Feito diretamente nos Docs pelo agente, antes do modo autónomo (registo para consulta):

- **3 dez:** Backlog: linhas T-16 e V-103 acrescentadas; I-08 com o convite da Tradição dado à F-01 e à família do Elton; T-15 publicado e B-11 com o site parado. Missões do Gil: convite da Tradição em "Feito"; secção 1 dada como feita; nota de 3 dez no B-11 (secção 6); lembrete de domingo corrigido e sessão no Mac em "Feito". Sheet: commits até `5b53d34ba6` (T-16).
- **2 dez:** Backlog: B-02, B-06, B-10, I-08, P-26, I-03a espelhados; linhas T-15 e V-102. Missões do Gil: missões de 1 dez passadas para "Feito". Sheet: commits de 1 e 2 dez.
