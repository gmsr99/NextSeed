# Revisão de segurança e incoerências (17 dez 2026)

Só leitura, sobre o `main` em `ada3382` (17 dez, 09:26 UTC). Não se alterou código nem a produção. Não se consultou a base de dados de produção: o que está aqui vem das migrações, das edge functions e do código do cliente. Esforço: S (até 1 h), M (meio dia), L (mais).

## Resumo

A base técnica está sólida: todas as tabelas criadas nas migrações têm RLS ligada, as tabelas de crianças (incluindo as 6 `fin_*`) filtram por `my_family_id()` e validam que a criança é da família, todas as funções `security definer` fixam o `search_path`, o cliente só tem a URL e a chave pública do Supabase, e o planeador envia pseudónimos ao Gemini em vez dos nomes. Os riscos que sobram são de conformidade e de processo, não de fuga de dados entre famílias.

## 🔴 Alta

**A1. Gemini ainda sem confirmação de faturação paga, com dados de crianças a entrar (B-01).**
- Onde: `Ponto de situação/estado_atual.md` linha 319 ("Por confirmar"), doc 04 (A1 ❌), doc 03 §5.1.
- Risco: no regime gratuito, a Google pode usar o que enviamos (anos escolares, interesses, temas, situações reais da Financinhas) para treinar os seus modelos. O próprio doc 04 chama-lhe o bloqueante de RGPD n.º 1.
- Correção: confirmar na consola da Google que o projeto da `GEMINI_API_KEY` (e da `_2`) está em faturação paga e aceitar os termos de tratamento; registar no estado_atual. **S** (é uma verificação, ~€3/mês).

**A2. A Financinhas pode ser ligada por qualquer família, não só pela equipa.**
- Onde: `supabase/migrations/047_espacos_nexseed_financinhas.sql` (função `set_financinhas_enabled`: qualquer adulto da família liga, sem verificar equipa nem convite).
- Risco: as instruções do projeto dizem "em produção, só para a equipa", e o estado_atual (linha 300) diz que antes de entrarem famílias novas faltam o Gemini pago e o doc 04. Uma família que ligue o espaço gera aulas com IA sobre a criança sem essas duas condições.
- Correção: confirmar se o interruptor está visível para famílias na app; se estiver, limitar `set_financinhas_enabled` a `is_team_admin()` ou a `pilot_features` até A1 e o doc 04 estarem fechados. **S**.

## 🟠 Média

**M1. A função de IA aceita qualquer texto de qualquer utilizador com sessão.**
- Onde: `supabase/functions/generate-weekly-plan/index.ts` (o prompt vem inteiro do cliente; até 80 000 caracteres; 300 pedidos por família por dia).
- Risco: quem tiver conta pode usar a nossa chave do Gemini como um "ChatGPT grátis", gastar a quota de todos e enviar o que quiser em nosso nome. A quota diária limita o estrago, mas não o impede.
- Correção: baixar `AI_DAILY_LIMIT` para um valor realista (ex.: 40) e o máximo de caracteres para o que o plano usa de facto; a prazo, montar o prompt no servidor a partir de ids. **S** para os limites, **L** para o prompt no servidor.

**M2. Texto livre da Financinhas segue para o Gemini sem filtro.**
- Onde: `src/lib/financinhas/generator.ts` linhas 170–171 (interesse e "situação real desta semana" escritos pelo adulto).
- Risco: o adulto pode escrever nomes reais, da criança ou de outras pessoas. O prompt pede ao modelo para não os copiar, mas eles saem na mesma. O doc 04 diz "nomes não".
- Correção: aviso curto no campo ("sem nomes, por favor") e substituição automática dos nomes das crianças da família por "a criança" antes de enviar. **S**.

