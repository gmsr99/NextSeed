# NexSeed — instruções para o Claude

Lê este ficheiro no início de cada sessão. É a fonte das regras de trabalho neste repositório.

## De onde vem o trabalho
O que se implementa vem sempre do BACKLOG.md (espelho: Doc NexSeed | Backlog, na pasta 2. Produto da Drive), por esta ordem:
1) Missões desta semana;
2) Próximas missões, pela ordem em que estão;
3) Ideias sem data, só com decisão escrita do Elton.
Nada se implementa fora do backlog. Um pedido novo, mesmo vindo do chat, entra primeiro no BACKLOG.md com um ID e uma missão, e só depois se implementa.
O que fica feito e confirmado passa para o RESOLVIDO.md; os testes para o Elton vão para o TESTES.md.
Cada commit continua a entrar no Registo de proveniência (pasta 2. Produto › Proveniência do código), com quem aprovou.

## Modo autónomo (decisão do Elton, 3 dez 2026)
Esta secção prevalece sobre as regras abaixo que pedem OK antes de avançar. O agente avança sozinho até ao fim em tudo o que for reversível.

**Faz sem pedir:**
- Especificação de trabalho M ou L: guardar em `docs/specs/<ID>.md` e avançar sem esperar pelo OK.
- Merge para `main` quando build, testes e lint passam (e o comportamento foi testado no browser, se houver interface). Depois, confirmar que a produção atualizou. Linha no merge: `Aprovado: Elton (modo autónomo, decisão de 3 dez 2026)`, ou a frase do chat quando houve OK explícito.
- Migrações não destrutivas (criar tabelas ou colunas, `create or replace` de funções, políticas), depois de testadas numa transação desfeita (`begin; … rollback;`) na produção. Aplicar sempre a partir do `main`.
- Publicar edge functions a partir do `main`.

**Continua a precisar de OK explícito do Elton no chat, para aquela operação concreta:**
- Tudo o que apaga ou altera dados (`drop`, `delete`, `truncate`, apagar utilizadores, mudar dados de famílias), e só com backup recente.
- Apagar variáveis da Vercel, mudar domínios ou definições do projeto.
- Reescrever o histórico do `main`.

**Google Docs, Sheets e Drive:** o agente não os abre. Tudo o que devia ir para o Google Doc do backlog, para o Doc "Testes NexSeed", para o "Missões do Gil" ou para o Sheet de proveniência escreve-se em `docs/SYNC_GOOGLE_DOCS.md` (ver "Backlog: ficheiro e Google Doc"). O Elton aplica as alterações e diz no chat o que respondeu nos Docs.

## O produto em duas linhas
App web para famílias em ensino doméstico em Portugal: cruza o currículo oficial (DGE, pré-escolar ao 4.º ano) com os interesses de cada criança, gera o plano semanal e transforma o registo diário em portefólio e relatórios para entregar à escola. As duas âncoras são o **gerador de plano semanal** (a feature que decide o produto) e o **portefólio**.

A estratégia de negócio (preços, legal, marca, decisões D-NNN) vive na base de conhecimento do projeto Claude "NexSeed | DEV", **não neste repositório**. Os números de documento citados aqui (01 a 10) referem-se a essa base.

## Papéis
- **Elton**: produto e pesquisa. Testa, recolhe feedback das famílias, decide prioridades.
- **Claude**: gestor de produto e programador. Especifica, propõe a ordem, implementa.
- **Dono do repositório** (`gmsr99`): tem permissões de administração no GitHub e no Supabase.

## Stack
- React + TypeScript + Vite + Tailwind + shadcn/ui, TanStack Query, framer-motion, PWA (`vite-plugin-pwa`)
- Supabase: Postgres com RLS, Auth, Storage, Edge Functions (Deno) em `supabase/functions/`
- IA: Gemini 2.5 Flash, **só** através da edge function `generate-weekly-plan` (proxy autenticado). Nunca chamar o Gemini a partir do cliente.
- PDFs no browser com `@react-pdf/renderer` (`src/components/pdf/`)
- Deploy: Vercel → nexseed.pt. Push para `main` = produção. Cada branch tem pré-visualização.

## Comandos
```
npm ci            # instalar
npm run dev       # servidor local
npm run build     # build de produção (tem de passar)
npm test          # vitest (tem de passar)
npm run lint
npm run typecheck # 0 erros desde 3 dez (T-02): manter assim
npm run db:test -- supabase/migrations/0NN_x.sql   # migração + testes de RLS num Postgres 17 local
npm run e2e       # testes ponta a ponta (ver e2e/README.md)
```

