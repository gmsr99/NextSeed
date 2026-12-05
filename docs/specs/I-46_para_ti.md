# I-46 · "Para ti": cuidar de quem cuida

Pedido do Elton (chat de 27 nov e 5 dez 2026). Especificação completa no projeto claude.ai: `claude/CUI_01_Para_ti_Especificacao.md` (v0.3) e textos em `claude/CUI_02_Conteudos_v1.md` (v0.2). No projeto chama-se **CUI-01**; no backlog, **I-46**.

## Problema
Problema 3 (doc 01): a insegurança dos pais ("estou a fazer isto bem?"). A app tira-lhes trabalho, mas não cuida de quem cuida.

## Proposta (v1)
Último separador do menu, à parte, **"Para ti"** (grupo "Cuidar de quem cuida"). Duas camadas:
1. **A palavra da semana**: um texto curto que roda todas as segundas (8 palavras, 5 tipos; o mesmo tipo nunca em duas semanas seguidas; "reconhecer" no máximo 1 em 3). No Início aparece **uma linha** discreta ("A palavra desta semana, para ti." · Ler · Agora não) até a abrirem ou dispensarem; volta na semana seguinte.
2. **Percursos**: cada um é uma tensão real de quem educa em casa, com 5–6 leituras de ~3 min (a ideia, porque ajuda, a ferramenta em 3 passos, experimenta esta semana, se hoje não correu assim, a frase, a inspiração). Na v1: **Cuidar de ti** e **Os dois papéis**. Visto "Li esta" em cada leitura; o percurso mostra "N de M lidas".
3. **Quando é demais**: página de apoio, sempre à vista: alguém de confiança, o médico de família, a linha geral do SNS 24 e o 112. **Sem linhas de aconselhamento psicológico nem de crise** (decisão do Elton, 5 dez: a NexSeed não é autoridade de saúde; aponta para quem é, sem avaliar). Termina com a nota "não substituem o acompanhamento de um profissional de saúde" no fim do separador; não conta para o "N de M".

Três níveis, sempre com caminho de volta: `/para-ti` → `/para-ti/:percurso` → `/para-ti/:percurso/:leitura` (com "Seguinte").

## Critérios de aceitação
- Separador "Para ti" no fim do menu; só a equipa vê enquanto `PARA_TI_REVISTO` for `false` (o Elton revê os textos na app; depois muda-se para `true`).
- A palavra da semana é a mesma para todas as famílias, muda à segunda e respeita a rotação (testes em `src/lib/__tests__/paraTi.test.ts`).
- "Li esta" marca e desmarca; o estado fica guardado por adulto e aparece noutros dispositivos (migração 048). Antes da 048, guarda só no browser, sem erro.
- **Não há** pontos, streaks, emblemas, percentagens, notificações, emails nem lembretes.
- Nenhum dado de criança é lido ou guardado. Sem IA.

## Impacto técnico
- Conteúdo: `src/content/paraTi.ts` (ids estáveis: o visto fica guardado pelo id).
- Regras: `src/lib/paraTi.ts` (rotação, progresso, acesso).
- Página: `src/pages/ParaTi.tsx`; rotas em `App.tsx`; grupo no `AppSidebar`; linha no `Index`.
- BD: **048** `para_ti_leituras_lidas (user_id, family_id, leitura_id, lida_em)`, PK (user_id, leitura_id). RLS: cada adulto lê, cria e apaga só as suas linhas; `family_id = my_family_id()` ao criar. **Exceção consciente à regra "filtrar por family_id"**: as leituras são pessoais (dois adultos da mesma família leem coisas diferentes), como em `user_spaces` (047). Testes: `supabase/tests/060_para_ti.test.sql`. Reversão: `supabase/rollback/048_para_ti_leituras_lidas.sql` (apaga os vistos; só com OK).
- Espaços (I-45): rota da NexSeed. Quem usa só a Financinhas não vê o "Para ti" na v1.

## Riscos
- RGPD: só dados do adulto (que leituras leu). Baixo risco; acrescentar à lista de tratamentos do doc 04 quando abrir às famílias.
- Tom (doc 06): textos revistos pelo Elton antes de `PARA_TI_REVISTO = true`.
- Apoio: só a linha geral do SNS 24 (808 24 24 24) e o 112, números de serviço público estáveis.

## Esforço
S no código (+ uma migração pequena). O custo é o conteúdo: um percurso por mês, escrito pelo Claude e revisto pelo Elton.

## Depois (v2)
Mais percursos (A escola que ficou em ti, A tua infância à mesa, O olhar dos outros, Aprender ao lado, Os dias que não correm); vista "Caixa de ferramentas" pelas etiquetas; o fecho da semana com "teve dificuldade" sugere uma leitura; a palavra no email de domingo; o "Para ti" também no espaço da Financinhas.
