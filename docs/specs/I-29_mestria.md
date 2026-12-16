# I-29 · Missões do Mundo com mestria (versão completa)

Noite 9 (16 dez 2026). Ramo `feat/i-29-missoes-mestria`. Decisões D-027 e D-028. Spec de origem: `claude/CRI_02_Missoes_sem_premios.md` (base de conhecimento do projeto, não está no repositório). Migração **061** (a 042, reservada em novembro, deixou de servir porque as migrações seguiram a numeração).

## Problema
A versão mínima (29 nov) tirou a troca de pontos por prémios, e a ponte (29 nov) repôs o caminho de títulos, a subir com missões diferentes feitas. Mas o título continua a subir com cliques ("concluir"), e não com o que a criança aprendeu a fazer. A D-027 pede um jogo com recompensas ligadas ao crescimento real.

## O que já estava publicado (não se desfaz)
- Sem pontos, níveis por pontos, separador Recompensas nem "+N pontos"; painel "O caminho de [nome]"; nota única; Manual reescrito.
- Ponte: títulos Explorador do Espaço → Construtor do Mundo, "Chegaste a…" no fim da missão.

## Proposta (o que foi feito)
1. **Passos de mestria** por missão e por criança: 1 Com ajuda · 2 Com uma dica · 3 Sozinho · 4 Ensino alguém. O passo só sobe com **"Vi isto"** do adulto, um de cada vez, com data e nota opcional (até 280 caracteres). Nunca desce. Concluir uma missão não sobe o passo.
2. **Desbloqueio:** ao chegar ao 3, a app sugere a próxima missão da mesma qualidade, na faixa etária igual ou seguinte do catálogo (`src/lib/worldMissionsContent.ts`).
3. **Jardim das 8 qualidades:** cada missão no passo 3 ou 4 é uma planta (🌿 sozinho, 🌳 ensina) na qualidade dela. Sem números, percentagens nem comparação. No painel "O caminho de…" e em **"Mostrar à criança"** (`/missoes/jardim`, uma criança de cada vez).
4. **Títulos por mestria:** os mesmos quatro títulos, agora pelas missões no passo 3 ou mais (0, 2, 4 e 7). Ao chegar ao 3 ou ao 4: momento de celebrar sugerido ao adulto ("Lembras-te de quando precisavas de ajuda para isto?") e "Guardar como Marco".
5. **Dados antigos:** as missões já concluídas começam no passo 1, sem observações inventadas (nenhuma linha é criada; o passo 1 deduz-se de `mission_completions`). `points_earned` deixa de ser lido e escrito. `mission_rewards` e `reward_redemptions` ficam como estão.
6. **Base de dados (061, aditiva):** `mission_mastery` (passo atual) e `mission_mastery_events` (cada "Vi isto"), RLS por família, reversão, db:test, matriz de RLS, export e cascata.
7. **Sem a migração:** a página fica exatamente como a ponte, sem erros (tabela em falta = PGRST205/42P01 → `available: false`).

## Onde está
| Parte | Ficheiro |
|---|---|
| Regras (passos, desbloqueio, jardim, títulos, Marco) | `src/lib/missionMastery.ts` |
| Leitura e "Vi isto" | `src/hooks/useMissionMastery.ts` |
| Janela "Vi isto" e celebração | `src/components/missions/MasteryDialog.tsx` |
| Jardim | `src/components/missions/QualityGarden.tsx` |
| Mostrar à criança | `src/pages/ChildGarden.tsx` (rota `/missoes/jardim`) |
| Página | `src/pages/WorldMissions.tsx`, `src/components/ReflectionDialog.tsx`, `src/hooks/useWorldMissions.ts` |
| BD | `supabase/migrations/061_missoes_mestria.sql`, `supabase/rollback/061_missoes_mestria.sql`, `supabase/tests/210_missoes_mestria.test.sql` |
| Manual | `src/content/manual/index.tsx` (entrada "Missões do Mundo") |