**Testar migrações antes da produção (obrigatório):** `npm run db:test -- <migração>` arranca um Postgres 17 local (sem Docker), aplica `scripts/db-test/shim.sql` (o mínimo do Supabase) e `scripts/db-test/prod_schema.sql` (estrutura da produção, sem dados), depois a migração duas vezes (tem de ser idempotente) e os testes `supabase/tests/*.test.sql`. Testar também a reversão (`supabase/rollback/`). Depois de aplicar na produção: `npm run db:snapshot` e `npm run db:types` (com `SUPABASE_ACCESS_TOKEN` da Keychain).

**Conta de demonstração (família fictícia, crianças C1 e C2):** `teste.automatico@nexseed.pt`, password na Keychain (`nexseed-demo-password`). Usar para testes ponta a ponta e para experimentar funções (ex.: `send-sunday-reminder?teste=<family_id>`). Nunca usar contas de famílias reais.

## Convenções do código (respeitar)
- **Isolamento por família:** todas as tabelas filtram por `family_id` e a RLS valida com `my_family_id()`. Nunca filtrar por `user_id`.
  - **Exceção consciente: o CRM da equipa (`crm_*`, migração 058)** não tem dados de famílias: só a equipa (`is_team_admin()`) lê e escreve, o histórico (`crm_activities`) é imutável (só `crm_delete_person` limpa uma pessoa) e não entra no export nem no apagamento de contas.
  - **Exceção consciente: o Fórum (`forum_*`, migração 049)** é a única parte da app entre famílias. Aí a RLS filtra pelo autor (`auth.uid()`) e a leitura depende de `forum_can_use()` (equipa sempre; famílias quando `forum_config.aberto`).
- **Currículo:** a única fonte é a base de dados (`useCurriculum`). Não voltar a criar JSONs de currículo no código.
- **Fotos:** bucket `activity-photos` é privado. Guarda-se o *path* na BD e lê-se com signed URLs (`src/lib/photoStorage.ts`). As fotos são comprimidas no cliente antes do upload (`src/lib/imageCompression.ts`).
- **Flags de produto (noite 3):** `nav_v2` (`NAV_V2_FAMILIAS` em `src/lib/navV2.ts`) e `onboarding_v2` (`ONBOARDING_V2_FAMILIAS` em `src/lib/onboardingV2.ts`), hoje só para a equipa (e contas de teste `@exemplo.invalid` no arranque); `billing_enabled` e `retention_enabled` em `app_config`, desligadas. Nunca ligar nenhuma para as famílias sem o OK do Elton.
- **Edge functions:** sempre `verify_jwt=true`; o destinatário ou a família vêm do JWT, nunca do corpo do pedido. Envolver o handler com `withCors` (`_shared/cors.ts`: só nexseed.pt e as pré-visualizações do projeto), pôr um limite de pedidos (`_shared/rateLimit.ts`) e devolver erros genéricos; nos registos, nunca emails nem textos. Tabela nova com dados de famílias: entra em `_shared/exportTables.ts` (há um teste que falha se faltar) e cai em cascata ao apagar a conta (`supabase/tests/160_apagamento_cascata.test.sql`); e tem de ser classificada em `supabase/tests/150_matriz_rls.test.sql`.
  - **Exceções conscientes (publicar com `--no-verify-jwt`):** `stripe-webhook` (I-04: o Stripe não envia login; a proteção é a assinatura `Stripe-Signature` com `STRIPE_WEBHOOK_SECRET`, verificada antes de tudo; o resto recebe 400 genérico; idempotente por `stripe_event_id`) e `calendar-feed` (I-52: os calendários não enviam login; o acesso é só o token de 32 bytes no endereço, guardado em hash; token errado ou revogado → 404 genérico; limites por token e por IP; sem cookies). Qualquer outra exceção tem de ficar registada aqui e na spec.
