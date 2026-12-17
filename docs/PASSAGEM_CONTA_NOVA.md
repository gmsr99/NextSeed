# Passagem para a conta Claude nova (18 dez 2026)

Escrito na noite 11 (17 dez 2026), para a próxima sessão (noutra conta Claude) retomar sem perder nada. A partir de sexta, 18 dez às 09:00, o projeto passa para a conta nova. Tudo o que está aqui está no GitHub (`gmsr99/NextSeed`). Não há nada que só exista no Mac.

Sem dados de famílias, sem nomes reais e sem segredos (os tokens aparecem só pelo nome).

**Ordem de leitura para a sessão nova:** `CLAUDE.md` (regras, modo autónomo) → este ficheiro → `docs/RELATORIO_NOITE11_2026-12-18.md` → "Por aplicar" de `docs/SYNC_GOOGLE_DOCS.md` → `BACKLOG.md` (perguntas Q e missões).

---

## 1. Estado do main e da produção

| | Estado (17 dez 2026, noite) |
|---|---|
| `main` | `b54d0a9` "Merge: I-67 "Foi engano" no último "Vi isto" (noite 10)", 17 dez 01:01 UTC |
| CI "Testes" no `main` | verde (`b54d0a9`) |
| CI "Noturno" (job `matriz`) | vermelho desde 15 dez, já antes desta noite. Não bloqueia os merges, mas convém ver porquê (primeira coisa técnica a retomar, §8) |
| Produção (nexseed.pt, Vercel) | deployment Production do `b54d0a9` com sucesso a 17 dez, 01:08 UTC |
| Base de dados (Supabase `lqznbdfgyeikeepxgeoo`) | migrações aplicadas até à **061**. A 062 tem o código no `main`, mas **não está aplicada** (confirmado só a ler: a função `mission_mastery_undo_last` não existe). O código funciona sem ela (o "Foi engano" fica escondido) |
| Edge functions | nenhuma publicada nesta noite (regra da noite 11). Nada ficou por publicar das noites 10 e 11 (a R-19 fase b e a I-64 não têm edge functions) |

## 2. Migrações

- **Aplicadas na produção:** até à 061 (061 a 16 dez). As 029–033, 036–041, 043–061 estão confirmadas nos registos (`CLAUDE.md`, lista de migrações).
- **Por aplicar, por esta ordem de prioridade:**

| Migração | O quê | Onde está | O que falta antes | Quem dá o passo seguinte |
|---|---|---|---|---|
| **062** `062_missoes_foi_engano.sql` | "Foi engano" no último "Vi isto" das Missões (I-67) | já no `main` | Doc 04 (texto em `docs/SYNC_GOOGLE_DOCS.md`, secção "Noite 10 · I-67") e OK do Elton no chat para aplicar | Elton (doc 04 + OK) → agente aplica |
| **063** `063_documentos_escola.sql` | documentos para a escola guardados na conta (R-19 fase b, tabela `school_documents`) | ramo `feat/r-19-guardar-na-conta` | 1) Elton cola o texto do doc 04 (secção "Noite 11 · M1" do SYNC); 2) OK ao merge do ramo; 3) OK à migração. Testada com `db:test` (043–063) e reversão | Elton → agente (merge, depois migração a partir do `main`) |
| **028** `028_user_consents.sql` | consentimentos (`user_consents`) | ramo `feat/consentimentos` | textos legais revistos pelo jurista (B-07, B-08, Q-01–Q-04) | Elton / jurista |
| **035** | tira a família própria a quem entra por convite (T-12) | ramo `fix/convite-sem-onboarding` | **Parada por decisão do Elton (26 nov): apaga famílias.** O T-16 foi resolvido pela 043, por isso provavelmente já não é precisa. Só com backup e `docs/sql/035_previsao_limpeza.sql` visto pelo Elton | Elton decide se se abandona |

- **Próxima migração livre: 064** (teste SQL seguinte: `240_…`).
- Como aplicar (quando houver OK): a partir do `main`, `npm run db:test -- supabase/migrations/0NN_x.sql`; na produção, ensaio em `begin; … rollback;`, depois `begin; … commit;`; depois `npm run db:snapshot` e `npm run db:types`. Ver `CLAUDE.md`, "Acesso ao Supabase".

## 3. Ramos abertos (por juntar ao `main`)

Há 151 ramos no GitHub; todos os outros já entraram no `main`. Estes ainda não:

