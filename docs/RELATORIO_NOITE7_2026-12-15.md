# Relatório da noite 7 · 14 a 15 de dezembro de 2026 · P-04 tempo por criança

Sessão `c516263e-65d1-4966-a00d-3edaa930f964`. Ramo `feat/p-04-tempo-por-crianca`. **Sem merge e sem a migração 060 na produção**, como pediste.

## Resumo para o Elton

**O que muda para as famílias (depois do teu OK)**
1. **Na ficha de cada criança**, há uma pergunta nova: "Quanto tempo de estudo por dia?". As respostas possíveis são "Cerca de 30 min", "Cerca de 1 h", "Cerca de 2 h", "3 h ou mais" ou "Não escolher (o plano de sempre)". Quem não escolhe fica com o plano de hoje, sem mudar nada.
2. **O plano segue essa escolha, criança a criança:**
   - 30 min: 2 atividades por dia, de cerca de 15 min;
   - 1 h: 3 atividades, como hoje;
   - 2 h: 4 atividades;
   - 3 h: 5 atividades.
   Os dias curtos ficam com metade. O ritual, o almoço, a Ver Mundo e a leitura em família não contam. O irmão que não escolheu fica igual.
3. **Em "A nossa semana"**, há uma opção nova: "No verão, menos tempo?". Vem desligada. Quando a família a liga, escolhe as datas (por omissão, de 15 jun a 15 set) e quanto quer reduzir, "Menos um terço" ou "Menos metade". Entre essas datas, cada criança tem menos atividades por dia, nunca menos de uma. O resumo da semana passa a dizê-lo.
4. **A IA recebe só o número de minutos** de cada atividade (por exemplo, "~15 min"). Nunca recebe o nome nem a escolha da família.

**Pré-visualização e PR**
- **Pré-visualização:** https://next-seed-a3hm6zozz-gmsr44s-projects.vercel.app (a do último commit muda a cada push; o link do ramo é `next-seed-git-feat-p-04-tempo-por-crianca-gmsr44s-projects.vercel.app`). Está pronta, mas **não te serve para testar o P-04**, por duas razões:
  - pede login na Vercel, e tu não tens acesso às pré-visualizações (Q-12);
  - usa a base de dados da produção, onde a 060 ainda não existe, por isso os campos novos ficam escondidos.
- **PR: não consegui abri-lo.** Neste Mac não há a ferramenta do GitHub e o agente não tem autorização para usar a credencial do git na API. O ramo está publicado; abre-se num clique em https://github.com/gmsr99/NextSeed/pull/new/feat/p-04-tempo-por-crianca, com o texto pronto na secção "Texto do PR", no fim deste relatório. Deixei o pedido ao Gil no SYNC (Missões do Gil).

**Como foi testado, já que a pré-visualização não serve**
- **No computador**, a app local contra a produção, com a conta de demonstração. Primeiro, como está hoje: os campos novos não aparecem e tudo funciona como antes. Depois, com as duas colunas simuladas no browser: a C1 com 30 min, a C2 sem escolha e o verão ligado. Gerei com a IA verdadeira, sem guardar, uma semana de julho e uma de janeiro:

  | Semana | C1 (2.º ano, 30 min) | C2 (pré-escolar, sem escolha) |
  |---|---|---|
  | 5 a 9 jul 2027 (verão, menos um terço) | 2 atividades por dia, "cerca de 15 min" | 2 por dia (eram 3), "cerca de 12 min" |
  | 4 a 8 jan 2027 | 2 atividades por dia, "cerca de 15 min" | as 3 de sempre e 1 "se houver tempo", "cerca de 12 min" |

  O pedido à IA levou "~15 min" e "~12 min" e nenhum nome. Nada ficou guardado (confirmei na base de dados). Há capturas em `docs/ux/noite7/`.
- **No CI**, com uma base de dados de teste que já tem a 060: o teste novo `e2e/local/tempo.spec.ts` grava os 30 min e o verão pela interface, recarrega e confirma que ficaram. Depois gera julho e janeiro e conta as atividades. **Passou** (CI verde em `f56ab1e1ff`).

