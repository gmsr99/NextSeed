# Lançamento de janeiro de 2027: o que tem de estar feito

Lista única, escrita na noite 5 (11–12 dez 2026). Não abre nem liga nada: é o mapa para o Elton, o Gil e o jurista. Atualizar sempre que um ponto fica feito (data e quem).

## As 5 coisas que, se não estiverem feitas até 31 dez, adiam o lançamento

1. **B-13 · Emails de conta pelo Resend (Gil).** Hoje o Supabase envia cerca de 2 emails de confirmação por hora para o projeto inteiro. No dia de abrir, a terceira família da mesma hora fica sem conseguir criar conta. Passos no Missões do Gil (9 dez). Confirmar com o V-181.
2. **B-05 · Primeiro backup da base de dados (Gil).** Sem backup não se pode abrir a ninguém, nem fazer o T-12 nem a retenção. É preciso o `pg_dump` 17, o `gpg` e o `.env.backup` com a password da base de dados e a frase de cifra (guia em `docs/backup-semanal.md`; `./scripts/backup-semanal.sh --verificar` diz o que falta).
3. **Textos legais revistos e publicados (Elton e jurista).** Política de Privacidade e Termos (B-07, B-08), com o Fórum, a Agenda (concelho, Google Calendar), a tradição da família, os pagamentos e a retenção. Depende das respostas Q-01 (responsável e NIF), Q-02 (entidade de litígios), Q-04 (jurista) e das entradas do doc 04 que estão em "Por aplicar" no `docs/SYNC_GOOGLE_DOCS.md`. Com eles vai a **migração 028** (consentimentos, B-09).
4. **Faturas certificadas (Q-22, Elton e contabilista).** Sem um programa certificado que emita as faturas, a faturação não se liga. Pode abrir-se sem cobrar (todos com tudo), mas é uma decisão a tomar já.
5. **Decisão do Elton sobre o que abre no dia 1.** Navegação nova (`nav_v2`), arranque curto (`onboarding_v2`) e Fórum: testar no sábado 12 dez e na semana de 14 dez, e dizer no chat "abre X" ou "fica para depois". Sem esta decisão, o dia da abertura não tem guião.

## Flags fechadas

Nenhuma destas se liga sem o Elton dizer no chat "abre <nome>". O Claude faz o passo técnico.

| Flag | O que esconde | O que a bloqueia | Quem desbloqueia | Até quando | Como abrir |
|---|---|---|---|---|---|
| `nav_v2` (`NAV_V2_FAMILIAS` em `src/lib/navV2.ts`) | Navegação nova (5 entradas, atalhos /semana, /ano, /registo) | Teste do Elton (V-172 a V-175) | Elton | 31 dez | Mudar para `true`, testes, merge |
| `onboarding_v2` (`ONBOARDING_V2_FAMILIAS` em `src/lib/onboardingV2.ts`) | Caminho curto até ao 1.º plano | Teste do Elton (V-178, V-179) na semana de 14 dez | Elton | 31 dez | Mudar para `true`, testes, merge |
| `forum_config.aberto` | Fórum para as famílias (hoje veem "Fórum: em breve") | Política e Termos com o Fórum; teste da equipa (V-136 a V-142, V-169 a V-171, V-189) | Jurista, depois Elton | Dia da abertura ou depois | Fórum › Moderação › "Quem vê o Fórum" (o próprio Elton) |
| `calendar_sync_open` (`app_config`) | "Ver na Google Calendar" | Teste do Elton (V-163, V-164); linha na Política | Elton (e jurista para a Política) | 31 dez | `update public.app_config set calendar_sync_open = true where id;` |
| `billing_enabled` (`app_config`) | Pagamentos, "Plano e pagamento", `/planos` | Q-22, conta Stripe da entidade, DPA, chave de teste e depois live, Política | Elton, contabilista, Gil | Pode ficar para depois da abertura | Lista do dia em `docs/STRIPE_LIGAR.md` (passo 9) |
| `retention_enabled` (`app_config`) | Avisos e apagar fotos das contas grátis inativas | Q-23 (jurista: prazo, base legal); backup (B-05); OK explícito para apagar | Jurista, depois Elton | Não é preciso para abrir (a primeira conta só ficaria inativa 9 meses depois) | Só com OK explícito: `update public.app_config set retention_enabled = true where id;` e a tarefa que envia e apaga (por fazer) |
| `TRADICAO_FOR_ALL` (`src/hooks/useFamilyTradition.ts`) | Tradição da família para todas as famílias (hoje só a F-01 e a equipa) | Parecer jurídico (dados de convicções religiosas) e Política atualizada | Jurista, depois Elton | Não é preciso para abrir | Mudar para `true`, testes, merge |
| `DIREITOS_REVISTO` (`src/lib/direitosAccess.ts`) | Guia "Direitos e deveres" no Fórum › Lei e escola | Revisão jurídica (Q-20) | Jurista, depois Elton | Não é preciso para abrir | Mudar para `true`, testes, merge |

