# Relatório da semana · 8 a 13 de dezembro de 2026

Seis noites de trabalho autónomo (noite 6 acabada a 14 dez). Os detalhes de cada noite estão em `docs/RELATORIO_NOITE1_2026-12-09.md` a `docs/RELATORIO_NOITE6_2026-12-12.md`.

## Resumo para o Elton

**Pronto para janeiro?** Quase. O produto está pronto: plano semanal, Rumo do ano, Diário, portefólio, relatórios (agora também compactos para imprimir), Financinhas, Fórum, pagamentos (desligados) e CRM da equipa. A segurança foi revista, e a app é testada todas as noites em 7 combinações de browser e ecrã. **Faltam três coisas que não são de código**, e todas bloqueiam o lançamento:
1. **o primeiro backup** (B-05), pelo Gil;
2. **os emails de confirmação de conta pelo Resend** (B-13), pelo Gil, com uma lista de 2 minutos;
3. **os textos legais e a decisão de cobrar** (B-07/B-08, Q-22, Q-23), por ti, com o jurista e o contabilista.

**Bloqueado, e por quem**
| O quê | Quem | Porquê |
|---|---|---|
| Primeiro backup (B-05) | Gil | Faltam no Mac dele o `pg_dump` 17, o `gpg` e o `.env.backup`; o `--verificar` diz o que falta |
| Emails de conta pelo Resend (B-13) | Gil | Mudar o SMTP do Auth é uma definição do Supabase; neste Mac não há chave do Resend. Lista de 2 minutos no SYNC (Missões do Gil) |
| Token da Vercel, recomendações do Auth, HSTS com subdomínios | Gil | Definições da Vercel e do Auth (T-32) |
| Verificação em dois passos obrigatória para a equipa | Elton e Andrea | Cada um liga os dois passos em Definições; depois, pedir para ligar a regra (`team_mfa_required`) |
| Importar o Sheet real de parceiros no CRM | Elton | A importação foi ensaiada só com um CSV fictício, como pediste |
| Textos legais, faturação, retenção | Elton (+ jurista, contabilista) | Q-01 a Q-04, Q-22, Q-23 |
| Navegação nova e arranque curto para as famílias | Elton | Esperam pelos teus testes (V-172 a V-178) |
| Thinking da IA na cobertura (P-05) | Elton | Q-25 |
| Áreas do pré-escolar por criança | Elton | Q-26 |

**As próximas 5 coisas**
1. Gil: backup (B-05) e Resend (B-13). São as duas linhas vermelhas do lançamento.
2. Elton e Andrea: ligar os dois passos e pedir a regra obrigatória para a equipa (V-201).
3. Elton: testar as notas respondidas (V-197 a V-200) e o compacto para imprimir (V-205); importar o Sheet no CRM (V-193 a V-196).
4. P-04: minutos por dia por criança e inverno/verão. A spec está pronta (migração 060); é 1 dia de trabalho.
5. T-34 antes de 31 jan: versões maiores das dependências com alertas. Senão, o CI volta a falhar.

---

## a) O que foi feito na semana, por noite

| Noite | O quê | IDs |
|---|---|---|
| 1 (8 dez) | Pagamentos com o Stripe (desligados), programa de arranque, agenda na Google Calendar | I-04, I-51, I-52 |
| 2 (9 dez) | Feedback da Financinhas, "Para ti" pronto a crescer, Fórum fase B (pesquisa), Safari no CI | I-53, I-54, I-47 |
| 3 (10 dez) | Navegação nova e arranque curto (só equipa), matriz grátis/pago final, semana de experiência | I-55, I-04, I-58 |
| 4 (11 dez) | Junção do plano com a IA pelo id do bloco, polimento do Planeador, "Para ti" lote 2, importação do histórico da Financinhas, Escape das janelas | T-26, I-55, I-54, I-39 a I-44, T-23 |
| 5 (11 dez) | Recurso do Gemini, "guardado" só depois de gravar, CI estável, sinais da Financinhas a partir do Diário, marcos, lista do lançamento | T-30, T-31, T-28, T-29, I-23, R-05 |
| 6 (11–14 dez) | Segurança, códigos de origem, CRM da equipa, testes em 7 browsers e ecrãs, CSP obrigatória, as 4 notas do Elton, compacto para imprimir | T-32, I-57, I-56, T-33, P-51 a P-54, R-07 |

Fora das noites, outra sessão publicou a 14 dez os documentos para a escola, fase a (R-19, só equipa).

## b) Migrações e funções da semana (verificado na produção a 14 dez, só leitura)
- Migrações 050 a 059 aplicadas. As **19 tabelas novas** existem, todas com RLS ligada e com políticas. Em toda a base há 78 tabelas, nenhuma sem RLS.
- **Nenhuma função privilegiada** (SECURITY DEFINER) pode ser chamada por quem não tem sessão.
- **15 edge functions ativas.** Só `stripe-webhook` e `calendar-feed` aceitam pedidos sem login, como está previsto e documentado. As que mudaram com o T-32 foram publicadas a partir do `main`; `crm-weekly-digest` está agendada para segunda às 08:00 de Lisboa.

## c) Testes novos para ti (Doc "Testes NexSeed")
V-159 a V-205 ao longo da semana. Os da noite 6: V-193 a V-196 (CRM), V-197 a V-200 (as tuas 4 notas), V-201 (dois passos), V-202 (códigos de origem) e V-205 (compacto para imprimir). O texto está no `TESTES.md`.

## d) Decisões tomadas sozinho na semana (para confirmares)
Estão em cada relatório de noite, na secção d). As da noite 6 estão no `docs/RELATORIO_NOITE6_2026-12-12.md`.

## e) Proveniência
As linhas para o Sheet estão em `docs/SYNC_GOOGLE_DOCS.md`, uma entrada por missão.

## Segurança e testes
- **Segurança (T-32):** 0 achados críticos. Os 3 altos e 5 dos 8 médios estão corrigidos. Dos outros médios: nas dependências, ficam 4 alertas aceites até 31 jan (T-34); a configuração do Auth fica para o Gil decidir; e os pedidos à IA estão aceites por agora, com limites por sessão e por dia. Os baixos estão arrumados ou registados. A CSP é obrigatória desde 14 dez, e o CI procura segredos e dependências com alertas graves em cada PR. O plano para uma violação de dados (CNPD em 72 h) está em `docs/SEGURANCA.md`.
- **Testes (T-33):** em cada PR correm o typecheck, o lint, 886 testes unitários, o `db:test` (a matriz de RLS de todas as tabelas, o apagamento em cascata e as migrações) e os testes ponta a ponta da equipa com um Supabase local.
  - Todas as noites corre a matriz em 7 projetos (Firefox, WebKit iPhone e Chromium em 5 ecrãs), com famílias fictícias, datas difíceis e falhas de rede, mais uma volta só de leitura em nexseed.pt. A 14 dez ficou verde em tudo.
  - Corri a bateria local 3 vezes seguidas (typecheck, lint, unitários e `db:test`), sem falhas. Em nexseed.pt, a última volta dos testes ponta a ponta deu 75 a passar e 0 falhas (o detalhe está no relatório da noite 6).
