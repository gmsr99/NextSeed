# Relatório da noite 11 · 17 dez 2026
R-19 fase b (documentos guardados na conta) · I-64 Financinhas por idades · passagem para a conta nova

## Resumo para o Elton

**O que muda para as famílias (só depois do teu OK; nada foi para o main):**
1. **Os documentos para a escola passam a ficar guardados na conta da família.** Hoje, a ficha e os rascunhos (relatório do período e projeto educativo) ficam só no computador onde foram escritos. Com a mudança, ficam na conta. Abres no telemóvel ou noutro computador e está lá tudo, também para o outro adulto da família. Grava sozinho enquanto escreves e aparece "Guardado às HH:MM".
   - Quem já tem rascunhos num aparelho vê a caixa "Há rascunhos neste aparelho que ainda não estão na conta" e escolhe se os quer passar para a conta. Nada passa sem essa escolha.
   - Se o aparelho e a conta tiverem versões diferentes, aparecem as duas datas e a família escolhe com qual fica.
   - No fim da página há "Apagar estes documentos" (apaga da conta, com confirmação). O botão "Apagar os rascunhos deste aparelho" continua lá.
   - Das fotos guarda-se só o caminho, não a imagem. Nada vai para a IA.
   - Enquanto a migração 063 não estiver aplicada, a página funciona exatamente como hoje.
2. **Financinhas à medida da idade.** Aos 5–6 anos deixa de haver o Desafio da Semana: a semana é o ritual dos frascos. Os frascos entram aos poucos.
   - **5–6 anos:** 🐷 Gastar e 🎯 Poupar na sessão 2; ❤️ Dar mais tarde (proponho a sessão 9, pergunta Q-28); 🚀 Investir nunca, nesta idade.
   - **7–8 anos:** 🐷 🎯 ❤️ na sessão 2; 🚀 só na sessão 10.
   - **9–12 anos:** igual aos 7–8, mas com 60/30/10.

   A app só fala à criança dos frascos que ela já tem: no ritual, na aula gerada e no guia do adulto.

**Os ramos (todos no GitHub, nenhum no main):**
- `feat/r-19-guardar-na-conta`: R-19 fase b, com a migração 063 testada e **não aplicada**. CI verde nos commits de trabalho (testes, segurança, base de dados e o teste ponta a ponta da equipa contra uma base de dados verdadeira com a 063). O estado do último commit está no fim do relatório.
- `feat/i-64-financinhas-idades`: I-64, sem migração. CI verde.
- `chore/passagem-conta-nova`: `docs/PASSAGEM_CONTA_NOVA.md` e este relatório.

**O que testar (depois do merge e, no R-19, depois da 063):**
- **V-228:** no computador onde já tinhas rascunhos, abre "Documentos para a escola". Deve dizer "Guardado na conta da família…" e mostrar a caixa dos rascunhos do aparelho, com a data de cada um. Toca em "Guardar na conta o que está neste aparelho".
- **V-229:** muda a localidade na ficha. Aparece "A guardar…" e depois "Guardado às HH:MM".
- **V-230:** no telemóvel, entra com a mesma conta (ou com a da Andrea). A ficha e o relatório estão lá e não aparece a caixa do aparelho.
- **V-231:** muda uma frase no telemóvel e abre a página no computador antigo. Aparecem as duas datas e dois botões. Escolhe "Ficar com o da conta".
- **V-232:** "Apagar estes documentos": primeiro "Cancelar", depois "Apagar". Diz "Os documentos foram apagados da conta." e o Diário e o portefólio não mudam.
- **V-233:** Financinhas, criança de 5–6 anos, "Próxima aula". Não há o interruptor do Desafio da Semana: há uma frase a explicar porquê.
- **V-234:** 5–6 anos, depois da sessão 2, "Os 5 passos e os mealheiros". Só aparecem 🐷 e 🎯, e a regra diz "pela ordem 🐷 🎯".
- **V-235:** 5–6 anos, gerar a aula. O prompt tem menos de 5000 caracteres, só fala de 🐷 e 🎯 e não tem Desafio da Semana.
- **V-236:** 7–8 anos, antes da sessão 10. Aparecem 🐷 🎯 ❤️, sem o 🚀, e o interruptor do desafio continua lá.