**M3. Instruções contraditórias sobre de onde vem o trabalho e quem aprova.**
- Onde: `CLAUDE.md` versus instruções do projeto Claude.
- Risco: o CLAUDE.md diz que a fonte é o `BACKLOG.md` do repositório, que o agente não abre os Google Docs e que, em "modo autónomo" (3 dez), faz merge para `main` e aplica migrações na produção sem pedir. As instruções do projeto dizem o contrário: o `BACKLOG.md` foi descontinuado, os Google Docs são a única fonte, e merge e produção só com OK explícito. Na conta nova, um agente vai seguir uma ou outra conforme a ferramenta, e pode publicar sem o OK que o Elton espera.
- Correção: o Elton decide qual vale e alinha os dois textos antes da primeira sessão na conta nova. Se os Docs são a fonte, apagar `BACKLOG.md`, `BACKLOG_ARQUIVO.md`, `RESOLVIDO.md`, `TESTES.md` e `docs/SYNC_GOOGLE_DOCS.md` do repositório (ou marcá-los como arquivo) e reescrever as secções "De onde vem o trabalho", "Modo autónomo" e "Backlog" do CLAUDE.md. **S**.

## 🟡 Baixa

**B1. Registos com texto da resposta do Gemini.**
- Onde: `generate-weekly-plan/index.ts` linha 163 (`raw.slice(0, 300)` quando o Gemini falha).
- Risco: pode ficar nos registos do Supabase um pedaço de texto gerado sobre a criança. O CLAUDE.md diz "nos registos, nunca textos".
- Correção: registar só o código e o modelo. **S**.

**B2. Quota de IA deixa passar se a função de quota não existir.**
- Onde: `generate-weekly-plan/index.ts` linhas 95–99.
- Risco: só acontece se a migração 044 desaparecer; hoje não tem efeito.
- Correção: tirar a exceção, já que a 044 está aplicada. **S**.

## Incoerências de documentação

1. `estado_atual.md` linha 300 fala de `FINANCINHAS_FOR_ALL` em `src/lib/financinhas/access.ts`; esse ficheiro já não existe (o acesso passou para `families.financinhas_enabled`, migração 047).
2. `estado_atual.md` linha 326 ainda tem "por fazer: Elton e Andrea em `team_admins`", que a mesma linha dá como feito.
3. Migrações por aplicar segundo o CLAUDE.md: 028 (consentimentos, ficheiro não existe no `main`), 035 (só num ramo), 062 (`main` tem o ficheiro, por aplicar) e 063 (`main` tem o ficheiro, mas o CLAUDE.md diz que está num ramo). Convém confirmar na produção, com `select` às tabelas `supabase_migrations` ou equivalentes, o que está mesmo aplicado antes da mudança de conta.
4. Não verifiquei contra o Doc "NexSeed | Backlog" (só contra o `BACKLOG.md` do repositório), para poupar créditos; ver M3.

## O que está bem (verificado)

- RLS ligada em todas as tabelas das migrações 001–063, incluindo `crm_*` (ligada num ciclo na 058) e as 6 `fin_*` (031), com isolamento por família e verificação da criança.
- Leituras abertas (`using (true)`) só em tabelas sem dados de famílias: currículo, metodologias, concelhos, configurações.
- Funções `security definer`: todas com `set search_path`.
- Cliente: só `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`; nenhuma chave secreta no código (os `sk_test_`/`whsec_` são valores fictícios de testes); há `scripts/secret-scan.mjs`.
- Edge functions: CORS restrito a nexseed.pt e às pré-visualizações (`_shared/cors.ts`), família tirada do JWT (`my_family_id`), não do corpo; só `stripe-webhook` e `calendar-feed` sem JWT, ambas documentadas e protegidas por assinatura ou token.
- Plano semanal: pseudónimos no prompt (P-03); o tempo por criança vai como "~N min".

## Ordem sugerida (cabe em ~1 h 30)

1. A1 (confirmar Gemini pago). 2. M3 (decidir qual instrução vale, antes da conta nova). 3. A2. 4. M1 (só os limites) e B1.