**O que testar (depois do merge e da migração 060, em nexseed.pt, com a tua conta)**
- **V-206:** Crianças › Editar a criança do 2.º ano › "Quanto tempo de estudo por dia?" › "Cerca de 30 min" › Guardar. Ao abrir outra vez, aparece "Cerca de 30 min".
- **V-207:** Planeador › gerar a semana seguinte. Essa criança tem 2 atividades por dia, com "cerca de 15 min". A outra criança fica como sempre.
- **V-208:** A nossa semana › Ajustar a semana › ligar "No verão, menos tempo?". Só para testar, põe a data de início hoje e a de fim daqui a um mês, com "Menos um terço", e gera. A criança sem escolha passa de 3 para 2 atividades por dia. No fim, volta a pôr de 15 jun a 15 set, ou desliga.
- **V-209:** "3 h ou mais" numa criança dá 5 atividades por dia, todas a contar. Depois volta a "Não escolher": o plano de sempre.

**O que ficou por fazer, e porquê**
- **Merge e migração 060:** esperam pelo teu OK, como pediste.
- **PR aberto:** falta abri-lo; a explicação está acima.
- **Ver no browser, em nexseed.pt, a gravação verdadeira na base de dados:** só é possível depois da 060. Até lá, está coberta pelo teste do CI com a base de teste.
- **P-17 (blocos com horas sugeridas):** depende do P-04 e fica para depois do teu OK.

**Os dois pedidos de OK**
- **(a) Merge do PR para o `main`.** É seguro mesmo antes da 060: sem as colunas, os campos novos não aparecem e a app fica igual. Confirmei-o no browser.
- **(b) Aplicar a migração 060 na produção.** É aditiva: acrescenta duas colunas vazias e não mexe em nenhum dado. O ensaio dentro de `begin; … rollback;` foi feito na produção a 15 dez:
  - dentro da transação, as duas colunas e a regra dos valores (CHECK) existiam, com 0 linhas preenchidas;
  - depois do rollback, a produção ficou sem nada.

  A ordem não importa. **Recomendo (b) antes de (a)**, para os campos aparecerem logo a seguir ao merge.

Basta escreveres no chat, por exemplo: "OK merge do P-04" e "OK aplicar a 060".

---

## a) Passo 0 · arranque

- **Main e produção:**
  - o CI do `main` estava verde em `5098bb6d33`, e a produção era essa versão (API pública do GitHub);
  - o token do Supabase respondeu 200;
  - o **token da Vercel respondeu 403**. Não bloqueou nada, porque os deploys se veem pelo GitHub. Ficou registado para o Gil.
- **IDs livres:** a migração 060 e os testes V-206 em diante estavam livres no `TESTES.md`, no `RESOLVIDO.md` e no SYNC. Usei a V-206 à V-209.

## b) Tarefa 1 · cópia local do esquema (só leitura)

- Corri `npm run db:snapshot` e `npm run db:types` com o token da Keychain, sem o escrever em lado nenhum. Commit `8af1ae73b7`.
- **O diff só tem o que vem das migrações 057 a 059:**
  - 8 tabelas: `referral_codes` e as 7 `crm_*`;
  - as colunas `families.signup_source` e `app_config.team_mfa_required`;
  - 27 funções, 9 gatilhos, 11 índices e as políticas, incluindo as 22 que a 058 cria num ciclo;
  - a função `is_team_admin()` com a regra dos dois passos (059).
  - Não foi removido nada, e **não há diferenças fora das 057 a 059**, por isso nada a ligar ao T-05.
- **Achado (ligado ao T-05):** com o snapshot novo, `npm run db:test -- supabase/migrations/060_tempo_por_crianca.sql`, só com a 060, falha no teste `190_crm`.
  - Não é da 060: o snapshot guarda só a estrutura, não as linhas de configuração que a 058 semeia (os prazos em `crm_lists`). Sem elas, `crm_prazo()` devolve 0 e a pausa "para daqui a 3 meses" fica para hoje.
  - No CI não acontece, porque o CI aplica todas as migrações desde a 043. Com essa lista mais a 060, passam todos.
  - **Correção proposta, pequena:** o `snapshot.mjs` passa a juntar as linhas de configuração das tabelas `crm_lists` e `app_config`, que não têm dados de famílias.

## c) A missão · o que foi feito

