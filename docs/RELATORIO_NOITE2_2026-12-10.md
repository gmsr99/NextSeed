# Relatório da noite 2 · 9 para 10 de dezembro de 2026

## Resumo para o Elton

1. As três missões estão publicadas em nexseed.pt: feedback da Financinhas (I-53), "Para ti" pronto a crescer (I-54) e Fórum fase B (I-47). O Fórum **continua fechado** às famílias.
2. Os pendentes da noite 1 ficaram feitos: testei tudo com uma conta só da Financinhas, apagar uma conta com subscrição está coberto por testes, e o Safari passou a ser testado no GitHub (já verde).
3. Na Financinhas, os adultos passam a receber inquéritos curtos: depois da aula (1 em cada 2), quando uma aula fica por dar 7 dias, à 4.ª sessão e no fim. **No máximo um inquérito por semana por adulto**, contando com os da NexSeed e o do programa.
4. Tens uma página nova da equipa, "Feedback da Financinhas", com o uso por idade e as respostas. A spec explica como ler os números (ex.: mais de 1 em 3 a dizer que o NotebookLM deu trabalho → tirar esse passo).
5. No "Para ti", acrescentar textos passa a ser só escrever: tudo entra como "Rascunho" (só a equipa vê) e só aparece às famílias depois de "revisto". Há uma Caixa de ferramentas por tema e 5 percursos novos à espera de leituras. Guia de escrita: `docs/conteudos/para-ti-guia.md`.
6. Mudei uma frase revista: na leitura "Pedir ajuda é parte do plano", as duas últimas frases da ideia passaram a uma (o sentido é o mesmo). Diz-me se preferes o texto antigo.
7. No Fórum há pesquisa (sem acentos), "Já se falou disto?", o aviso quando se escreve o nome de um filho (com "Trocar pela idade"), novidades no Início e no email de domingo, e filtro de região e concelho em Perto de nós.
8. **A sementeira do Fórum está pronta.** Já tens um perfil de equipa no Fórum, por isso pode correr quando quiseres: o comando está em c).
9. Os testes para ti estão em d) (V-165 a V-171).
10. Ficou por fazer: chamar o email de domingo ao vivo (enviaria um email; foi travado) e os testes do Fórum com duas contas (tu e a Andrea).

---

## a) O que foi feito, por ID

### Pendentes da noite 1
- **Só Financinhas** (`e2e/so-financinhas.spec.ts`): com a conta de demonstração em "só Financinhas", uma família não vê Planos, Programa nem Agenda na Google, e nada parte (sem erros na página); à equipa, Planos e Programa abrem no espaço dela; a conta é reposta no fim.
- **Apagar a conta com subscrição** (`supabase/functions/_shared/accountDeletion.ts`, 9 testes com o Stripe simulado): subscrição ativa → cancelada antes de apagar; Stripe com erro, sem rede ou sem chave → **não se apaga nada** e a pessoa lê "Não conseguimos cancelar a subscrição, por isso não apagámos nada…" (502). A função ficou também sem os 6 erros de tipos antigos.
- **Safari**: job `e2e-webkit` no GitHub (Linux), contra nexseed.pt. Corre o teste público (login, aviso de cookies, páginas protegidas, Política) e, com os segredos `E2E_EMAIL`/`E2E_PASSWORD`, os essenciais com login. **Verde** desde o merge `812cfe9`. No CI, os erros dos testes aparecem como anotações públicas.
- **Vercel 403**: publicações confirmadas pelos ficheiros servidos em nexseed.pt (as páginas novas estão lá).
- Achado de caminho: `e2e/espacos.spec.ts` estava desatualizado desde o I-48 (procurava a Financinhas na barra lateral); corrigido para o interruptor do topo.

### I-53 · Feedback da Financinhas
- Spec com o plano de pesquisa (P1 a P8) e "como ler os resultados": `docs/specs/I-53.md`.
- Migração 053 (própria da Financinhas): `fin_feedback_responses` (com o escalão e a sessão, nunca a idade nem o nome; estrutura validada na BD), `fin_feedback_state`, `fin_lesson_discards` (contador sem família), `my_last_survey_at`, `fin_note_discard`, `fin_usage_metrics` (só a equipa).
- Instrumentos I1 a I4 só com dados em `src/lib/financinhas/feedback/instruments.ts` (teste garante que não importam nada da NexSeed, D-030); mostrados pela página que hospeda o espaço (`FinFeedbackHost`).
- Limite semanal aplicado também aos pulsos A, B e C da NexSeed. O cartão do programa de arranque aparece sempre.
- Página `/equipa/financinhas`: uso por escalão e por modo, respostas por inquérito e escalão (percentagens só a partir de 5 respostas), CSV sem nomes nem emails.

