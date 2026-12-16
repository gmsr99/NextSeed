# Relatório da noite 9 · 16 a 17 de dezembro de 2026 · I-29 Missões do Mundo com mestria

Sessão `e82521d3-6673-492d-ab6c-117d3e942c49`. Um ramo publicado: `feat/i-29-missoes-mestria`. **Sem merge, sem migração na produção (nem o ensaio) e sem edge functions**, como pediste.

## Resumo para o Elton

**O que muda para as famílias (depois do teu OK, do merge e da migração)**

1. **Cada missão passa a ter quatro passos, por criança:** Com ajuda → Com uma dica → Sozinho → Ensino alguém. Aparecem em cada cartão da missão.
2. **O passo só sobe quando o adulto toca em "Vi isto"**, depois de ver a criança fazer. Sobe um passo de cada vez e nunca desce. O adulto pode juntar uma nota curta ("pôs os copos sem eu dizer nada"), que fica só na família e não vai para a IA.
3. **Concluir uma missão já não faz subir nada.** No fim da missão, a app lembra: "Quando virem a criança fazer esta missão com menos ajuda, toquem em 'Vi isto'".
4. **Quando a criança chega ao "Sozinho":**
   - a app sugere ao adulto um momento para celebrar: "Lembras-te de quando precisavas de ajuda para isto?";
   - sugere a próxima missão da mesma qualidade (por exemplo, depois de "Preparar a Mesa", vem "Guardar os Tesouros");
   - o adulto pode guardar o momento nos Marcos da criança, com um toque.
5. **O jardim das qualidades:** cada missão que a criança já faz sozinha é uma planta 🌿 (e uma árvore 🌳 quando já a ensina a alguém), numa das 8 qualidades (responsabilidade, autonomia…). Sem números, percentagens nem comparação entre irmãos.
6. **"Mostrar à criança":** o adulto abre o jardim no ecrã para o verem juntos, uma criança de cada vez. A criança continua sem conta.
7. **Os títulos** (Explorador do Espaço → Construtor do Mundo) passam a subir com as missões que a criança já faz sozinha, e não com missões concluídas.
8. **As missões já feitas começam em "Com ajuda".** Não se inventa nada: o adulto toca em "Vi isto" quando vir a criança fazer melhor. Uma nota única explica isto na página.

**O que fica igual**
- Continua sem pontos, prémios, saldo, sequências, "faltam N", notificações para a criança e comparação entre irmãos.
- Sem a migração, a página fica exatamente como está hoje (a ponte), sem erros.
- As tabelas antigas dos prémios ficam na base de dados, sem uso. Nada se apaga.

**O ramo**
- `feat/i-29-missoes-mestria`: CI verde em `0d4fe67` (testes, segurança e e2e-equipa, com os 2 testes novos das missões). O PR abre-se em https://github.com/gmsr99/NextSeed/pull/new/feat/i-29-missoes-mestria (o texto está na secção e).

**Capturas** (conta de demonstração, crianças C1 e C2, em `docs/ux/noite9/`)
- `01_sem_migracao_ponte.png`: a página sem a migração, igual à de hoje;
- `02_cartoes_com_passos.png` e `03_vi_isto.png`: os passos nos cartões e a janela "Vi isto";
- `04_sozinho_celebrar.png`: no Sozinho, o momento de celebrar, a próxima missão e o Marco;
- `05_caminho_com_jardim.png`: o jardim no "O caminho de C1";
- `06_c2_igual.png`: a C2 fica igual;
- `07_mostrar_a_crianca.png`: "O jardim de C1";
- `08` a `10`: no telemóvel (375 px).

**O que testar (depois do merge e da migração, em nexseed.pt, com a tua conta)**
- **V-215:** nas Missões, escolhe a criança do 2.º ano e, em "Preparar a Mesa", toca em "Vi isto". O passo sobe só um.
- **V-216:** continua até ao "Sozinho", com uma nota num dos passos. Aparecem o momento de celebrar e "Próxima missão sugerida: Guardar os Tesouros". Experimenta "Guardar como Marco".
- **V-217:** abre "O caminho de…". Há uma planta em Responsabilidade; a outra criança tem o jardim vazio.
- **V-218:** no telemóvel, "Mostrar à criança". Abre "O jardim de [nome]", uma criança de cada vez.
- **V-219:** conclui uma missão. O passo não sobe.

