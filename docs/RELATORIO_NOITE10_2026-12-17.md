# Relatório da noite 10 · 16 dez 2026
R-19 Documentos para a escola para todas as famílias · I-67 "Foi engano"

## Resumo para o Elton

**O que muda para as famílias (depois do teu OK):**
1. **Documentos para a escola abrem a todas as famílias.** Até hoje só a equipa os via. Passam a estar no menu, logo a seguir a Relatórios, e há um cartão nos Relatórios que leva lá. A regra de acesso é a dos Relatórios: com a faturação desligada (hoje), entram todas as famílias; quando ligares a faturação, entra o plano Família, e quem está no Comunidade vê o convite para o Família (nunca um ecrã vazio). A página diz claramente que os rascunhos ficam só naquele aparelho e tem o botão "Apagar os rascunhos deste aparelho", com confirmação na própria página. Há uma secção nova no Manual.
2. **"Foi engano" nas Missões do Mundo.** Se alguém tocar em "Vi isto" por engano, abre outra vez "Vi isto" e, em "O que já viram", toca em "Foi engano" no último registo. Isto só funciona nos 7 dias seguintes. O registo e a nota são apagados e o passo volta ao anterior. O cartão, o jardim e o título atualizam logo. Qualquer adulto da família pode fazê-lo. Fora disto, o passo continua a nunca descer.

**Os ramos (nenhum foi para o main):**
- `feat/r-19-abrir-documentos`: CI verde. Sem migração e sem IA.
- `feat/i-67-foi-engano`: CI verde (ver o fim do relatório). Inclui a migração 062, testada e **não aplicada**.

**O que testar (depois do merge):**
- **V-220:** em Relatórios, tocar no cartão "Documentos para a escola"; abrir também pelo menu.
- **V-221:** preencher a ficha da criança do 2.º ano, "Preparar o rascunho" do 1.º período e descarregar o PDF sem fotos. A capa tem o agrupamento, a escola, a turma, o tutor, o responsável, as datas e o ano letivo.
- **V-222:** ligar "Fotografias", escolher só uma foto e descarregar. Entra só essa. Mudar uma frase e recarregar a página: a frase continua lá.
- **V-223:** projeto educativo em PDF. Cita o DL 70/2021, o Perfil dos Alunos, as Aprendizagens Essenciais e as 8 dimensões de Cidadania.
- **V-224:** no telemóvel, "Apagar os rascunhos deste aparelho": primeiro "Cancelar", depois "Apagar". A ficha fica vazia; o Diário não muda.
- **V-225 a V-227** (depois da 062): "Foi engano" só no último registo; cancelar e apagar; repetir com a conta convidada.

**O que ficou por fazer:**
- O teste do "Foi engano" no browser contra uma base de dados verdadeira só correu no CI (Supabase local com a 062). Na produção só se pode testar depois da 062. Aqui testei no browser com a 062 simulada.
- No menu antigo (barra da esquerda, no computador), "Documentos para a escola" aparece cortado ("Documentos para a esco…"). Mantive o nome pedido. Se preferires, pode ficar "Documentos escola".
- O token da Vercel já não está na Keychain deste Mac. Confirmei a produção pelo próprio site (o I-29 está publicado). Para eu voltar a ver os deploys, preciso do token outra vez.
- A pasta do projeto mudou de sítio durante a noite (às 10:58, para `Desktop/Projetos/Claude Projects/NexSeed App`). Continuei no sítio novo; nada se perdeu.

**Os OK que preciso de ti, no chat:**
1. **Merge do `feat/r-19-abrir-documentos`**. Antes, passa para o doc 04 a linha da ficha da família (está no SYNC). Não precisa de migração.
2. **Doc 04: a linha "Retificação" do I-29** (texto no SYNC). Tem de entrar antes da 062.
3. **Merge do `feat/i-67-foi-engano` e aplicação da migração 062**, juntos e só depois do ponto 2.

---

## a) Arranque
- O main estava verde em `aaba8a8` (testes, segurança, e2e-equipa e e2e-webkit). A produção tem o I-29: a rota `/missoes/jardim` está no bundle de nexseed.pt e a 061 está aplicada (`mission_mastery` e `mission_mastery_events` existem na produção, por consulta só de leitura).
- IDs livres: testes a partir de V-220; migração 062.
- Li o `CLAUDE.md`, o SYNC (por aplicar), o relatório da noite 9 e a spec do R-19, incluindo "Aprendizagens do primeiro relatório real".
- O token do Supabase funciona. O token da Vercel não está na Keychain (`403 missing token`): ver acima.

