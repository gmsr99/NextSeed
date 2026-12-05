# I-45 · Separar a navegação da NexSeed e da Financinhas

Pedido do Elton a 5 dez 2026 (modo autónomo). A spec FIN_13 do projeto claude.ai não está no repositório; esta spec segue a mensagem de 5 dez, que prevalece.

## Problema
Na mesma família, um adulto usa a NexSeed todos os dias e nunca a Financinhas; outro usa só a Financinhas. Hoje toda a gente vê tudo, e a app fica confusa. Três casos: a família não quer a Financinhas; um adulto quer só a Financinhas; um adulto quer as duas.

## Decisões (não reabrir)
- Separação de **navegação e visualização**, não de permissões: os dados são da família e a RLS por `my_family_id()` não muda.
- **Nível 1 · Família:** Financinhas ligada ou desligada para todos. Desligada: não aparece em menus, Início, plano, relatórios, PDF, emails nem manual. Desligar só esconde; voltar a ligar recupera tudo.
- **Nível 2 · Adulto:** cada adulto escolhe `nexseed`, `financinhas` ou os dois.
  - Só NexSeed: a app de hoje, sem referências à Financinhas.
  - Só Financinhas: entra em `/financinhas`, num espaço com aspeto próprio; rotas da NexSeed redirecionam com uma mensagem e um link para ativar a NexSeed.
  - Os dois: seletor de espaço no topo, lembra o último.
- **Comum:** conta, crianças, família e convites, definições, ajuda, privacidade, exportar, apagar conta.
- Tudo em nexseed.pt; um só registo.
- **D-030:** o núcleo `src/lib/financinhas` continua sem "NexSeed". O invólucro (layout, cabeça, seletor) vive em `src/components/spaces/`.

## Modelo de dados (migração 047, só acrescenta)
- `families.financinhas_enabled boolean not null default false`. Alterar só pela função `set_financinhas_enabled(boolean)` (SECURITY DEFINER, para a família de quem chama), porque a RLS de `families` só deixa o responsável escrever e a decisão é de qualquer adulto da família.
- Tabela nova `user_spaces (user_id pk, family_id, spaces text[], last_space, …)`.
  - **Porquê uma tabela e não colunas:** a ligação adulto ↔ família está em dois sítios (`families.user_id` para o responsável, `family_members` para os convidados). Uma linha por utilizador serve os dois sem duplicar.
  - CHECK: valores em (`nexseed`, `financinhas`), pelo menos um; `last_space` nulo ou um desses.
  - RLS: cada adulto lê os espaços da sua família e escreve só a sua linha.
- **Valores iniciais** (só na primeira aplicação; não reescreve escolhas):
  - famílias com dados `fin_*`, ou com algum adulto que abriu a Financinhas (`analytics_events`): ligada; os seus adultos ficam com `{nexseed, financinhas}`;
  - as outras: desligada; adultos com `{nexseed}`.
- **Sem linha em `user_spaces`** (conta nova, ou antes da migração): `nexseed` e, se a família tiver a Financinhas ligada, `financinhas`.
- **Antes da migração:** a família conta como ligada (era o comportamento de `FINANCINHAS_FOR_ALL = true`).

## Rotas
- **Financinhas:** `/financinhas`, `/financial-literacy` (redireciona).
- **Comuns:** `/settings`, `/children`, `/ajuda`, `/privacidade`, `/termos`, `/onboarding`, `/accept-invite`.
- **NexSeed:** todas as outras.

## Critérios de aceitação
- **A)** Família sem Financinhas: nenhuma referência à Financinhas em ecrãs, PDF ou emails.
- **B)** Adulto só NexSeed numa família com Financinhas: não a vê, e a família continua com ela.
- **C)** Adulto só Financinhas: entra em `/financinhas`, as rotas da NexSeed redirecionam e não recebe emails da NexSeed.
- **D)** Adulto com os dois: seletor, último espaço lembrado e pontes visíveis.
- **Onboarding:** três caminhos. O caminho só-Financinhas pede só as crianças (nome e ano).
- **Convite:** o convidado escolhe os espaços.
- **Desligar e ligar:** a Financinhas desliga e volta a ligar sem perder histórico.
- **Migração:** corre duas vezes sem erro.

## Riscos
- **Adulto só-Financinhas numa família que a desliga:** fica sem espaço. Mitigação: nesse caso vê a NexSeed, com um aviso.
- **Emails:** o lembrete de domingo ia só para o email do responsável; se este tivesse só a Financinhas, ninguém o recebia. Resolvido na revisão de 5 dez (ponto 3).
- **Vercel:** se não publicar (B-11), a separação não chega às famílias. Fica registado no relatório.

## Revisão de 5 dez (aprovada pelo Elton no chat: fechar as falhas do I-45 encontradas na revisão)
1. **Páginas da equipa** (`/admin/feedback`, `/agenda/triagem`): para quem está em `team_admins` são comuns e abrem em qualquer espaço, no invólucro do último espaço usado; para os outros continuam da NexSeed (e a página só abre à equipa). Regra única em `lib/spaces.ts` (`TEAM_ROUTES`, `routeSpace(pathname, { teamAdmin })`). No espaço Financinhas, a equipa tem uma entrada "Equipa" com as duas páginas.
2. **Crianças no espaço Financinhas:** só nome, data de nascimento e ano escolar, editar e eliminar. Os campos da NexSeed nunca se apagam: ficam escondidos e voltam no espaço NexSeed; editar no espaço Financinhas grava só os campos visíveis. O aviso de eliminar diz o que a base de dados apaga mesmo. O invólucro da página vem de `shellFor` (lib/spaces.ts) através de `useCurrentShell()`.
3. **Lembrete de domingo:** vai para o responsável e para os membros que usam a NexSeed (a mesma regra do email do plano), num só email por família e por domingo. Ninguém com a NexSeed: não envia, com o motivo registado.
4. **Ajuda e visitas no espaço Financinhas:** a ajuda das páginas comuns liga à secção da Financinhas ou à secção comum certa, nunca a "Como começar" da NexSeed; as visitas guiadas da NexSeed não arrancam no invólucro da Financinhas.