**As decisões que tomei sozinho (para confirmares)**
1. **A "qualidade" de uma missão é a primeira da lista dela** (é aí que nasce a planta). A próxima missão sugerida é uma que tenha essa qualidade, na mesma faixa de idade ou na seguinte. Com uma regra mais apertada, "Preparar a Mesa" não teria sugestão.
2. **"Vi isto" numa missão que nunca foi feita** regista o "Com ajuda".
3. **Os títulos podem descer à vista no dia da mudança.** Uma criança que chegou a Guardião da Casa por ter feito missões volta a Explorador, até haver missões no "Sozinho". É o que pediste (títulos por mestria, nunca por cliques), e a nota única explica. Se preferires, guardo o título que já tinha como mínimo.
4. **Não há "desfazer" um "Vi isto"**, porque o passo nunca desce. Para evitar toques por engano, o "Vi isto" abre primeiro uma janela com "Agora não". Uma correção, por agora, faz-se por pedido à equipa (ver a pergunta abaixo).
5. **O Marco** fica nos Marcos da criança, com o título `Missões do Mundo: "Preparar a Mesa", já sem ajuda`. Não leva a nota do adulto e não marca o género ("sozinho"/"sozinha").
6. **"Mostrar à criança" das Missões é uma página própria**, aberta a partir de "O caminho de…". Não entra na semana da criança, que só abre quando há plano.
7. **A nota tem até 280 caracteres**, com o aviso de que fica só na família e não vai para a IA.
8. **A migração é a 061** (a 042, reservada em novembro, já não servia, porque as migrações seguiram a numeração).
9. **O merge e a migração devem ir juntos.** Sem a migração a app funciona, mas o Manual já descreve os passos.

**Pergunta para ti (e para o jurista, no doc 04)**
- A família deve poder corrigir sozinha um "Vi isto" carregado por engano? Hoje não pode (direito de retificação: por pedido à equipa).

**Os pedidos de OK**
- **(a) Atualizar o doc 04 e a Política de Privacidade** com as entradas que deixei no `docs/SYNC_GOOGLE_DOCS.md` (secção "Noite 9"). **Sem isto, a migração não vai para a produção.**
- **(b) OK para o merge** do `feat/i-29-missoes-mestria`, **junto com a migração 061 na produção** e com a publicação da função `export-family-data` a partir do `main`, para a exportação de dados incluir as tabelas novas.

Basta escreveres no chat, por exemplo: "Doc 04 atualizado, OK merge e migração do I-29".

---

## a) Passo 0 · arranque
- Li o `CLAUDE.md`, o fim do SYNC, o relatório da noite 8 e a linha I-29 do backlog. A spec `claude/CRI_02_Missoes_sem_premios.md` está na base de conhecimento do projeto e não no repositório; segui o resumo da missão e a linha do backlog. Não havia `docs/specs/I-29*.md`; escrevi `docs/specs/I-29_mestria.md`.
- Parti do `main` atualizado (`7605b6b`). Os ramos do P-17 e do T-34 e o PR #3 ficaram como estavam.
- **IDs livres:** a migração 061 (a noite 8 não precisou dela) e os testes V-215 em diante. Os V-210 a V-214 estão no ramo do P-17.

## b) O que foi feito

| Parte | Onde |
|---|---|
| Regras (passos, desbloqueio, jardim, títulos, Marco) | `src/lib/missionMastery.ts` |
| Leitura e "Vi isto"; sem tabelas → como hoje | `src/hooks/useMissionMastery.ts` |
| Janela "Vi isto", celebração, próxima missão, Marco | `src/components/missions/MasteryDialog.tsx` |
| Jardim das 8 qualidades | `src/components/missions/QualityGarden.tsx` |
| Mostrar à criança (`/missoes/jardim`) | `src/pages/ChildGarden.tsx`, `src/App.tsx` |
| Página das Missões, fim da missão | `src/pages/WorldMissions.tsx`, `src/components/ReflectionDialog.tsx` |
| Sem `points_earned` | `src/hooks/useWorldMissions.ts` (deixou de ler e escrever; o motor de pontos antigo saiu) |
| Manual | `src/content/manual/index.tsx` ("Missões do Mundo") |
| Base de dados | `supabase/migrations/061_missoes_mestria.sql`, `supabase/rollback/061_missoes_mestria.sql`, `supabase/tests/210_missoes_mestria.test.sql`, `150_matriz_rls`, `exportTables.ts` |
| Tipos (à mão, até ao `db:types` depois da migração) | `src/lib/database.types.ts` |

**A migração 061, em poucas palavras:**
- cria duas tabelas: `mission_mastery` (o passo atual) e `mission_mastery_events` (cada "Vi isto", com data e nota);
- a app só pode acrescentar um "Vi isto". O passo atual é escrito pela própria base de dados, que só aceita o passo seguinte;
- sem alterar nem apagar pela app. Só a família lê; a equipa não lê;
- tudo é apagado com a criança ou com a conta, e entra no export.

## c) Testes

- **Unitários:** 955 a passar (eram 942, mais 13 do I-29), 0 falhas. Cobrem:
  - "Vi isto" sobe um passo e só um; nunca desce; concluir não sobe; dados antigos no passo 1;
  - o desbloqueio no 3 (faixa igual ou seguinte, mesma qualidade);
  - o jardim sem números; os títulos por mestria e não por cliques;
  - sem tabelas = como hoje (PGRST205 e 42P01 dão "indisponível"; outros erros não se escondem).