**O que ficou por fazer:**
- **R-19 com a 063 verdadeira:** no browser, testei com a conta de demonstração e com a 063 simulada (sem 063, com 063, conflito, outro aparelho a 375 px, apagar: 7 de 7 certos). Com a 063 verdadeira, só no CI (Supabase local). Na produção só se pode testar depois da 063.
- **Financinhas:** testei no browser com a conta de demonstração, com as sessões dadas simuladas (C1 de 7–8 anos, C2 de 5–6 anos), para não escrever dados.
- **Kit em PDF (impresso):** continua a mostrar os quatro frascos. Não mexi porque é o desenho original. Fica para decidir se se faz uma versão por idade.
- **Famílias que já vão a meio do trilho:** o 🚀 deixa de aparecer aos 7–8 antes da sessão 10. É raro, mas vê se faz sentido.
- **Token da Vercel:** já não está neste Mac. Vi a produção pela API pública do GitHub.
- **CI "Noturno":** vermelho desde 15 dez, já antes desta noite. Não mexi.
- **Migração 062 ("Foi engano"):** já está no main mas não está aplicada. Espera pelo doc 04 e pelo teu OK, como ficou na noite 10.

**Os OK que preciso de ti, no chat:**
1. **Doc 04:** substituir a linha "Documentos para a escola" pelo texto que está no SYNC (secção "Noite 11 · M1"). Tem de ser antes da 063.
2. **Merge do `feat/r-19-guardar-na-conta`**, e depois **aplicação da migração 063** (OK separado, depois do ponto 1).
3. **Merge do `feat/i-64-financinhas-idades`**, e a **resposta à Q-28**: o ❤️ Dar aos 5–6 anos entra na sessão 9?
4. **Merge do `chore/passagem-conta-nova`** (só documentação).
5. Continua pendente, da noite 10: doc 04 do I-67 e OK para aplicar a 062.

---

## a) Arranque (passo 0)
- Li o `CLAUDE.md`, o "Por aplicar" do SYNC, o relatório da noite 10 e a spec do R-19 (fase a e o que ficou para a fase b).
- Ao começar, o main estava em `aaba8a8`, com o CI "Testes" verde. Durante a noite avançou para `b54d0a9`, com os merges da noite 10 (R-19 abrir e I-67) aprovados no chat a 17 dez às 00:57 ("OK aos dois"). O CI do `b54d0a9` ficou verde e a produção publicou-o às 01:08.
- **De onde partiu a missão 1:** do ramo `feat/r-19-abrir-documentos`, que nessa altura ainda não estava no main. Depois do merge da noite 10, juntei o `origin/main` ao ramo (`61e6166`), resolvendo os conflitos em `CLAUDE.md` e `TESTES.md`.
- **IDs usados:** testes V-228 a V-236; migração 063; pergunta Q-28. O token do Supabase funciona. O token da Vercel não está na Keychain.

## b) Missão 1 · R-19 fase b (`feat/r-19-guardar-na-conta`)
- **Spec:** `docs/specs/R-19_faseb.md`.
- **Migração 063** `school_documents`:
  - colunas: família, criança, tipo (`ficha`/`relatorio`/`projeto`), período, dados em JSON (até 512 KB), `updated_at` e `updated_by`;
  - um documento por criança, tipo e período;
  - RLS por família com `my_family_id()`, e a criança tem de ser da família. A equipa não lê.
  - apaga-se em cascata com a família e com a criança;
  - entra em `exportTables.ts` e nas matrizes 150 e 160;
  - testes novos em `230_documentos_escola.test.sql`; reversão em `supabase/rollback/063_documentos_escola.sql`.
  - `db:test` 043–063: tudo certo. Reversão 063 → rollback → 063: certo. Prova negativa (sem a verificação da criança): o teste 230 falha como devia.
