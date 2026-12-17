# R-19 fase b · Documentos para a escola guardados na conta (sem IA)

Pedido do Elton (missão 1 da noite 11, 17 dez 2026). Ramo `feat/r-19-guardar-na-conta`, a partir de `feat/r-19-abrir-documentos` (a fase a aberta às famílias ainda não estava no `main`). Migração 063. Sem IA e sem edge functions novas.

## Problema
A ficha da família e os rascunhos (relatório do período e projeto educativo) ficam só no `localStorage` do navegador. Perdem-se ao mudar de aparelho ou ao limpar o navegador, e dois adultos da mesma família (por exemplo, quem escreve no computador e quem revê no telemóvel) não conseguem trabalhar no mesmo relatório.

## Proposta
- **Tabela `school_documents`** (migração 063): uma linha por documento e criança. `kind` é `ficha`, `relatorio` ou `projeto`; `period` diz qual (vazio na ficha; `AAAA-MM-DD:AAAA-MM-DD` no relatório; o ano letivo, por exemplo `2026/2027`, no projeto); `data` (jsonb) é o documento tal como a página o edita; `updated_at` e `updated_by` são preenchidos pela base de dados. Única por `(child_id, kind, period)`.
- **RLS por família** com `my_family_id()`: ler, criar, alterar e apagar só na própria família, e só para crianças da família. A equipa não lê. Cai em cascata com a família e com a criança. Entra no export (`_shared/exportTables.ts`) e na matriz RLS.
- **A página escolhe onde guarda (ponte):**
  - sem a 063 na produção, a tabela não existe (PostgREST `PGRST205`/`42P01`) e a página funciona exatamente como hoje (`localStorage`, mesma caixa "Os rascunhos ficam só neste aparelho");
  - com a 063, grava na conta: gravação automática 1 s depois da última alteração, com a indicação "A guardar…" / "Guardado" (e "Não foi possível guardar. Tentamos outra vez." se falhar). Deixa de escrever no aparelho.
- **Rascunhos que já estão no aparelho** (primeira abertura com a 063):
  - só no aparelho → caixa "Há rascunhos neste aparelho que ainda não estão na conta", com o botão "Guardar na conta o que está neste aparelho" e "Agora não". É o adulto que escolhe;
  - no aparelho e na conta, diferentes → para cada documento, as duas datas ("Neste aparelho: …" / "Na conta: …") e dois botões: "Guardar o deste aparelho na conta" ou "Ficar com o da conta". Nunca se sobrepõe nada sem perguntar;
  - iguais → nada a perguntar.
  - Depois de o adulto decidir, o aparelho guarda uma marca (`nexseed:docs-escola:v1:feito:…`, com um resumo do conteúdo) para não voltar a perguntar o mesmo. Se o rascunho do aparelho mudar depois disso, volta a perguntar. A marca sai com "Apagar os rascunhos deste aparelho".
  - Os rascunhos antigos não têm data; aparecem como "data desconhecida (antes de 18 dez)". Os novos guardam `savedAt`.
- **Fotos:** guardam-se só os caminhos das fotos escolhidas no bucket privado (`{family_id}/{activity_id}/{ficheiro}`), nunca as imagens nem os endereços assinados. As escolhas antigas (`<atividade>:<índice>`) passam a caminho quando a página as encontra. Antes de gravar, tudo o que pareça um endereço (`http…`, `data:`) é retirado.
- **Apagar:** com a 063, aparece "Apagar estes documentos" (apaga da conta a ficha e os rascunhos de todas as crianças da família), com confirmação na própria página. O botão "Apagar os rascunhos deste aparelho" fica.
- **Ao Gemini não vai nada.** Nenhuma edge function nova; a página continua sem chamar `/functions/v1/`.

## Critérios de aceitação
1. Sem a 063, a página comporta-se como na fase a (testes atuais e um teste da ponte).
2. Com a 063, uma alteração na ficha aparece como "Guardado" e, noutro navegador (sem `localStorage`), a ficha volta com o mesmo texto.
3. Com rascunho só no aparelho, aparece "Guardar na conta o que está neste aparelho"; depois de tocar, o documento está na conta e a caixa não volta.
4. Com rascunho diferente no aparelho e na conta, aparecem as duas datas e nada muda até o adulto escolher.
5. Nenhum `data` gravado tem endereços de fotos nem imagens: só caminhos do bucket.
6. "Apagar estes documentos" pede confirmação e, depois, a conta fica sem documentos desta família; o aparelho não muda.
7. Outra família, a equipa e `anon` não leem nem escrevem (db:test, matriz 150); apagar a criança ou a família apaga os documentos (db:test 160 e 230).

## Impacto
- **BD:** migração 063 (tabela, índices, RLS, gatilho de `updated_at`/`updated_by`, `grant`s). Reversão em `supabase/rollback/063_documentos_escola.sql` (apaga os documentos guardados: só com OK e backup).
- **Export:** `school_documents` por `family_id`.
- **Apagamento:** `on delete cascade` em `family_id` e `child_id`; `updated_by` passa a `null` se o adulto sair.
- **Código:** `src/lib/schoolDocs/accountStore.ts` (novo: leitura, gravação, apagar, conflitos), `storage.ts` (datas e marcas), `compose.ts` (fotos por caminho), `SchoolDocuments.tsx`.

## Riscos
- **RGPD:** a ficha tem o nome completo da criança e do responsável, a escola e a localidade, e os rascunhos têm texto sobre a criança. Passam a estar no servidor (UE, mesmo Supabase das outras tabelas), com RLS por família, no export e apagados em cascata. A equipa não lê. Nada vai à IA nem a terceiros. Doc 04 atualizado antes da 063 na produção (SYNC).
- **Dois adultos ao mesmo tempo:** ganha a última gravação (o mesmo que hoje nos outros formulários). A página recarrega da conta ao abrir. Edição em simultâneo com aviso de conflito fica para depois, se fizer falta.
- **Regressões:** a ponte mantém o comportamento atual sem a 063; os PDF não mudam.

## Esforço
M.