| Ramo | Último commit | O que tem | O que falta | Próximo passo de quem |
|---|---|---|---|---|
| `feat/r-19-guardar-na-conta` | 17 dez (noite 11) | R-19 fase b: documentos para a escola guardados na conta, migração 063, ponte com o aparelho, apagar da conta, testes (unitários, `db:test`, e2e no CI), V-228–V-232 | OK ao merge; doc 04; depois a 063 | **Elton** (OK) |
| `feat/i-64-financinhas-idades` | 17 dez (noite 11) | I-64: aos 5–6 sem Desafio da Semana; frascos aos poucos (`jarsFor`); spec `docs/specs/I-64.md`; V-233–V-236; sem migração | OK ao merge; resposta à Q-28 (sessão do ❤️ aos 5–6) | **Elton** (OK + Q-28) |
| `chore/passagem-conta-nova` | 17 dez (noite 11) | este ficheiro e o relatório da noite 11 | só documentação; pode entrar no `main` com qualquer OK | **Elton** (OK) |
| `chore/textos-legais` | 16 dez | rascunhos da Política de Privacidade e Termos (B-07, B-08) e o parágrafo do I-29 | revisão jurídica; Q-01–Q-04 | **Elton / jurista** |
| `feat/consentimentos` | 14 nov | migração 028 e consentimentos no export | vai junto com os textos legais | **Elton / jurista** |
| `feat/agenda-sementeira-jan2027` | 15 dez | I-03b: spec e `supabase/seeds/041_agenda_sementeira_jan2027.sql` (eventos de exemplo da agenda) | decisão de aplicar a sementeira (escreve dados) | **Elton** |
| `chore/docs-fonte-unica` | 13 dez | Google Docs como fonte única (apaga ~600 linhas de ficheiros espelho) | decisão do Elton; com a mudança de conta, é melhor manter os ficheiros no repositório | **Elton** (provavelmente abandonar) |
| `fix/convite-membro-erro` | 22 nov | correção na edge function `invite-family-member` | confirmar se ainda se aplica ao `main` atual; publicar a função a partir do `main` | **agente** (verificar) |
| `fix/convite-sem-onboarding` | 26 nov | migração 035 (T-12) | parada (ver §2) | **Elton** (abandonar?) |
| `feat/tradicao-para-todos` | 29 nov | I-08: Tradição sem convite | ver se ainda faz falta (I-08 continua no backlog) | **agente** (comparar com o `main`) |
| `fix/indice-por-temas` | 30 nov | P-36/P-37/P-41 | já estão no RESOLVIDO: provavelmente substituído | **agente** (confirmar e apagar com OK) |
| `feat/ver-mundo-dia-escolhido` | 27 nov | P-31 | já no RESOLVIDO: provavelmente substituído | **agente** (confirmar e apagar com OK) |
| `chore/backlog-testes-22nov` | 22 nov | arrumação antiga do backlog e dos testes | substituído pela arrumação de 11 dez | **agente** (confirmar e apagar com OK) |

Apagar ramos no GitHub não está pedido: fica para quando o Elton quiser arrumar.

## 4. Flags fechadas e quem as abre

Ninguém liga nenhuma destas para as famílias sem o OK do Elton no chat (o agente executa).

| Flag | Onde | Estado | Notas |
|---|---|---|---|
| `NAV_V2_FAMILIAS` | `src/lib/navV2.ts` | `false` (só equipa) | navegação nova |
| `ONBOARDING_V2_FAMILIAS` | `src/lib/onboardingV2.ts` | `false` (só equipa) | arranque novo |
| `billing_enabled` | `app_config` (produção) | `false` | Stripe; só com `docs/STRIPE_LIGAR.md` |
| `retention_enabled` | `app_config` | `false` | retenção (I-04) |
| `calendar_sync_open` | `app_config` | `false` | endereços da agenda (I-52) |
| `team_mfa_required` | `app_config` | `false` | MFA para a equipa (T-32); o Gil/Elton ativam o MFA primeiro |
| `forum_config.aberto` | `forum_config` | `false` | Fórum só para a equipa |
| `free_features` | `app_config` | lista: forum, agenda_comunidade, agenda_familia, para_ti, diario, exportar_dados, plano_experiencia, rumo_previsualizacao, financinhas_trilho_1 | o que fica gratuito quando a faturação ligar |

## 5. Próximos IDs livres

Verificados no `main` e em todos os ramos abertos (incluindo os da noite 11):

| Tipo | Último usado | Próximo livre |
|---|---|---|
| Testes (V) | V-236 | **V-237** |
| Migração | 063 | **064** (teste SQL `240_…`) |
| Ideias (I) | I-67 | **I-68** |
| Plano (P) | P-54 | **P-55** |
| Portefólio (R) | R-19 | **R-20** |
| Técnico (T) | T-35 | **T-36** |
| Bloqueantes (B) | B-14 | **B-15** |
| Perguntas (Q) | Q-28 | **Q-29** |