| Parte | Onde |
|---|---|
| Migração 060 (idempotente, com `if not exists`, sem tabelas novas nem políticas novas) | `supabase/migrations/060_tempo_por_crianca.sql`; reversão em `supabase/rollback/060_tempo_por_crianca.sql` (apaga as escolhas: só com OK e backup) |
| Teste de base de dados | `supabase/tests/200_tempo_por_crianca.test.sql`: a família grava as suas escolhas; outra família não lê nem altera; a equipa não lê nem altera; o anónimo não lê; o CHECK recusa 45; ao apagar a família, as escolhas vão com ela |
| Regras do plano | `src/lib/essentialPlan.ts`: `childDailyMinutes`, `blocksPerDay`, `activityMinutes`, `childTimeLimits`, `applyChildTime`, `keepOnShortDay`, `coreForChildTime` |
| Verão | `src/lib/familyRoutine.ts`: `normalizeSummer` (formato inválido = ignorado), `summerFactor` (datas inclusive; um intervalo que passa o fim do ano também funciona), resumo da semana |
| Gerador | `src/lib/planGenerator.ts` (sem IA) e `src/lib/geminiPlanner.ts` (com IA): o mesmo esqueleto, com um 5.º bloco marcado como extra que só fica para quem escolheu 3 h. O pedido leva o "~N min" de cada criança, e a regeneração de uma atividade também |
| Interface | Ficha da criança (`src/pages/Children.tsx`); "A nossa semana" (`src/components/FamilyRoutineCard.tsx`). A duração mostrada no plano, no horário, na folha e no guia segue a mesma regra |
| Funcionar sem a 060 | `useChildren`/`useFamilyRoutine` leem e gravam sem as colunas quando elas não existem; os campos só aparecem quando as colunas existem |
| Dados de crianças (doc 04) | À IA vai só o número de minutos (há um teste que procura nomes e as palavras `daily_minutes`, `summer` e "verão" no pedido). O export já leva as colunas (`select *` nas tabelas de sempre), também com teste. Entrada para o doc 04 no SYNC |

## d) Decisões tomadas sozinho (para confirmares)

1. **A leitura em família não conta como atividade da criança.** "30 min → no máximo 2 atividades por dia" quer dizer 2 além da leitura dos 3 dias por semana. É da família e é o que fica numa semana difícil (P-28). Se preferires que conte, é uma linha a mudar.
2. **"Cerca de 1 h" é igual a não escolher:** os mesmos blocos e os mesmos minutos pela idade. Assim, quem escolhe 1 h não vê nenhuma mudança.
3. **Minutos de cada atividade com escolha:** o tempo do dia dividido pelos blocos (30 min → 15, 2 h → 30, 3 h → 35), mas nunca mais do dobro do tempo de atenção da idade. Com 2 h ou 3 h, uma criança do pré-escolar fica com 24 min por atividade, e não 30 ou 35.
4. **O 5.º bloco (3 h)** fica às 15:30–16:00: Expressão à segunda e à quinta, Inglês à terça e à quarta; no pré-escolar, Expressão.
5. **Dia curto com escolha:** metade dos blocos, arredondada para cima, pela ordem do dia. Com 3 h, um dia curto tem 3 blocos (o 3.º às 11:05). Sem escolha, o dia curto fica como hoje.
6. **O verão vale para todas as crianças da família**, também para quem não escolheu minutos: com menos um terço, 3 → 2. Não mexe nos dias livres nem nos dias de Ver Mundo o dia todo.
7. **As datas do verão guardam-se sem ano** (repetem-se todos os anos). O campo de data mostra o ano corrente, e o texto diz "Repete-se todos os anos". Também serve para o inverno (por exemplo, de 15 nov a 15 fev), porque o intervalo pode passar o fim do ano.
8. **Os blocos de quem tem tempo próprio contam todos** (não ficam "se houver tempo"): quem escolhe 2 h quer a tarde a contar.

## e) Testes

