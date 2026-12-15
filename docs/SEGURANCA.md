# Segurança da NexSeed (T-32)

Auditoria de 11 dez 2026 (noite 6), na produção, só leitura. O detalhe dos achados fica fora do repositório (`docs/privado/`, no Mac do Elton). Aqui fica só a gravidade, o estado e o que fazer.

## Resumo
- **Nenhum achado crítico.** Nenhum segredo no histórico do git (gitleaks, 394 commits) nem no código publicado (só a chave pública do Supabase).
- Todas as 71 tabelas têm RLS; as funções SECURITY DEFINER têm `search_path` fixo e nenhuma é executável por anon; não há vistas.
- 3 achados altos e 5 médios corrigidos em código e na migração 059. Ficam abertos 2 médios (configuração do Auth, que é do Gil, e a montagem do prompt do plano no cliente, aceite por agora) e alguns baixos.

## Achados

| ID | Gravidade | Área | Estado |
|---|---|---|---|
| A1 | Alto | Edge function da cobertura curricular | Corrigido (T-32) |
| A2 | Alto | Exportação de dados (contas da equipa) | Corrigido (T-32) |
| A3 | Alto | Fotos: metadados de localização | Corrigido (T-32) |
| M1 | Médio | CORS das edge functions | Corrigido (T-32) |
| M2 | Médio | Registos e mensagens de erro das edge functions | Corrigido (T-32) |
| M3 | Médio | Storage: limites do bucket das fotos | Corrigido (migração 059) |
| M4 | Médio | Cabeçalhos de segurança do site | Corrigido (vercel.json); CSP obrigatória desde 14 dez |
| M5 | Médio | Tabelas fora da exportação | Corrigido (T-32) |
| M6 | Médio | Configuração do Auth | Aberto: recomendações para o Gil (abaixo) |
| M7 | Médio | Dependências (npm audit) | 31 de 36 resolvidos; 4 aceites com prazo (T-34) |
| M8 | Médio | Pedidos à IA do plano | Aceite por agora: limitado por sessão e quota diária |
| B1–B7 | Baixo | Arrumação (políticas, grants, HEIC, ligações assinadas, Vercel) | Ver detalhe privado; 1 corrigido |

O commit que corrige cada um está no registo de proveniência (SYNC, noite 6).

## O que ficou a proteger a app (e os testes que o provam)
- **RLS de todas as tabelas** (`supabase/tests/150_matriz_rls.test.sql`): anon, outra família, membro convidado, responsável e equipa × ler, criar, alterar e apagar. Uma tabela nova sem classe faz o teste falhar. Corre no `npm run db:test` e no CI.
- **Apagar a conta apaga tudo** (`160_apagamento_cascata.test.sql`): cada coluna que liga uma linha a uma família, criança ou pessoa cai em cascata. Exceções conscientes, que ficam anónimas: eventos de uso, tópicos do Fórum, denúncias e eventos públicos da Agenda.
- **Exportação completa** (`src/lib/__tests__/exportTables.test.ts`): falha se uma tabela com dados de famílias ficar fora do export sem motivo escrito.
- **Fotos sem EXIF** (`imageCompression.test.ts`): uma foto com localização GPS sobe sem ela, mesmo quando o browser não consegue re-codificar.
- **Eventos de uso sem dados pessoais** (`analyticsPrivacy.test.ts`): nada com email, nada com mais de 60 caracteres. Na produção: 2 897 eventos, 0 com email, 0 longos.
- **Edge functions**: CORS só para nexseed.pt, as pré-visualizações do projeto e o servidor local (`edgeSecurity.test.ts`); limite de pedidos em todas as que fazem trabalho caro ou sensível; erros genéricos para fora; registos sem emails nem textos. `verify_jwt` ligado em todas, exceto `stripe-webhook` e `calendar-feed` (exceções conscientes, CLAUDE.md).
- **CI**: gitleaks em todo o histórico e `npm audit` de nível alto fazem falhar o build (job `seguranca`).

## Verificação em dois passos
- **Para todos:** Definições › Verificação em dois passos (app de códigos: Google Authenticator, Microsoft Authenticator, 1Password).
- **Obrigatória para a equipa** (páginas `/equipa/*`, `/admin/*`, triagem da Agenda e moderação do Fórum) quando `app_config.team_mfa_required = true`. Hoje está **desligada**. Com ela ligada, a base de dados também a exige: `is_team_admin()` só passa com a sessão no segundo passo (aal2), por isso nenhuma política da equipa abre sem ele.
- **Como se liga (Elton e Andrea):**
  1. Cada um liga a verificação em dois passos em Definições (2 minutos, com o telemóvel).
  2. Dizem no chat "liga os dois passos da equipa". O agente confirma que os dois têm um fator verificado e corre `update app_config set team_mfa_required = true;`.
  3. Na próxima vez que abrirem uma página da equipa, a app pede o código.
  - Para desligar (por exemplo, telemóvel perdido): `update app_config set team_mfa_required = false;` (agente, com OK no chat) e o Gil apaga o fator no painel do Supabase (Authentication › Users).