- **Ano escolar:** `children.school_year` tem CHECK com os valores da app; "Pré-escolar" com P maiúsculo.
- **Páginas com carregamento diferido (T-22):** usar sempre `lazyWithReload` (`src/lib/chunkReload.ts`), nunca `React.lazy` direto. Depois de cada publicação, os ficheiros da versão antiga deixam de existir e quem tinha a app aberta via "Failed to fetch dynamically imported module"; o `lazyWithReload` recarrega a página uma vez.
- **Arranque e família (T-22):** o `loading` do `AuthContext` só termina quando a família do utilizador atual chegou do servidor. Um erro de rede nunca conta como "sem família" (há novas tentativas e o ecrã "Tentar outra vez"). Não chamar o Supabase diretamente dentro de `onAuthStateChange` (pode bloquear o cliente): adiar com `setTimeout`.
- **Testes que importam código com `supabase`:** pôr `vi.mock("../supabase", () => ({ supabase: {} }))` no topo. No CI não há variáveis `VITE_` e o cliente falha ao ser criado.
- **Supabase em produção (decisão do dono, 25 nov; substitui a de 5 nov):** o Claude pode aplicar migrações, publicar edge functions e correr SQL na produção (projeto `lqznbdfgyeikeepxgeoo`), quando o utilizador da sessão (Gil ou Elton) o pedir. Ver "Acesso ao Supabase" abaixo. Atenção: alterações em `supabase/functions/` **não** são publicadas pela Vercel; publicam-se à parte.
- **Migrações:** ficheiros numerados em `supabase/migrations/` (028 reservada para os consentimentos, ainda por aplicar até os textos legais estarem revistos; 029–033 aplicadas a 25 nov; 034 é a cascata dos convites ao apagar a conta; 035 (ramo fix/convite-sem-onboarding, por aplicar) tira a família própria a quem entra por convite; 036 é o horário com ou sem horas; 037 conta as revisões seguidas de cada tema; 038 é o catecismo em família; 036 a 041 aplicadas a 1 dez; 039 é uma atividade em várias áreas; 040 tira a regra antiga "um plano por semana" que fazia falhar o guardar (V-31); 041 é a Agenda da comunidade; 042 reservada para o I-29; 043 faz quem entra por convite ficar na família do convite, sem família própria; 044 índices, políticas RLS com "(select …)" e quota diária de IA; 045 limite diário de envios por família; 046 títulos do plano num só pedido; 043 a 046 aplicadas a 3 dez; 047 são os espaços NexSeed e Financinhas (I-45); 048 são as leituras lidas do "Para ti" (I-46, aplicada a 5 dez); 049 é o Fórum (I-47, aplicada a 5 dez); 050 é a faturação com o Stripe, desligada (I-04: `app_config.billing_enabled = false`; nunca ligar sem a lista `docs/STRIPE_LIGAR.md`); 051 é o programa de arranque (I-51: inscrições e respostas mensais); 052 são os endereços da agenda para a Google Calendar (I-52, `calendar_feeds`); 053 é o feedback da Financinhas (I-53, `fin_feedback_*`, migração própria da Financinhas); 054 é a pesquisa do Fórum (I-47 fase B: `unaccent`, `pg_trgm`, `forum_search`); 055 é a matriz final e a retenção em ensaio (I-04); 056 é a semana de experiência (I-58, `family_trials`); 057 são os códigos de origem (I-57, `referral_codes`, `families.signup_source`); 058 é o CRM da equipa (I-56, `crm_*`, só equipa); 059 é a segurança (T-32: `app_config.team_mfa_required`, `is_team_admin()` com aal2, limites do bucket das fotos); 060 é o tempo por criança (P-04); 061 são os passos de mestria das Missões (I-29 completo, `mission_mastery*`, aplicada a 16 dez; a 042 reservada deixou de servir); 062 é o "Foi engano" das Missões (I-67, `mission_mastery_undo_last`, por aplicar até haver doc 04 e OK do Elton); 063 são os documentos para a escola na conta (R-19 fase b, `school_documents`, ramo `feat/r-19-guardar-na-conta`, por aplicar; antes, o doc 04); próximo: 064). Reversões em `supabase/rollback/`.

## Acesso ao Supabase (produção)
O token de acesso fica na Keychain do macOS com o nome `nexseed-supabase-token`. **Nunca** em ficheiros, commits, logs, memória ou mensagens.