### I-54 · "Para ti": arquitetura para crescer
- Conteúdo em `src/content/para-ti/` com os mesmos ids (teste com a lista dos 12 ids publicados e das 8 palavras).
- Rascunho/revisto em palavras, percursos e leituras; etiqueta "Rascunho" para a equipa.
- Modelo de leitura com teste (campos, 2–3 frases, até 3 passos, autor e obra; palavras proibidas). Etiquetas fechadas (7) e **Caixa de ferramentas**.
- Calendário das palavras por semana; teste para as 52 semanas de 2027. As 8 palavras atuais saem nas mesmas semanas de antes.
- 5 percursos novos em rascunho (`docs/conteudos/para-ti-lote-2.md` não existe: ficaram os esqueletos). Guia de escrita.

### I-47 fase B · Fórum: encontrar e proteger
- Migração 054: pesquisa em português sem acentos (GIN), `forum_search` com paginação, `forum_similar`, `forum_unread_count_for`.
- Aviso do nome da criança (só no browser), novidades no Início e no email de domingo, filtro de região e concelho, concelho opcional ao abrir conversa.
- Textos revistos contra a spec: "Área Metropolitana de Lisboa", "socialização" no Dia a dia, "Boas-vindas ao Fórum" (neutro). Regras e espaços estavam coerentes.
- Os testes de BD passam a correr em UTF-8, como a produção (sem isso, "férias" partia-se em "f" + "rias").

## b) Migrações aplicadas e edge functions publicadas

Todas a partir do `main`, ensaiadas em `begin; … rollback;` e aplicadas em `begin; … commit;`, depois de `npm run db:test` (duas vezes e com reversão). Depois: `db:snapshot` e `db:types`.

| Migração | Aplicada | Verificado na produção |
|---|---|---|
| 053 feedback da Financinhas | 9 dez | RLS nas 3 tabelas, políticas por operação, sem DELETE pelo browser, anon sem acesso, funções com `search_path` fixo e sem EXECUTE para anon |
| 054 pesquisa do Fórum | 9 dez | extensões `unaccent` e `pg_trgm`, "Férias de Verão" → `'fer' 'vera'` (sem acentos), `forum_search` sem acesso para anon, `forum_unread_count_for` só service role, Fórum fechado |

| Edge function | Publicada | Nota |
|---|---|---|
| `delete-family-account` | 9 dez | ordem nova com o Stripe; sem login → 401 |
| `export-family-data` | 9 dez | inclui `fin_feedback_responses` (da família) e `fin_feedback_state` (do adulto) |
| `send-sunday-reminder` | 9 dez | linha do Fórum; `deno check` limpo; **não chamada ao vivo** (enviaria um email) |

Dados de teste (aula "[e2e] aula de teste", estado e respostas) apagados no fim de cada teste: produção com 0 respostas e 0 estados.

## c) Bloqueado ou a meio, e quem desbloqueia

| O quê | Motivo | Quem |
|---|---|---|
| Sementeira do Fórum | Insere dados na produção: não a corri | Elton (comando abaixo) |
| Lembrete de domingo ao vivo | Chamá-lo envia um email; a ação foi travada | Elton (ou deixar o domingo correr: só há linha do Fórum para a equipa, com novidades) |
| Testes do Fórum com duas contas (responder, "Isto ajudou-me", assinalar, moderação) | Precisam de duas pessoas da equipa | Elton e Andrea (V-139, V-140) |
| e2e do Fórum com a conta da equipa | Não há credenciais de uma conta da equipa para testes; a de demonstração não deve passar a ser da equipa. Os fluxos de uma conta foram testados com o servidor simulado no browser; a RLS está nos testes de BD | Elton/Gil, se quiserem uma conta de teste da equipa |
| Essenciais com login no WebKit do CI | Faltam os segredos `E2E_EMAIL` e `E2E_PASSWORD` no GitHub (conta de demonstração) | Gil |
| Token da Vercel | 403 | Gil |
| Lote 2 do "Para ti" | Faltam os textos (o guia está pronto) | Elton (ou o Claude, para revisão do Elton) |