## Regras na base de dados
- A app só faz `insert` em `mission_mastery_events`. Um gatilho `AFTER INSERT` (depois da RLS, `security definer`, `search_path` fixo, sem `execute` para ninguém) aceita só o passo seguinte ao atual (o atual é o guardado; senão 1 se a missão foi concluída; senão 0) e escreve `mission_mastery`. Um salto, uma descida ou um passo acima de 4 dão erro.
- Sem `update` nem `delete` pela app. A RLS exige `family_id = my_family_id()` e uma criança da própria família. A equipa não lê.
- Tudo cai com a criança ou com a família (`on delete cascade`) e entra no export (`fam(...)` em `exportTables.ts`).

## Decisões tomadas sozinho (para o Elton confirmar)
1. **A qualidade de uma missão é a primeira do catálogo** (onde nasce a planta). A próxima missão sugerida é uma que *tenha* essa qualidade (não só como primeira), porque com a regra estrita a "Preparar a Mesa" não teria nenhuma sugestão na faixa igual ou seguinte. Ordem: mesma faixa, depois as que têm a qualidade como principal, depois a ordem do catálogo.
2. **"Vi isto" numa missão nunca feita** regista o passo 1 (Com ajuda): o adulto viu a criança fazê-la com ajuda.
3. **Os títulos podem "descer" à vista na mudança:** quem chegou a Guardião pela ponte (missões feitas) volta a Explorador até haver missões no Sozinho. É o que a missão pede (títulos por mestria, nunca por cliques). Para suavizar, há uma nota única: "As missões já feitas começam em 'Com ajuda'…". Alternativa, se o Elton preferir: guardar o título da ponte como mínimo.
4. **Sem "desfazer" um "Vi isto"** (nunca desce, e a base de dados não deixa apagar). Para evitar toques por engano, "Vi isto" abre uma janela com "Agora não" e "Vi isto". Uma correção fica, por agora, pelo apagamento da criança ou da conta, ou por pedido à equipa (ver doc 04: direito de retificação).
5. **O Marco** vai para `child_milestones` (categoria "Aprendizagem"), com o título `Missões do Mundo: "<missão>", já sem ajuda` (ou "já a ensinar alguém"). Não leva a nota do adulto, e é neutro quanto ao género. Os Marcos podem entrar no portefólio, por escolha do adulto, como hoje.
6. **A nota tem até 280 caracteres**, e o aviso diz que fica só para a família e não vai para a IA.
7. **"Mostrar à criança" das Missões** é uma página própria (`/missoes/jardim`), aberta a partir do painel "O caminho de…", em vez de entrar na semana da criança (`/semana-da-crianca`), que só abre quando há plano.
8. **No fim de uma missão** (com a 061), em vez de "Chegaste a…" aparece "Quando virem a criança fazer esta missão com menos ajuda, toquem em 'Vi isto'". Concluir já não muda o título.
9. **Os tipos** (`database.types.ts`) foram acrescentados à mão; depois de aplicar a 061, `npm run db:types` volta a gerá-los.
10. **Merge e migração devem ir juntos:** sem a 061, a app funciona como a ponte, mas o Manual já descreve os passos.

## Critérios de aceitação (todos verificados)
- "Vi isto" sobe um passo e só um; nunca desce; concluir não sobe (unitários e db:test).
- Desbloqueio no 3; jardim sem números; títulos por mestria e não por cliques (unitários, e2e).
- Sem tabelas = como hoje (unitário e browser contra a produção).
- C1 sobe "Preparar a Mesa" até ao Sozinho; aparece a próxima missão e uma planta; C2 fica igual (e2e local no CI; browser com as tabelas simuladas).

## Riscos e RGPD
Observações do adulto sobre o que a criança já faz sozinha são **dados de desenvolvimento de menores**. Entrada para o doc 04 e para a Política de Privacidade em `docs/SYNC_GOOGLE_DOCS.md`. **A migração não vai para a produção sem o doc 04 atualizado e o OK do Elton.** Nada disto vai ao Gemini (não há IA nesta missão).

## Esforço
M–L. Testes V-215 a V-219.