## b) Missão 1 · R-19 (`feat/r-19-abrir-documentos`)
**O que mudou no código**
- `src/lib/schoolDocs/access.ts` (novo): a função `canUseSchoolDocs` dá acesso à equipa sempre; às famílias, aplica a mesma regra dos Relatórios (`resolveEntitlements(...).has("relatorios")`).
- `src/pages/SchoolDocuments.tsx`:
  - sai o bloqueio só para a equipa;
  - quem não tem acesso vê o convite dos Relatórios (o mesmo título e texto, de `CONVERSION_TEXT.relatorios`), com "Ver o plano Família" e "Voltar ao Diário", sem "Agora não", para nunca ficar um ecrã vazio;
  - caixa "Os rascunhos ficam só neste aparelho e neste navegador." e botão "Apagar os rascunhos deste aparelho", com confirmação na própria página; depois de apagar, a vista volta à ficha vazia;
  - no telemóvel, os separadores partem em duas linhas (antes sobrepunham-se) e as etiquetas da ficha estão ligadas aos campos;
  - o evento de analytics leva só o tipo de documento (antes levava o nome do período, que é texto livre).
- `src/lib/schoolDocs/storage.ts`: `familyDraftKeys` e `clearFamilyDrafts` tratam só as chaves `nexseed:docs-escola:v1:<tipo>:<childId>…` das crianças desta família.
- Menu:
  - `navV2.ts`: separador "Documentos para a escola" no Registo, a seguir a Relatórios, com `feature: "relatorios"`;
  - `AppSidebar.tsx`: entrada em "Registar & Provar", na barra que as famílias usam hoje.
- `Reports.tsx`: cartão "Documentos para a escola · Relatório do período e projeto educativo, prontos a rever e assinar."
- Manual: secção nova `documentos-escola`, e a lista "Onde está cada coisa" atualizada.

**Ao Gemini não vai nada.** A página não chama nenhuma edge function. No browser registei todos os pedidos: 0 para `/functions/v1/` e 0 para fora do Supabase da app. As únicas escritas foram `analytics_events` e `user_spaces`, que são da app e foram intercetadas no teste.

**Testes**
- `schoolDocsAccess.test.ts` (8 testes):
  - acesso: a equipa entra com a faturação ligada e desligada; com ela desligada, entra toda a gente; com ela ligada, entra o Família e não entra o Comunidade nem quem não tem plano;
  - menu: a entrada fica a seguir a Relatórios;
  - apagar: só as chaves desta família; ficam as de outra família, as de outra versão do formato e as outras chaves da app.
- `npm test` 982 · lint 0 erros (os mesmos 28 avisos) · typecheck 0 · build passa.
- **Browser** (servidor local ligado à produção, conta de demonstração, dados fictícios; nada escrito na produção):

| Critério da spec | Resultado |
|---|---|
| 1. A capa tem o agrupamento, a escola, a turma, o tutor, o responsável, o período com as datas e o ano letivo | ✓ (texto do PDF: "1.º período", 1 de setembro e 19 de dezembro de 2026, 2026/2027, a localidade) |
| 2. Notas do portefólio só do período; Aprendizagens Essenciais em progresso ou consolidadas com data no período | ✓ (a nota de outubro entra e a de junho não; a AE consolidada em outubro entra e a de junho não) |
| 3. Nenhuma foto sem ser escolhida | ✓ (sem fotos: 0 imagens no PDF; uma escolhida de duas: 1 imagem) |
| 4. O projeto cita o DL 70/2021, o Perfil dos Alunos, as AE e as 8 dimensões | ✓ (as 8 estão no PDF) |
| 5. O rascunho sobrevive a recarregar a página | ✓ |

  - Além dos critérios: com a faturação ligada e o plano Comunidade (simulados), aparece o convite; no telemóvel (375 px) nada desliza para o lado e os separadores não se sobrepõem; 0 erros na consola.
  - A família de demonstração não tem atividades no 1.º período, por isso as atividades e as aprendizagens do teste foram simuladas no browser (dados fictícios, dentro e fora do período). As fotos foram imagens geradas no teste.
- Capturas em `docs/ux/noite10/01` a `09`.
- O teste do browser foi temporário e não ficou no repositório; os testes de acesso e de apagar ficaram como unitários.

## c) Missão 2 · I-67 (`feat/i-67-foi-engano`)
- **Spec:** `docs/specs/I-67.md`. Explica o problema, a regra, os critérios de aceitação e o que acontece aos títulos, ao jardim e aos Marcos quando o passo volta atrás.
- **Migração 062** (`supabase/migrations/062_missoes_foi_engano.sql`): uma só função, `mission_mastery_undo_last(p_event_id)`.
  - Corre como `security definer`, com `search_path` fixo; só `authenticated` a executa, `anon` não.
  - Verifica, com o passo bloqueado:
    - que o registo é da família de quem chama (`my_family_id()`); senão dá `42501` e não diz se o registo existe;
    - que é o último da missão, isto é, o do passo atual (no I-29 cada "Vi isto" sobe exatamente um passo);
    - que tem 7 dias ou menos.
  - Apaga o registo, com a nota. O passo volta ao anterior; se fica a 0, volta a ser deduzido (1 se a missão foi concluída).
  - As tabelas, a RLS e os `grant` da 061 não mudam, e a app continua sem `delete` direto.
