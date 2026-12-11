# I-57 · Códigos de origem por canal

Pedido: Doc Prompts Antigravity (noite 4 da semana), noite 6 (11 dez 2026). Medir o lançamento de janeiro por canal.

## Problema
Em janeiro a NexSeed vai divulgar-se por vários canais (Instagram, grupos, parceiros, eventos). Hoje não há forma de saber de onde vêm as famílias nem quais chegam a usar a app.

## Proposta (a versão mais pequena)
- A equipa cria um **código** (ex.: `MAESINSTA`) com um **canal**. A ligação é `nexseed.pt/r/MAESINSTA` ou `nexseed.pt/?origem=MAESINSTA`.
- Quem abre a ligação fica com o código guardado **neste separador do browser** (sessionStorage, dentro de try/catch; sem cookies, sem terceiros) até criar conta. Um código mal escrito ou inexistente é ignorado em silêncio.
- No registo, o código vai nos metadados da conta; a base de dados só o grava em `families.signup_source` se existir e estiver ativo. Grava-se **uma vez** e não muda depois.
- Página da equipa **Códigos de origem** (`/equipa/codigos`): criar código, copiar a ligação, ativar/desativar, e ver por código **quantas famílias entraram** e **quantas ativaram** (geraram o 1.º plano com atividades). Só números.

## Base de dados (migração 057, aditiva)
- `referral_codes`: `id`, `code` (maiúsculas, 2–32, letras, números, `-` e `_`, único), `channel` (`instagram`, `facebook`, `whatsapp`, `youtube`, `site`, `email`, `presencial`, `parceiro`, `imprensa`, `outro`), `crm_org_id` (opcional; ligado no I-56), `active`, `stripe_promotion_code` (opcional, sem uso), `created_by`, `created_at`.
- `families.signup_source text` (nula). Gatilho antes de inserir: lê `origem` dos metadados da conta e grava o código se for válido e ativo. Gatilho antes de alterar: o valor não muda depois de gravado (nem pela família nem pela app).
- RLS: `referral_codes` só para a equipa (`is_team_admin()`), 4 operações; famílias, convidados e anon não veem nada. A família vê a sua origem por já ver a sua linha de `families`.
- `origin_code_stats(ids uuid[] default null, desde timestamptz default null)` → `(code_id, registos, ativacoes)`, SECURITY DEFINER, só equipa, nunca devolve ids nem nomes de famílias (ponto de ligação do I-56, secção 10).

## Critérios de aceitação
- `?origem=X` e `/r/X` guardam o código; `/r/X` leva ao registo; código inválido não faz nada nem mostra erro.
- Conta criada com código ativo → `signup_source` gravado; inativo ou inexistente → nulo. Não se consegue mudar depois.
- Família, convidado e anon: zero linhas em `referral_codes`; `origin_code_stats` recusado.
- A página mostra os números certos para um código de teste (e2e local com dados fictícios).

## RGPD (doc 04)
Só se guarda o código do canal por onde a família chegou (não quem a enviou, nem o percurso no site). Sem cookies. A equipa vê só contagens. Apaga-se com a conta. Entrada no doc 04 no SYNC.

## Esforço
M. Riscos: o gatilho novo corre em cada família criada; testado no db:test (com e sem código, código inativo, metadados estranhos). Não mexe no `handle_new_user_family`.