**No arranque de cada sessão**, confirmar que o token existe e funciona (e o da Vercel, secção seguinte):
```
SBT=$(security find-generic-password -s nexseed-supabase-token -w 2>/dev/null)
curl -s -o /dev/null -w "%{http_code}" https://api.supabase.com/v1/projects/lqznbdfgyeikeepxgeoo -H "Authorization: Bearer $SBT"
```
- `200`: está pronto, não dizer nada.
- Não existe, ou dá `401`: pedir logo o token ao utilizador ("Para eu poder mexer na base de dados, preciso do token do Supabase que o Gil te enviou"). Quando o receber, guardá-lo e voltar a testar:
  `security add-generic-password -U -a "$USER" -s nexseed-supabase-token -w '<token>'`
  Depois, pedir ao utilizador que apague do chat de origem a mensagem com o token, se puder.

**Como usar:**
- SQL e migrações: `POST https://api.supabase.com/v1/projects/lqznbdfgyeikeepxgeoo/database/query` com `{"query": "..."}` e `Authorization: Bearer $SBT` (gerar o JSON com `jq -Rs '{query: .}' < ficheiro.sql`). O conector MCP do Supabase não tem permissão neste projeto.
- Edge functions: `SUPABASE_ACCESS_TOKEN=$SBT npx supabase functions deploy <nome> --project-ref lqznbdfgyeikeepxgeoo` (sempre a partir do `main`).

**Regras:**
- Em modo autónomo (secção no topo): migrações não destrutivas e edge functions sem pedir; o que apaga ou altera dados, só com OK explícito.
- Migrações só a partir do `main`, por ordem, cada uma dentro de `begin; … commit;`. Antes, verificar o que já existe; depois, confirmar tabelas, RLS e políticas.
- Nada destrutivo (`drop`, `delete`, `truncate`, apagar utilizadores, alterar dados de famílias) sem confirmação explícita no chat para aquela operação concreta, e só com um backup recente (`docs/backup-semanal.md`).
- Registar no `Ponto de situação/estado_atual.md` o que foi aplicado e quando.

## Acesso à Vercel
Token na Keychain do macOS com o nome `nexseed-vercel-token`. Válido até **25 mai 2027**; a partir de 11 mai 2027, lembrar o Gil de criar um novo. As mesmas regras do token do Supabase: nunca em ficheiros, commits, logs, memória ou mensagens.

**No arranque de cada sessão**, junto com o do Supabase:
```
VT=$(security find-generic-password -s nexseed-vercel-token -w 2>/dev/null)
curl -s -o /dev/null -w "%{http_code}" "https://api.vercel.com/v9/projects/prj_JtEPyNEUB80DSrZ1lOWA57Cvsfg5?teamId=team_GtwlLD6jxdiha3aWcU2Zm5Ud" -H "Authorization: Bearer $VT"
```
- `200`: pronto.
- Não existe, ou dá `401`/`403`: pedir o token da Vercel ao utilizador. Quando o receber, guardá-lo com `security add-generic-password -U -a "$USER" -s nexseed-vercel-token -w '<token>'` e voltar a testar.

**Projeto:** `next-seed` (`prj_JtEPyNEUB80DSrZ1lOWA57Cvsfg5`), equipa `team_GtwlLD6jxdiha3aWcU2Zm5Ud`. Acrescentar sempre `?teamId=…` aos pedidos.
- Variáveis de ambiente: listar com `GET /v10/projects/{id}/env`, criar com `POST /v10/projects/{id}/env` (`{"key","value","type":"encrypted","target":["production","preview"]}`), alterar com `PATCH /v9/projects/{id}/env/{envId}`. Uma variável nova só entra em produção no deploy seguinte.
- Deploys: ver o estado com `GET /v6/deployments?projectId={id}&limit=5`. Para confirmar que a produção atualizou depois de um merge.
- Tudo o que começa por `VITE_` vai para o browser: nunca pôr lá segredos. Os segredos do servidor (Gemini, Resend) ficam nos secrets das edge functions do Supabase, não na Vercel.
- Apagar variáveis, mudar domínios ou definições do projeto só com confirmação explícita no chat para aquela operação.
- **Textos da app:** português de Portugal, na voz NexSeed (doc 06): claro, humano, sem alarmismo, nunca comunicar pelo medo.