- **Reversão:** `supabase/rollback/062_missoes_foi_engano.sql` só tira a função; não apaga dados.
- **Interface:**
  - na janela do "Vi isto", em "O que já viram", "Foi engano" aparece só no registo que o permite;
  - a confirmação aparece na própria janela ("Apagar este registo? O passo volta a «Com uma dica».") e desliza para a vista no telemóvel;
  - depois de apagar: "Registo apagado. O passo voltou a «…»." A lista, o cartão, o jardim e o título atualizam sem recarregar;
  - no passo 4, o cartão mostra "O que já viram" quando há um registo que ainda se pode apagar;
  - textos e Manual atualizados ("Se tocarem por engano, podem apagar o último registo nos 7 dias seguintes.").
- **Export e apagamento da conta:** o `export-family-data` lê as tabelas no momento do pedido (`select` por `family_id`), por isso um registo apagado deixa de aparecer. Não há tabelas novas, e a cascata ao apagar a criança ou a conta é a da 061 (verificada também no teste 220).
- **Testes:**
  - `missionUndo.test.ts`, 12 testes:
    - só o último, em qualquer ordem;
    - 7 dias (6,99 e 7 sim; 7,01 não);
    - relógio do aparelho atrasado;
    - outra família ou sem sessão;
    - o passo volta ao anterior (incluindo o 1 deduzido);
    - o jardim e o título acompanham;
    - a chamada à função e os erros 42501 e 22023 chegam à janela.
  - db:test (043 a 062, cada migração duas vezes): tudo certo, incluindo o teste novo `220_missoes_foi_engano` e o bloco novo na matriz `150`, em que outra família, a equipa e anon são recusados e o registo de A continua.
  - **Prova negativa:** com a função estragada falham os testes certos:
    - sem a verificação da família, falham o 150 e o 220;
    - sem a dos 7 dias, falha o 220;
    - sem a do "último", falha o 220.
  - **Reversão:** 062, reversão (duas vezes), verificação de que a função saiu e as tabelas da 061 ficaram, e a 062 outra vez: tudo certo.
  - `npm test` 985 · lint 0 erros · typecheck 0 · build passa.
  - **Browser:**
    - (1) e2e novo em `e2e/local/missoes.spec.ts`, que corre no CI (job e2e-equipa) contra o Supabase local **com a 062 verdadeira**: só um "Foi engano"; cancelar não muda nada; apagar volta ao "Com uma dica"; a planta sai do jardim; a C2 fica igual;
    - (2) neste Mac, com a 062 simulada e a conta de demonstração (nada escrito na produção): fluxo completo, telemóvel e 0 erros na consola. Capturas em `docs/ux/noite10/10` a `13`, no ramo do I-67.
  - **Ficou para depois do OK:** o teste no browser contra a produção (V-225 a V-227), porque precisa da 062 aplicada.

## d) Decisões que tomei (diz-me se alguma não serve)
1. **Convite sem "Agora não"** na página dos documentos. Nos Relatórios o convite pode fechar-se porque a página tem mais conteúdo; aqui ficaria vazia.
2. **"Desta família" quer dizer as chaves das crianças da família** no navegador. As chaves guardam-se por criança e não por família.
3. **Depois de um "Foi engano", o registo anterior passa a ser o último** e também se pode apagar, se tiver 7 dias ou menos. A regra é sempre "o último".
4. **O Marco guardado no momento de celebrar não se apaga** com o "Foi engano". É outro registo, e a família apaga-o nos Marcos se quiser.
5. **O evento de analytics dos documentos** leva só o tipo, sem o nome do período.
6. **Corrigi dois defeitos do R-19 que agora as famílias iam ver:** os separadores sobrepostos no telemóvel e as etiquetas da ficha que não estavam ligadas aos campos.

## e) SYNC (para aplicares nos Google Docs)
Está tudo em `docs/SYNC_GOOGLE_DOCS.md`, na secção "Noite 10":
- Backlog: linhas R-19 e I-67 e a data;
- Testes NexSeed: V-220 a V-227;
- doc 04: a ficha da família no aparelho (R-19) e a Retificação do I-29 (I-67, antes da 062);
- Política de Privacidade: uma frase sobre o "Foi engano";
- Missões do Gil: a 062;
- proveniência.

## f) Resultado do CI
- `feat/r-19-abrir-documentos`: testes, segurança e e2e-equipa verdes em `acbab5d` e `ad55605` (e2e-webkit ignorado nos ramos, como sempre).
- `feat/i-67-foi-engano`: testes, segurança e e2e-equipa verdes em `e827b86`. O e2e-equipa corre a 062 num Supabase local e inclui o novo teste "I-67: Foi engano". O e2e-webkit foi ignorado, como sempre nos ramos.
