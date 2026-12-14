# Matriz de testes em situações diferentes (T-33)

Atualizada a 12 dez 2026 (noite 6). Para cada situação: o que se testa, o teste automático que o cobre e o estado.

**Dois níveis de CI**
- **Rápido, em cada PR e push** (`.github/workflows/testes.yml`): typecheck, lint, vitest, cobertura mínima da lógica crítica, build, `db:test` (com a matriz de RLS), segurança (gitleaks e npm audit), e2e da equipa com o Supabase local (inclui acessibilidade, teclado, conteúdo no browser).
- **Completo, todas as noites às 03:30 UTC** (`.github/workflows/noturno.yml`): os 7 projetos de browser e ecrã (`E2E_MATRIX=1`) sobre os testes de situações e da equipa, mais um teste só de leitura em nexseed.pt com a conta de demonstração (páginas principais sem erro e sem avisos da CSP).

Estados: ✅ automático e a passar · 🟡 automático, só no CI noturno (ver o último resultado) · 🔶 parcial · ⬜ manual (TESTES.md).

## Browsers e ecrãs (projetos do Playwright, `playwright.config.ts`)
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| Chromium | tudo o que está abaixo | todos os projetos `chromium-*` | ✅ |
| WebKit (Safari) | conteúdo, famílias, falhas, datas | projeto `webkit-iphone`; job `e2e-webkit` contra nexseed.pt | 🟡 |
| Firefox | conteúdo, famílias, falhas, datas | projeto `firefox-computador` | 🟡 |
| Ecrã de 375 px | as páginas abrem sem erro | `chromium-375` | 🟡 |
| Telemóvel grande | idem | `chromium-telemovel-grande` (Pixel 7) | 🟡 |
| Tablet | idem | `chromium-tablet` (820×1180) | 🟡 |
| Computador | idem | `chromium-computador` (1366×768), `firefox-computador` | 🟡 |
| App instalada (PWA) | idem, com `display-mode: standalone` | `chromium-pwa` (`asInstalledApp`) | 🟡 |

## Famílias (`e2e/situacoes/familias.spec.ts`, famílias fictícias criadas e apagadas pelo teste)
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| Sem crianças | Início, Planeador, Diário, Portefólio, Rumo, Definições abrem | familias.spec · gerador vazio em `situacoes.test.ts` | 🟡 / ✅ |
| 1 criança | idem; 5 dias no plano | familias.spec · situacoes.test | 🟡 / ✅ |
| 4 crianças | idem; cada criança com os 5 dias | familias.spec · situacoes.test | 🟡 / ✅ |
| Pré-escolar com 4.º ano | idem; plano para as duas, pré-escolar alinhado | familias.spec · situacoes.test | 🟡 / ✅ |
| 5.º e 6.º ano | idem; não contam para o escalão | familias.spec · situacoes.test (escalões) | 🟡 / ✅ |
| Só Financinhas | abre no espaço da Financinhas | familias.spec | 🟡 |
| As duas | NexSeed e Financinhas abrem | familias.spec | 🟡 |
| Com a tradição ligada | páginas abrem | familias.spec | 🟡 |
| Sem plano / com plano | páginas abrem nos dois casos | familias.spec | 🟡 |
| Com 500 registos | Portefólio abre em menos de 10 s | familias.spec | 🟡 |

## Pessoas
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| Responsável | lê e escreve os dados da família, só os dela | `supabase/tests/150_matriz_rls.test.sql` | ✅ |
| Membro convidado | vê a família do convite, não outras | 150_matriz_rls · 010_convite_familia · `e2e/convite.spec.ts` | ✅ |
| team_admin | páginas da equipa; nunca escreve dados das famílias; dois passos quando ligados | 150_matriz_rls · 170_dois_passos · `e2e/local/equipa.spec.ts`, `crm.spec.ts`, `codigos.spec.ts` | ✅ |
| Conta a meio do arranque | vai para o arranque sem erro | familias.spec · `e2e/arranque.spec.ts` | 🟡 / ✅ |

## Datas (relógio controlado: `page.clock` no browser, `vi.setSystemTime` no vitest)
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| Mudança de hora (28 mar e 31 out 2027) | segunda-feira e 5 dias certos; páginas abrem | `situacoes.test.ts` · `datas.spec.ts` | ✅ / 🟡 |
| Passagem de ano | semana e "próxima segunda" certas a 31 dez | situacoes.test · datas.spec | ✅ / 🟡 |
| Semana de 28 dez a 3 jan | dias da semana atravessam o ano; ao fim de semana prepara-se a de 4 jan | situacoes.test · datas.spec | ✅ / 🟡 |
| Fim de período escolar | Natal sem aulas; última semana do 1.º período é de balanço | situacoes.test · datas.spec | ✅ / 🟡 |
| 2028 bissexto | 29 fev numa semana normal; sem semanas repetidas | situacoes.test · datas.spec | ✅ / 🟡 |
| Dias úteis do CRM (feriados de PT) | Natal, 1 e 8 dez, Sexta Santa, Corpo de Deus | `190_crm.test.sql` | ✅ |