**Comando da sementeira** (no Mac, na pasta do repositório; insere as 9 conversas da equipa no Fórum, uma só vez; o Fórum continua fechado):
```
SBT=$(security find-generic-password -s nexseed-supabase-token -w); jq -Rs '{query: .}' < supabase/seeds/049_forum_sementeira.sql | curl -s -X POST https://api.supabase.com/v1/projects/lqznbdfgyeikeepxgeoo/database/query -H "Authorization: Bearer $SBT" -H "Content-Type: application/json" -d @-
```
Em alternativa: Supabase › SQL Editor, colar o ficheiro e correr. Depois, responder à conversa "Quem somos" (o texto diz "Começamos nós, aqui em baixo").

Situações-limite cobertas: só Financinhas e as duas; família sem aulas e sem crianças (inquéritos), membro convidado e responsável (RLS das tabelas novas nas quatro operações, mais anon, outra família e equipa); acentos, apóstrofos e emoji (respostas, pesquisa, aviso do nome); sem rede e sessão expirada (mensagens dos inquéritos); 375 px e computador; Chromium local e WebKit no CI (teste público).

## d) Testes para o Elton (para colar no Doc "Testes NexSeed")

- V-165 · Financinhas (com uma aula gerada e por dar há mais de 7 dias, e sem outro inquérito da app nos últimos 7 dias) · Abrir a Financinhas · Aparece "A aula desta semana ficou por dar? O que aconteceu?" com as 6 opções e "Agora não"; não volta a perguntar por essa aula; por baixo da caixa de texto: "Não escrevas nomes nem dados das crianças."
- V-166 · Menu › Equipa › Feedback da Financinhas · Abrir; escolher um inquérito e um escalão · Uso por escalão, respostas com contagens (percentagens só a partir de 5) e "Exportar CSV" sem nomes nem emails; numa conta de família não aparece
- V-167 · Para ti › Caixa de ferramentas (também no telemóvel) · Escolher "comunicação" e depois "limites" · Leituras desse tema, de todos os percursos, com o nome do percurso; os vistos de antes continuam marcados
- V-168 · Para ti (conta da equipa) · Abrir · 5 percursos novos com "Rascunho"; ao abrir um, "As leituras deste percurso estão a ser escritas."; numa conta de família não aparecem
- V-169 · Fórum · Procurar "ferias" (sem acento) · Aparecem as conversas sobre férias, com a palavra marcada, também quando só está numa resposta
- V-170 · Fórum › Abrir conversa · Título parecido com uma conversa existente; no texto, o primeiro nome de um filho · "Já se falou disto?" com até 3 conversas (publicar continua possível) e o aviso do nome, com "Trocar pela idade"
- V-171 · Fórum › Perto de nós · Escolher uma região e depois um concelho · Só as conversas dessa região ou concelho; "Limpar" mostra todas

## e) Registo de proveniência do código (linhas para o Sheet)

Coautoria IA: `Claude Opus 5.5`; sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`; Aprovado por `Elton (modo autónomo, decisão de 3 dez 2026)`; Data de aprovação `2026-12-09`. As linhas de cada commit estão em `docs/SYNC_GOOGLE_DOCS.md` (entradas da noite 2). Merges da noite:

| Data | Commit | Descrição | Spec |
|---|---|---|---|
| 2026-12-09 | `ac3bc7b` | Merge: pendentes da noite 1 | I-04, I-51, I-52 |
| 2026-12-09 | `70142e2` | Merge: I-53, feedback da Financinhas | I-53 |
| 2026-12-09 | `34dfeef` | Merge: I-53 no backlog, SYNC, estado e esquema (docs `2428534`) | I-53 |
| 2026-12-09 | `812cfe9` | Merge: I-54, Para ti pronto a crescer | I-54 |
| 2026-12-09 | `499480a` | Merge: I-47 fase B, Fórum: encontrar e proteger | I-47 fase B |

O commit deste relatório e do registo do I-54 e do I-47 fase B, e o seu merge, entram no SYNC seguinte.