## Bloqueios conhecidos

| ID | O quê | Estado | Quem |
|---|---|---|---|
| B-13 | Emails de conta pelo SMTP do Resend; subir o limite para 30 por hora | **Urgente**, à espera do Gil (Missões do Gil, 9 dez) | Gil |
| B-05 | Primeiro backup (pg_dump 17, gpg, `.env.backup`) | Guia e script prontos; à espera do Gil | Gil |
| B-02 | Proteção contra passwords comprometidas | Só no plano Pro do Supabase; liga-se no dia em que passarmos a Pro (D-025) | Elton (decisão do plano), Gil |
| Q-22 | Programa de faturas certificado e em nome de quem | Sem resposta | Elton, contabilista |
| Q-23 | Retenção das contas grátis (prazo, base legal, o que se apaga) | Em ensaio, sem emails nem apagar | Jurista |
| Q-01, Q-02, Q-04, Q-20 | Responsável e NIF, entidade de litígios, quem é o jurista, quem revê "Direitos e deveres" | Sem resposta | Elton |
| B-07, B-08 | Política de Privacidade e Termos (com Fórum, Agenda e concelho, Google Calendar, tradição da família, Stripe, programa de arranque, retenção) | Rascunho no ramo `chore/textos-legais`; entradas do doc 04 em "Por aplicar" no SYNC | Elton, jurista |
| 028 | Consentimentos granulares (B-09) | Feito no ramo `feat/consentimentos`; vai com os textos legais | Gil aplica, depois dos textos |
| I-04 | Chave de teste do Stripe (`nexseed-stripe-test-key` na Keychain) para experimentar o Checkout antes do live | Por pôr | Elton ou Gil |
| I-03a | Nova sementeira da Agenda em janeiro (os eventos de dezembro passam) | Por fazer na 1.ª semana de janeiro; o Elton aprova na triagem | Claude, depois Elton |
| T-12 | Quem entra por convite ficava com uma família vazia (migração 035) | **Parado de propósito**: só com backup (B-05) e a previsão `docs/sql/035_previsao_limpeza.sql` vista pelo Elton | Gil e Elton |
| B-06 | DPA da Vercel | Falta aceitar | Gil |
| B-01, Q-03 | Gemini pago | Adiado até haver receita (D-013); o limite diário por família protege a quota | Elton |

## O dia da abertura, passo a passo

Na véspera:
1. Confirmar que o B-13, o B-05 e os textos legais estão feitos (pontos 1 a 3 do topo). Se algum faltar, não abrir.
2. Backup do dia (B-05) e confirmar que o ficheiro abre.
3. CI do `main` verde e nexseed.pt com a última versão.

No dia (com o Claude ou o Gil ao lado; cerca de 1 hora):
1. Publicar os textos legais (ramo `chore/textos-legais`, merge) e aplicar a migração 028 (consentimentos). Testar a criação de uma conta de teste: aparece o pedido de consentimento.
2. Abrir as flags decididas, uma de cada vez, cada uma com o seu merge ou comando (tabela acima). Ordem sugerida: `onboarding_v2`, `nav_v2`, `calendar_sync_open`, Fórum (por último, porque é o único sítio entre famílias).
3. Se a faturação abrir no mesmo dia: `docs/STRIPE_LIGAR.md`, do passo 4 ao 9.
4. Anunciar (email às famílias do piloto e à lista de espera, quando houver).

Logo a seguir (na primeira hora e no dia seguinte):
- Criar uma conta nova com um email real da equipa: o email de confirmação chega em português e em menos de 1 minuto (B-13).
- Fazer o percurso de uma família nova: arranque, crianças, 1.º plano, guardar, enviar por email.
- Fórum: ver a lista com as conversas da sementeira; a moderação recebe uma denúncia de teste.
- `/equipa/funil`: as contas novas aparecem.
- Registos das funções no Supabase (`generate-weekly-plan`, `send-weekly-plan`) sem erros novos; quota do Gemini longe do limite.
- Resend: número de emails do dia (o plano grátis tem cerca de 100 por dia para tudo).

Se correr mal: cada flag fecha-se com o mesmo passo ao contrário (mudar para `false` ou o `update … = false`). Nenhuma apaga dados.