## Falhas (`e2e/situacoes/falhas.spec.ts`, rede simulada com `page.route` e `setOffline`)
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| Sem rede | não rebenta e recupera | falhas.spec | 🟡 |
| Rede lenta | 2 s por pedido, as páginas acabam por abrir | falhas.spec | 🟡 |
| Sessão expirada a meio | volta ao login sem ecrã de erro | falhas.spec | 🟡 |
| Duas abas | as duas funcionam | falhas.spec | 🟡 |
| Publicação nova com a app aberta | ficheiro antigo em falta recarrega uma vez | falhas.spec · `chunkReload.test.ts` | 🟡 / ✅ |
| Gemini ocupado (simulado) | mensagem de ocupado, sem erro | falhas.spec · `geminiChain.test.ts` | 🟡 / ✅ |
| Email a falhar | erro mostrado, página continua | falhas.spec · `sendWeeklyPlan.test.ts` | 🟡 / ✅ |

## Conteúdo
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| Acentos e emoji | nomes e interesses com acentos e emoji no plano e nos PDFs | situacoes.test · conteudo.spec (PDF) · familias.spec | ✅ |
| Textos longos | títulos não partem com interesses longos | situacoes.test | ✅ |
| Fotos grandes | 4000×3000 fica ≤1600 px, mais pequena e sem EXIF/GPS (Chromium, WebKit, Firefox) | `e2e/situacoes/conteudo.spec.ts` · `imageCompression.test.ts` | ✅ |
| Fotos em HEIC | o browser que não as lê não rebenta | conteudo.spec | ✅ (limite conhecido: o HEIC sobe sem compressão nem limpeza dos metadados fora do Safari) |
| PDFs com o número de páginas certo | folha da semana: 1 página com 1 criança, 2 com 4 | conteudo.spec | ✅ |

## Acessibilidade
| Situação | O que se testa | Teste automático | Estado |
|---|---|---|---|
| CSP obrigatória | a política do `vercel.json` aplicada ao documento: um PDF (WebAssembly) e uma foto fazem-se sem avisos | `e2e/situacoes/csp.spec.ts` (CI rápido e matriz) | ✅ |
| axe nas 5 tarefas principais | login, Início, Planear a semana, Diário, Portefólio, Rumo do ano sem violações graves (WCAG 2 A/AA) | `e2e/local/acessibilidade.spec.ts` | ✅ (sem o contraste de cor: T-35) |
| Teclado | Tab até à navegação, foco visível, Enter abre; calendário abre e fecha com Escape | acessibilidade.spec | ✅ |

## Lógica crítica (cobertura mínima no CI: `npm run test:coverage`)
`annualPlan.ts` (datas e semanas), `planGenerator.ts`, `billing/plans.ts` (escalões), `planJoin.ts` (junção com a IA), `manualWeek.ts`. Mínimos: linhas, instruções e funções 90%, ramos 85% (hoje 99% das linhas e 90% dos ramos). A RLS cobre-se no `db:test` (todas as tabelas).

## O que os testes encontraram (noite 6)
- **WebKit escreve EXIF no JPEG do canvas:** as fotos tiradas no Safari saíam com um bloco EXIF depois da compressão. Corrigido: a limpeza de metadados corre também no resultado.
- **O calendário da data (Diário) não fechava com Escape:** o mesmo problema do T-23, nos popovers. Corrigido em `src/components/ui/popover.tsx`.
- **Seletores sem nome** (leitores de ecrã) em 37 sítios: corrigidos (o rótulo visível passa a ser o nome).
- **Contraste de cor** baixo em vários sítios (dourado como cor de texto, etiquetas com transparência): melhorados a barra lateral, o cinzento secundário e as ligações do registo; o resto fica no **T-35**.
- **CRM:** o botão "Registar" ficava por baixo do "Conta-nos" (corrigido antes do merge).
- **CSP obrigatória e PDFs:** o layout dos PDFs usa WebAssembly carregado de um endereço `data:`; com a CSP completa sem `'wasm-unsafe-eval'` e `data:` o PDF falhava. Acertado antes de a tornar obrigatória (`csp.spec.ts`).
- **Os próprios testes** (não a app): com o relógio do browser meses à frente, a sessão parecia caducada; no Firefox e no WebKit, a navegação do teste logo a seguir ao login era cancelada pelo redirecionamento da app. Corrigidos nos testes.

## Último resultado da matriz completa
14 dez 2026, commit `2a5a4ec`: **verde** nos 7 projetos (Firefox, WebKit iPhone, Chromium 375 px, telemóvel grande, tablet, computador e PWA) e no teste só de leitura em nexseed.pt. O CI noturno mostra um passo por browser.