## Como trabalhamos
1. **Ideia ou pedido** → classificar (bug, melhoria, nova, ideia) → verificar contra as decisões (doc 09) e os 7 problemas (doc 01).
2. **Especificação curta** antes de programar qualquer coisa M ou L: problema, proposta, critérios de aceitação, impacto técnico, riscos (RGPD, regressões), esforço. Em modo autónomo, guardar em `docs/specs/<ID>.md` e avançar.
3. **Implementar num branch** (`feat/…`, `fix/…`, `chore/…`), nunca diretamente no `main`.
4. **Verificar:** build, testes, e testar o comportamento (browser real quando houver UI).
5. **Entregar:** em modo autónomo, merge para `main` quando o ponto 4 está cumprido; confirmar que a produção atualizou. O Elton não usa o GitHub.
6. **Atualizar** `BACKLOG.md`, `docs/SYNC_GOOGLE_DOCS.md` (o que falta passar para os Google Docs) e `Ponto de situação/estado_atual.md` no mesmo branch.

## Regras que não se negociam
- **Dados de crianças:** nada que toque em dados de menores avança sem passar pelo doc 04 (RGPD). Minimizar o que se recolhe e o que se envia ao Gemini.
- **Sem nomes reais na documentação:** famílias são `F-01`, `F-02`; crianças são `C1`, `C2`. Nunca nomes, escolas, moradas ou capturas com dados reais. Para demonstrações, conta fictícia.
- **Sem segredos no cliente:** tudo o que começa por `VITE_` é público.
- **Orçamento de tempo:** o fundador tem 4 h por semana (D-023). Propor sempre a versão mais pequena que resolve o problema.
- **Ordem de prioridade:** conformidade → qualidade do plano semanal → portefólio para dez/jan → resto.