## 6. Tokens (só nomes; nunca os valores)

| Nome na Keychain do Mac | Para quê | Estado (17 dez) |
|---|---|---|
| `nexseed-supabase-token` | API do Supabase (SQL, migrações, edge functions) | existe e funciona (200) |
| `nexseed-demo-password` | password da conta de demonstração (C1, C2) | existe |
| `nexseed-demo2-password` | password da segunda conta de demonstração | existe |
| `nexseed-vercel-token` | API da Vercel (deploys, variáveis) | **não está neste Mac**. O estado da produção leu-se pela API pública do GitHub (deployments). Pedir ao Gil se for preciso mexer na Vercel |

Na conta Claude nova, se a sessão correr noutro computador ou na nuvem, a Keychain não vem junto: pedir os tokens ao Gil/Elton e guardá-los como diz o `CLAUDE.md`. Não há `gh` (GitHub CLI) neste Mac; o CI lê-se pela API pública do GitHub.

## 7. "Por aplicar" do SYNC, completo e por ordem

Tudo em `docs/SYNC_GOOGLE_DOCS.md`, secção "Por aplicar" (o agente não abre os Google Docs: o Elton aplica e diz no chat). Pela ordem em que aparecem (as duas primeiras estão nos ramos da noite 11):

1. **Noite 11 · M1 · R-19 fase b** (no ramo `feat/r-19-guardar-na-conta`): Backlog (linha R-19, data), Testes V-228–V-232 (depois do merge e da 063), **doc 04 (substituir a linha "Documentos para a escola"; antes da 063)**, Missões do Gil (063 só depois do OK), proveniência.
2. **Noite 11 · M2 · I-64** (no ramo `feat/i-64-financinhas-idades`): Backlog (linha I-64, Q-28 nova, data), Testes V-233–V-236 (depois do merge), proveniência.
3. **Noite 11 · M3 e fecho** (neste ramo): proveniência dos commits de documentação.
4. **Noite 10 · R-19 abrir para todas as famílias**: já está no `main` (merge de 17 dez, 00:57, "OK aos dois"); falta passar no Backlog, nos Testes e a linha de proveniência com o "Aprovado por".
5. **Noite 10 · I-67 "Foi engano"**: no `main`; falta doc 04, Missões do Gil (062 só depois do OK), Testes e proveniência.
6. **Noite 9 · I-29 completo**: aplicado em parte a 16 dez; falta Testes V-215–V-219 e as linhas do Sheet de proveniência.
7. **Noite 8 · P-17 e T-34**: já no `main`; falta Backlog (estado), Testes V-210–V-214 e proveniência.
8. **R-19 (13 dez)**: entradas do Backlog e Testes da fase a.
9. **Arrumação de 11 dez** (BACKLOG/TESTES/RESOLVIDO) e o doc 04 do I-56.
10. **Registo seguinte (11 dez)** e os blocos de doc 04 das noites 1, 2, 3 e 5.
11. **Noite 6** (Passo 0, T-32, I-57, I-56, P-51–P-54, T-33, Parte 2: R-07, P-04, B-05, B-13), com a proveniência de cada.
12. **Noite 7 e 7b** (P-04 publicado, 060 aplicada), proveniência.

O Sheet de proveniência está parado nas entradas de 11 dez: as noites 6 a 11 entram de uma vez.

## 8. As três primeiras coisas a retomar

1. **Pedir ao Elton os OK pendentes** (estão no topo do relatório da noite 11): merge de `feat/r-19-guardar-na-conta`, doc 04 e migração 063; merge de `feat/i-64-financinhas-idades` e resposta à Q-28; doc 04 e OK para a 062 (já no `main`). Com cada OK: merge com `Aprovado:` e a frase do chat, confirmar a produção, aplicar a migração a partir do `main`.
2. **Pôr o "Noturno" verde outra vez** (job `matriz`, vermelho desde 15 dez): ler o registo do CI, corrigir num ramo `fix/…`. Um vermelho antigo esconde erros novos.
3. **Arrumar os ramos antigos** (§3): confirmar quais já foram substituídos (`fix/indice-por-temas`, `feat/ver-mundo-dia-escolhido`, `chore/backlog-testes-22nov`, provavelmente `fix/convite-sem-onboarding` e `chore/docs-fonte-unica`) e propor ao Elton apagá-los; ver se `fix/convite-membro-erro` e `feat/tradicao-para-todos` ainda fazem falta.