## Cabeçalhos do site (vercel.json)
HSTS (1 ano), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (câmara e microfone desligados; localização só no próprio site, para a Agenda), `X-Frame-Options: DENY` e `frame-ancestors 'none'`.
A **CSP completa** esteve em modo de relatório de 11 a 14 dez (0 avisos nas páginas principais em nexseed.pt) e passou a **obrigatória** a 14 dez (noite 6, merge `12635b4c0c`). Duas entradas a mais que o modo de relatório não mostrava, porque a volta às páginas não gera PDFs: `'wasm-unsafe-eval'` em `script-src` e `data:` em `connect-src` (o layout dos PDFs usa WebAssembly, carregado de um endereço `data:`). O teste `e2e/situacoes/csp.spec.ts` aplica a CSP do `vercel.json` e gera um PDF e uma foto; o teste noturno em nexseed.pt falha se houver avisos da CSP.
Por decidir com o Gil: `includeSubDomains` no HSTS (só se todos os subdomínios de nexseed.pt servirem HTTPS).

## Auth: recomendações (só leitura; não mudámos nada)
1. Palavra-passe com pelo menos 8 caracteres (hoje 6) e letras e números.
2. Ligar a verificação de palavras-passe que já apareceram em fugas (HIBP; precisa do plano Pro, B-02).
3. Pedir a palavra-passe outra vez antes de a mudar (reautenticação).
4. CAPTCHA no registo e no login antes da campanha de janeiro (Cloudflare Turnstile, sem cookies de rastreio).
5. SMTP próprio (B-13), que também resolve o limite de 2 emails por hora.
6. Acrescentar os endereços das pré-visualizações à lista de redirecionamentos, se a equipa quiser testar emails nelas.
7. Sessões: hoje sem limite de tempo; para a equipa, considerar 12 h de inatividade.

## Dependências
`npm audit fix` aplicou só patches e minors; `zod` saiu (não era usado). Ficam 4 alertas, com exceção até 31 jan 2027 em `scripts/audit-allowlist.json`: um do react-router (afeta só o browser de quem abre o endereço) e três de ferramentas que só correm nos testes e no servidor local (vitest, vite). Resolvem-se com versões maiores: **T-34**. **Resolvidos a 16 dez 2026 (T-34, ramo `chore/t-34-versoes-maiores`):** react-router 7 (pacote `react-router`, sai o `react-router-dom`), vitest 4 (sai o tinypool) e vite 7; a allowlist ficou vazia e o `npm audit --audit-level=high` passa sem exceções.

## Plano de resposta a uma violação de dados
Quando alguém da equipa suspeita que dados de famílias saíram de onde deviam (conta da equipa usada por outra pessoa, chave exposta, erro de RLS, email enviado à família errada):
1. **Hora zero:** quem descobre escreve no grupo da equipa: o quê, quando, como soube. Não apagar nada (é prova).
2. **Conter (primeiras horas, Gil):** rodar a chave envolvida (tabela abaixo), desligar a função ou a página afetada, terminar as sessões suspeitas (Supabase › Authentication).
3. **Avaliar (até 24 h, Elton com o agente):** que dados, de quantas famílias, se há dados de crianças, se continuam expostos. Registo escrito com horas.
4. **Notificar a CNPD em até 72 h** desde que se soube, se houver risco para as pessoas (formulário em cnpd.pt). Se faltar informação, notificar na mesma e completar depois.
5. **Avisar as famílias afetadas sem demora** quando o risco for elevado (dados de crianças contam como risco elevado): o que aconteceu, o que fizemos, o que podem fazer, contacto. Voz NexSeed: claro, sem alarmismo.
6. **Depois:** corrigir a causa, acrescentar um teste que a apanhe, registar no doc 04 e no backlog.

## Rotação de cada chave
| Chave | Onde vive | Como se roda | Quem |
|---|---|---|---|
| Chave anon do Supabase (pública) | Vercel (`VITE_SUPABASE_ANON_KEY`), `.env.local` | Supabase › Settings › API › nova chave; atualizar na Vercel; publicar | Gil |
| Chave service role do Supabase | Secrets das edge functions (automática) | Supabase › Settings › API › rodar; as funções apanham a nova | Gil |
| Token de acesso do Supabase (`sbp_`) | Keychain do Mac do Elton (`nexseed-supabase-token`) | Supabase › Account › Access Tokens: criar novo, apagar o antigo; guardar na Keychain | Gil cria, Elton guarda |
| Token da Vercel | Keychain (`nexseed-vercel-token`) | Vercel › Account › Tokens: criar novo, apagar o antigo | Gil |
| `GEMINI_API_KEY` (e a 2.ª chave) | Secrets das edge functions | Google AI Studio: chave nova; `supabase secrets set`; apagar a antiga | Gil |
| `RESEND_API_KEY` | Secrets das edge functions | Resend › API Keys: nova com permissão só de envio; `supabase secrets set`; apagar a antiga | Gil |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Secrets das edge functions | Stripe › Developers: rodar a chave e o segredo do webhook; `supabase secrets set` | Gil |
| Password da conta de demonstração | Keychain (`nexseed-demo-password`), segredo `E2E_PASSWORD` do GitHub | Mudar na app; atualizar a Keychain e o segredo do GitHub | Gil (GitHub), Elton (Keychain) |

## O que depende do Gil
1. **Token da Vercel**: o da Keychain deixou de funcionar (403). Criar um novo, para o agente confirmar deploys e listar os nomes das variáveis (nenhuma `VITE_` pode ser segredo).
2. **Auth**: decidir e aplicar as recomendações 1 a 7 acima (o agente não muda definições do Auth).
3. **B-13** (SMTP): neste Mac não há chave do Resend guardada; ver a lista de 2 minutos no relatório da noite 6.
4. **HSTS `includeSubDomains`**: confirmar se todos os subdomínios de nexseed.pt têm HTTPS.
5. **Segredos do GitHub `E2E_EMAIL` e `E2E_PASSWORD`**: confirmar que existem, para o CI noturno correr os testes com login na conta de demonstração (T-33).
