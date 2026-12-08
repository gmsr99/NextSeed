# I-47 fase B · Fórum: encontrar e proteger

Pedido do Elton (missão da noite 2, 9 dez 2026). Continua `docs/specs/I-47_forum.md` (§2.6, §2.7 e §6, fase B). **O Fórum continua fechado às famílias** (`forum_config.aberto = false`).

## Proposta e critérios
1. **Pesquisa** nas conversas e respostas, em português e sem os acentos a atrapalhar ("ferias" encontra "férias"): configuração `public.pt_unaccent` (portuguese + unaccent), colunas `search_tsv` geradas, índices GIN, `forum_search(q, limite, início)` com excerto e paginação. SECURITY INVOKER: a RLS do Fórum aplica-se (fechado → só a equipa; escondidas → só o autor e a equipa).
2. **"Já se falou disto?"**: ao escrever o título (8+ caracteres, 500 ms de espera), até 3 conversas parecidas (`forum_similar`, pg_trgm + pesquisa). Nunca impede publicar.
3. **Aviso do nome da criança**: no browser, com os nomes que a app já tem da própria família (primeiro nome, 3+ letras, palavra inteira, sem ligar a acentos nem maiúsculas). "Escreveste o nome de uma criança. Queres trocar pela idade?" com "Trocar pela idade" ("A Inês" → "A criança de 7 anos"). Nada é enviado. Em conversa nova, resposta e edição.
4. **Novidades**: linha discreta no Início ("N conversas com respostas novas no Fórum") e uma linha no lembrete de domingo, os dois só com o Fórum aberto ou para a equipa, e só quando há novidades (`forum_unread_count`, `forum_unread_count_for` só para o service role). O email não leva títulos nem nomes.
5. **Perto de nós**: filtro por região e por concelho (o seletor da Agenda), sem guardar localização. Ao abrir uma conversa em Perto de nós, concelho opcional, que propõe a região (por distrito, aproximação às NUTS II).
6. **Textos**: "Área Metropolitana de Lisboa" (como na spec), "socialização" no Dia a dia, "Boas-vindas ao Fórum" (neutro). Sementeira (`supabase/seeds/049_forum_sementeira.sql`) completa: o comando está no relatório da noite 2; não corrida (insere dados na produção).

## Impacto técnico
- BD: **054** (extensões `unaccent` e `pg_trgm` no esquema `extensions`, `forum_unaccent`, `pt_unaccent`, colunas e índices, `forum_search`, `forum_similar`, `forum_unread_count_for`). Reversão e testes (`120_forum_pesquisa.test.sql`). Os testes de BD passam a correr num Postgres em UTF-8 (como a produção).
- Front: `useForumSearch`, `ForumSearchResults`, `ChildNameWarning` + `src/lib/childNameGuard.ts`, `ForumNewsCard`, filtro em `Forum.tsx`, `NewTopicDialog`, `ForumTopic`.
- Edge: `send-sunday-reminder` (linha do Fórum).

## RGPD
Nada novo guardado. O aviso do nome corre só no aparelho. A pesquisa respeita a mesma RLS.

## Esforço
M.