- **Unitários: 942 a passar (eram 887), 0 falhas.** Typecheck com 0 erros. Lint com 0 erros e os mesmos 28 avisos de antes. O build passa.
  - Regressão "sem escolha = igual": 36 referências gravadas com o gerador de antes do P-04 (commit `877173b20d`, antes de mexer no código). Cobrem o plano sem IA, o pedido à IA e os blocos, em 3 famílias e 4 semanas. Continuam iguais.
  - Novos (29 testes): 30 min → no máximo 2 por dia; 3 h → 5; 2 h → 4; o irmão sem escolha fica igual; 1 h = sem escolha; fronteiras do verão (14 jun fora e 15 jun dentro; 15 set dentro e 16 set fora); dia curto + verão; 6 formatos de summer inválidos ignorados; o pedido à IA com os minutos certos por criança e sem nomes; julho com menos blocos do que janeiro.
- **Base de dados, como no CI:** a lista de migrações desde a 043, a 060, a reversão (duas vezes), a confirmação de que a reversão tirou as colunas e a 060 outra vez (duas vezes): **todos os testes passam**, incluindo o 200. Só com a 060, falha o 190, pela razão da secção b.
- **CI do ramo: verde em `f56ab1e1ff`** (testes, segurança e e2e-equipa). No e2e-equipa passaram 31, entre eles os 3 do P-04 com a base de teste que já tem a 060: gravar os 30 min e o verão pela interface e relê-los; julho com C1 = 2 e C2 = 2; janeiro com C1 = 2 e C2 = 3 + 1 "se houver tempo"; o pedido com "~15 min" e "~12 min" e sem nomes. A primeira volta falhou num pormenor do próprio teste (o resumo do verão aparece em dois sítios da página), já depois de a gravação ter passado; foi corrigido em `f56ab1e1ff`.
- **Browser:** ver o Resumo. O que não ficou visto no browser contra a produção: a gravação verdadeira das colunas (só existe depois da 060). Está coberta pelo e2e local do CI e pelo teste 200.

## f) Texto do PR

Título: `P-04: tempo de estudo por criança e verão com menos tempo`

> Implementa `docs/specs/P-04_minutos_inverno_verao.md`.
>
> - Migração 060 (aditiva, idempotente): `children.daily_minutes` (30/60/120/180, CHECK) e `family_week_routines.summer` (jsonb). Sem tabelas nem políticas novas; teste 200; reversão em `supabase/rollback/`. **Não aplicada na produção**: espera pelo OK do Elton.
> - Gerador (com e sem IA): blocos por dia por criança (2/3/4/5), dias curtos a metade, verão pelo fator (arredondando para cima, mínimo 1); blocos fixos, Ver Mundo e leitura em família não contam. O pedido à IA leva "~N min" por criança e mais nada.
> - Ficha da criança e "A nossa semana" com os campos novos, escondidos enquanto a 060 não existir.
> - Sem escolha e sem verão, o plano e o pedido à IA são iguais à referência gravada antes (36 referências).
> - Snapshot do esquema e tipos atualizados da produção (057 a 059).
>
> Relatório: `docs/RELATORIO_NOITE7_2026-12-15.md`. Testes para o Elton: V-206 a V-209.
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

## g) Proveniência

Os commits do ramo estão no SYNC (entrada "Noite 7"), com Spec P-04. O "Aprovado por" do merge fica para quando deres o OK.

## 7b · 060 aplicada

- **Hora:** 15 dez 2026, 01:15, a partir do `main` (`7605b6b`, merge do PR #2, CI verde, nexseed.pt já com o P-04).
- **Ensaio** (begin…rollback): dentro da transação, 2 colunas e o check; depois, 0 colunas. Correu bem.
- **Verificação (só leitura):** `children.daily_minutes` com o check (30, 60, 120, 180), `family_week_routines.summer`, RLS ligada e políticas iguais às de antes; 0 linhas preenchidas. Snapshot e tipos no ramo `chore/snapshot-060` (só mudam estas colunas e o check).
- **V-206 passou:** C1 em "Cerca de 30 min", guardado e relido; C2 em "Não escolher". No fim, C1 reposta em "Não escolher".
- **V-207 passou** (semana de 14 a 18 dez, a que o Planeador abriu; nada guardado): C1 com 2 atividades por dia, cerca de 15 min, nenhuma "se houver tempo"; C2 com o plano de sempre (3 por dia, 1 "se houver tempo", cerca de 12 min); o pedido à IA com "~15" e "~12" min e sem nomes.