- **App:**
  - `src/lib/schoolDocs/accountStore.ts` lê e grava na conta e deteta quando falta a tabela.
  - `src/hooks/useSchoolDocStore.ts` grava sozinho (1 s depois de parar de escrever, tenta outra vez se falhar, grava ao sair da página).
  - A página tem o indicador "Guardado", a passagem do aparelho para a conta com conflito, e "Apagar estes documentos".
  - As fotos antigas passam a ser guardadas pelo caminho.
  - Atualizei o Manual.
  - Nenhuma edge function nova e nada ao Gemini.
- **Verificações:** `npm test` 1017 passam; typecheck 0; lint 0 erros; build passa; browser 7/7 (conta de demonstração, sem pedidos a funções ou serviços externos); CI dos commits `2e25ccc` e `3405935` verde, incluindo o e2e `e2e/local/documentos.spec.ts` contra a 063 verdadeira.
- **Commits:** `2e25ccc` (feat), `3405935` (docs), `61e6166` (merge do main). Todos com `Spec: R-19`.

## c) Missão 2 · I-64 (`feat/i-64-financinhas-idades`, a partir do `b54d0a9`)
- **Spec:** `docs/specs/I-64.md` (inclui a Q-28 para o Elton).
- **Código** (só em `src/lib/financinhas` e nos componentes da Financinhas, D-030):
  - `catalog.ts`: a tabela `JAR_START` e a função única `jarsFor(tier, sessão)`;
  - `engine.ts`: `jarsSession`;
  - `generator.ts`: o prompt fala só dos frascos ativos; aos 5–6 o `challenge` vai sempre vazio; a validação recusa o 🚀 fora de tempo;
  - `RitualCard`, `NextLessonCard` e `Financinhas`: frascos por idade e sem interruptor aos 5–6;
  - cartão e PDF da semana sem "quatro"; Manual.
- **Regras mantidas:** prompt ≤ 5000 caracteres, validado pela app; PT-PT; protagonista fictício; sem juros nem investimentos; a semanada nunca é prémio nem castigo; nada vai à criança sem o adulto. Sem migração.
- **Verificações:** `npm test` 1008 passam (com `financinhasIdades.test.ts`, novo); typecheck 0; lint 0 erros; build passa; browser com sessões simuladas (C1 e C2); CI verde (`2e083ee`).
- **Commits:** `a8e841e` (feat), `2e083ee` (docs), com `Spec: I-64`.

## d) Missão 3 · Passagem (`chore/passagem-conta-nova`)
`docs/PASSAGEM_CONTA_NOVA.md` tem:
- o estado do main e da produção;
- as migrações (aplicadas até à 061; por aplicar 062, 063, 028 e 035);
- os 13 ramos por juntar e quem dá o passo seguinte em cada um;
- as flags;
- os próximos IDs (V-237, 064, I-68, P-55, R-20, T-36, B-15, Q-29);
- os tokens, só pelo nome;
- o "Por aplicar" do SYNC, por ordem;
- as três primeiras coisas a retomar.

Toda a produção foi consultada só a ler.

## e) SYNC
- **Ramo R-19:** secção "Noite 11 · M1" (Backlog, Testes V-228–V-232, doc 04, Missões do Gil com a 063 só depois do OK, proveniência).
- **Ramo I-64:** secção "Noite 11 · M2" (Backlog, Q-28, Testes V-233–V-236, proveniência com `a8e841e` e `2e083ee`).
- **Este ramo:** secção "Noite 11 · M3 e fecho".

## f) Publicado no GitHub (confirmação final)
Ver o fim da secção "Noite 11 · M3 e fecho" do SYNC, com o estado do CI de cada ramo à hora do fecho.