- **Typecheck** com 0 erros. **Lint** com 0 erros e os mesmos 28 avisos. **Build** passa.
- **db:test** (Postgres 17 local, 043 a 061, cada uma aplicada duas vezes): tudo verde, incluindo o teste novo `210_missoes_mestria`. Esse teste confirma:
  - os passos 1 → 2 → 3 → 4, com saltos e descidas recusados;
  - a app não consegue alterar nem apagar;
  - concluir não sobe; a C2 fica igual;
  - outra família e a equipa não leem nem escrevem;
  - tudo cai com a criança.
- **Os testes de guarda falham quando devem.** Tirei as tabelas da matriz, a cascata da criança e a linha do export, e os três testes falharam: a matriz ("há tabelas sem classe"), a cascata ("colunas sem on delete cascade") e o export. Depois repus tudo.
- **Reversão:** apliquei a 061, a reversão (duas vezes), confirmei que não ficou nada e voltei a aplicar a 061. Tudo verde.
- **e2e local** (`e2e/local/missoes.spec.ts`, Supabase local do CI, com a 061):
  - a C1 sobe "Preparar a Mesa" até ao Sozinho, com uma nota;
  - aparecem a celebração, "Guardar os Tesouros" e o Marco;
  - fica a planta em Responsabilidade, sem algarismos no jardim; a C2 fica igual;
  - "Mostrar à criança" funciona, e no telemóvel nada desliza para o lado.
  Neste Mac não há Docker: este teste corre no CI (job `e2e-equipa`).
- **No browser, local, com a conta de demonstração, contra a produção, sem guardar nada.** Todas as escritas foram intercetadas no browser; a lista está abaixo.
  1. **Sem a 061** (a produção, como está): a página fica como a ponte, sem "Vi isto" nem jardim, e sem erros. Os únicos avisos são os 404 esperados das tabelas que ainda não existem.
  2. **Com a 061 simulada no browser** (a simulação faz as mesmas regras do gatilho):
     - a C1 subiu "Preparar a Mesa" até ao Sozinho;
     - apareceram a celebração, "Guardar os Tesouros" e o Marco;
     - ficou a planta em Responsabilidade; a C2 ficou igual;
     - "Mostrar à criança" abriu "O jardim de C1";
     - 0 erros na consola.
  3. **Telemóvel (375 px):** o cartão, a janela "Vi isto" e o jardim cabem, sem deslizar para o lado.
  - **Escritas intercetadas (nenhuma chegou à produção):** `analytics_events`, `rpc/forum_can_use`, `user_spaces` (as da navegação normal) e os três "Vi isto" e o Marco, simulados.

## d) O que ficou por fazer, e porquê
- **O merge, a migração e a função `export-family-data`:** esperam pelo doc 04 e pelo teu OK (regra desta noite).
- **Corrigir um "Vi isto" por engano:** fica para a tua decisão (pergunta acima).
- **Conflitos previsíveis com o P-17 e o T-34:** a data de "Última atualização" no `BACKLOG.md` e as linhas novas do `TESTES.md` e do `estado_atual.md`. São de uma linha cada, e eu resolvo-os no merge.
- **Os componentes antigos dos prémios** (`src/components/missions/RewardsManager.tsx` e afins, `useMissionRewards`) continuam no código, sem uso, como as tabelas. Podem sair numa limpeza técnica (T-03).

## e) Texto do PR

Título: `I-29: Missões do Mundo com passos de mestria, jardim e títulos (migração 061)`

> Implementa `docs/specs/I-29_mestria.md` (D-027, D-028).
>
> - Passos de mestria por missão e criança (com ajuda, com uma dica, sozinho, ensino alguém), só com "Vi isto" do adulto: um de cada vez, nunca desce, nota opcional que nunca vai à IA. Concluir não sobe.
> - No Sozinho: celebração sugerida, próxima missão da mesma qualidade (faixa igual ou seguinte) e "Guardar como Marco".
> - Jardim das 8 qualidades no "O caminho de…" e em "Mostrar à criança" (`/missoes/jardim`), sem números nem comparação; títulos por mestria.
> - Migração 061 (`mission_mastery`, `mission_mastery_events`): RLS por família, gatilho que só aceita o passo seguinte, cascata, export, matriz de RLS, reversão, teste 210. **Aplicar só depois do doc 04 e do OK do Elton**, junto com a publicação de `export-family-data`.
> - Sem a 061, a página fica como a ponte de 29 nov. `points_earned` deixa de ser lido.
> - 13 testes unitários, e2e local `e2e/local/missoes.spec.ts`, Manual.
>
> Relatório: `docs/RELATORIO_NOITE9_2026-12-17.md`. Testes para o Elton: V-215 a V-219.
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

## f) Proveniência
Os commits estão no SYNC (entrada "Noite 9"), com Spec I-29. O "Aprovado por" fica para quando deres o OK.

## Resultado do CI
- **CI do ramo: verde em `0d4fe67`** (o código). Passaram os três jobs:
  - `testes`: typecheck, lint, unitários, build e db:test com as migrações 043 a 061;
  - `seguranca`;
  - `e2e-equipa`: **33 passaram**. Eram 31 no `main`, mais os 2 testes novos das missões, contra o Supabase local com a 061.
- O commit seguinte só traz documentação (este relatório, o backlog, os testes e o SYNC).