## Backlog: ficheiro e Google Doc
- Fonte: `BACKLOG.md` (neste repositório).
- Espelho para o Elton: [NexSeed | Backlog](https://docs.google.com/document/d/1wXtLr3gHcJ5vKpuQ9a0mkORafchokye2dOJDw0dN_Cw/edit) — ID `1wXtLr3gHcJ5vKpuQ9a0mkORafchokye2dOJDw0dN_Cw`.
- **Três ficheiros, três Docs (arrumação de 11 dez 2026):** `BACKLOG.md` (introdução, "Perguntas à espera de resposta", "Missões desta semana", "Próximas missões", um H3 por missão, e "Ideias sem data") ↔ Doc NexSeed | Backlog; `TESTES.md` (o que falta testar: ID | Onde | O que fazer | Deve acontecer | Resultado) ↔ Doc Testes NexSeed; `RESOLVIDO.md` (feito e confirmado por épico, perguntas respondidas, testes confirmados, antiga ordem de implementação) ↔ Doc NexSeed | Resolvido. O `BACKLOG_ARQUIVO.md` só aponta para o `RESOLVIDO.md`. As tabelas mantêm as colunas ID | Item | Origem e porquê | Imp./Urg. | Esforço | Estado.
- **Um item novo** entra numa missão, ou em "Ideias sem data" se não tiver decisão.
- **Feito e confirmado:** sai do `BACKLOG.md` para o `RESOLVIDO.md`. **Teste confirmado:** sai do `TESTES.md` para o `RESOLVIDO.md`.
- **"Missões desta semana"** muda todas as semanas, a partir do Doc Prompts Antigravity dessa semana.
- **No início da sessão (arranque leve):** do `BACKLOG.md`, ler as perguntas Q e "Missões desta semana" (e a missão do dia em "Próximas missões"); do `TESTES.md`, só se o trabalho for de testes; ver em `docs/SYNC_GOOGLE_DOCS.md` o que ainda está por passar para os Docs. Não ler o `RESOLVIDO.md` no arranque. O agente não abre os Google Docs: as respostas às Q, os resultados dos testes e os comentários do Elton chegam pelo chat e passam para os ficheiros.
- **Sincronização:** faz-se por ID e por missão (cada entrada localiza a linha pelo ID e diz em que missão, ou se vai para o Resolvido). Os Docs são três (Backlog, Testes NexSeed e Resolvido), mais o Sheet de proveniência, que não muda.
- **Sempre que o `BACKLOG.md` muda:** escrever em `docs/SYNC_GOOGLE_DOCS.md`, no mesmo commit, a alteração pontual a fazer no Doc (que linha, que coluna, o texto novo; ou a linha inteira a acrescentar), para o Elton a aplicar sem recriar o documento. O mesmo para o Doc "Testes NexSeed", o "Missões do Gil" e as linhas novas do Sheet de proveniência. Quando o Elton disser que aplicou, passar essas entradas para "Aplicado". Atualizar a data de "Última atualização" no `BACKLOG.md` e pedir o mesmo no Doc.
- **Perguntas para o Elton:** tudo o que precisa de resposta dele vai para a tabela "Perguntas à espera de resposta", no topo do backlog (IDs Q-NN), em vez de ficar só no chat. Ele responde na coluna "Resposta" do Google Doc e diz no chat o que respondeu; o agente age sobre isso e tira da tabela as perguntas tratadas (a remoção no Doc vai para `docs/SYNC_GOOGLE_DOCS.md`). Nunca apagar o que ele escreveu nessa coluna.
- **Para testar:** cada publicação acrescenta linhas ao `TESTES.md` (IDs V-NN: onde, o que fazer, o que deve acontecer). O Elton escreve os resultados no Google Doc "Testes NexSeed" (ID `104uet4031oozWlBr10oaEdndpFG8S8FZ0vjePL5kA4M`, adaptado à conta dele: 2.º ano e pré-escolar) e diz no chat o que falhou. O agente corrige o que falhou e passa os testes confirmados para o `RESOLVIDO.md`.
- **Testes NexSeed (desde 22 nov):** o Doc tem três partes: as notas do Elton com a resposta logo a seguir, os testes e "Resolvido". Cada nota e cada teste é uma caixa de verificação; a resposta vai na mesma caixa, numa linha a seguir. Mover para "Resolvido" os itens com a caixa marcada é tarefa do Elton (ou de uma sessão com acesso aos Docs, se ele pedir); o agente não abre o Doc. **O estado das caixas não vem no `read_doc`** (nem como `strikethrough`): ler com o Drive `read_file_content` e `includeComments: true`, onde aparecem como `- [x]` (marcada) e `- [ ]` (por marcar). Usar o `read_doc` só para as posições, e no backlog tirar a linha V-NN ou passar o item a confirmado. Nota nova do Elton: responder por baixo, na mesma caixa. Não apagar o que ele escreveu.
- **Pré-visualizações:** o Elton não tem acesso às pré-visualizações da Vercel (Q-12). Só vê o que está publicado. Testar bem antes de pedir aprovação e dizer sempre o que não foi testado.
- **Sessões na nuvem (sem o Mac do Elton):** não há Keychain nem acesso ao registo npm, por isso `npm ci` não corre. Validar pelo CI do GitHub (`gh run watch`), que faz typecheck, lint, testes, build e db:test. As pré-visualizações da Vercel pedem login: o teste no browser faz-se em nexseed.pt depois do merge, e diz-se ao Elton o que ficou por testar. Ver sempre se o CI do `main` está verde antes de começar: um vermelho antigo esconde os erros novos.
- IDs estáveis por secção: B (bloqueantes), P (plano semanal), R (portefólio e relatórios), T (técnico), I (ideias), OK (feito). Um ID nunca é reutilizado.

## Proveniência do código (obrigatório em cada entrega)
O objetivo é que qualquer pessoa consiga reconstituir, anos depois, quem pediu, quem decidiu e quem aprovou cada alteração. Ver `docs/PROVENIENCIA.md`.
- **Commits:** usar o modelo `.gitmessage` (`git config commit.template .gitmessage`). Cada commit de `feat`/`fix` leva no corpo as linhas `Spec:` (ID do backlog e, se houver, link da especificação) e, no commit de merge para `main`, `Aprovado:` (quem aprovou e a data, tal como foi escrito no chat). Manter as linhas `Co-Authored-By` e `Claude-Session`.
- **Registo:** depois de cada merge para `main`, escrever em `docs/SYNC_GOOGLE_DOCS.md` as linhas novas para o Google Sheet "NexSeed | Registo de proveniência do código" (Drive › NexSeed › 3. Produto/Tecnologia › Proveniência do código), preenchendo as colunas Spec, Aprovado por e Data de aprovação.
- **Selo mensal:** no primeiro dia útil de cada mês, criar a tag anotada `selo-AAAA-MM` no `main` e guardar no Drive, na mesma pasta, um `git bundle` completo com a data no nome.

## Onde está o quê
- `BACKLOG.md`: o que falta fazer, por missão; `TESTES.md`: o que falta testar; `RESOLVIDO.md`: o que está feito e confirmado
- `Ponto de situação/estado_atual.md`: estado real da app (atualizar a cada entrega)
- `2. PLANO DE IMPLEMENTACAO/`: fases 1 a 5 (histórico de execução até julho 2026)
- `1. INSTRUCOES FUNDAMENTAIS/`: visão original da app
- `src/content/manual/`: manual de ajuda da app (`/ajuda`)
