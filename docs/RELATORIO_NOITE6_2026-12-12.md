# Relatório da noite 6 · 11 a 14 de dezembro de 2026

Duas sessões: a primeira (11–12 dez) e a continuação (12–14 dez), com o mesmo id de sessão (`c516263e-65d1-4966-a00d-3edaa930f964`). O estado passo a passo está em `docs/PROGRESSO_NOITE6.md`.

## Resumo para o Elton

**Segurança numa frase:** não há nenhum achado crítico; os 3 achados altos e 5 dos 8 médios estão corrigidos e publicados, e a app passou a ser testada todas as noites contra fugas entre famílias, em todas as tabelas.

**Achados por gravidade** (o detalhe que permitiria explorá-los não está no repositório)
| Gravidade | Quantos | Estado |
|---|---|---|
| Crítico | 0 | — |
| Alto | 3 | Os 3 corrigidos: a função da cobertura curricular, a exportação de dados para contas da equipa e a localização (EXIF) nas fotos |
| Médio | 8 | 5 corrigidos: CORS, mensagens de erro e registos, limites das fotos, cabeçalhos do site (CSP obrigatória desde 14 dez) e tabelas fora da exportação. Os outros 3: dependências (4 alertas aceites até 31 jan, T-34), configuração do Auth (para o Gil) e pedidos à IA (aceites por agora, com limites) |
| Baixo | 7 | Arrumação; 1 corrigido, os outros registados |

**O que o Gil tem de fazer** (lista completa no SYNC, "Missões do Gil")
1. **B-05:** o primeiro backup. No Mac dele faltam o `pg_dump` 17, o `pg_restore`, o `gpg` e as variáveis do `.env.backup`.
2. **B-13:** os emails de confirmação de conta pelo Resend (SMTP no Supabase e limite de 30 por hora). São 2 minutos, com a lista passo a passo.
3. **Um token novo da Vercel** (o atual dá 403), decidir as recomendações do Auth (`docs/SEGURANCA.md`) e confirmar que todos os subdomínios têm HTTPS (HSTS).
4. Confirmar os segredos `E2E_EMAIL` e `E2E_PASSWORD` no GitHub. Já funcionam: o teste noturno em nexseed.pt passa.

**O que tu e a Andrea têm de fazer**
- **Ligar a verificação em dois passos:** em Definições › Verificação em dois passos, com uma app como o Google Authenticator (V-201). Quando os dois a tiverem ligada, digam no chat "liga os dois passos para a equipa". A partir daí, as páginas da equipa e a moderação do Fórum pedem o código.
- Importar o Sheet "NexSeed | Afiliados e parceiros" no CRM. Primeiro em ensaio, depois a sério (Equipa › CRM › Definições).

**As 3 maiores mudanças e o que testar primeiro**
1. **As tuas 4 notas estão respondidas** (P-51 a P-54):
   - tocar numa atividade do Planeador abre o detalhe;
   - o Rumo do ano tem "Para quem", com o nome da criança em grande;
   - o pré-escolar mostra as áreas e os domínios das OCEPE;
   - nas disciplinas com manual, as atividades seguem o tema da semana, com a página.

   **Testa primeiro o V-200** (manuais) na tua conta, com um manual que tenha índice e páginas. Depois o V-197 a V-199. A Q-26 pergunta se a leitura do pré-escolar é a certa.
2. **O CRM da equipa** está em Equipa › CRM, com Hoje, Quadro, Lista, ficha, importação do Sheet e boletim à segunda às 08:00. Os **códigos de origem** estão em Equipa › Códigos de origem e nas ligações `nexseed.pt/r/CODIGO`. **Testa o V-193 a V-196 e o V-202.**
3. **Relatório e portefólio "Para imprimir (compacto)"** (R-07): com 30 registos, o relatório passa de 5 para 2 páginas e o portefólio de 7 para 3. **Testa o V-205.**

---

## a) O que foi feito, por ID

| ID | O quê | Merge |
|---|---|---|
| Passo 0 | IDs confirmados; T-32, I-57 e T-33 no backlog; CI verde; produção = `main` | `db45cec6e2` |
| T-32 | Auditoria de segurança na produção, só leitura: RLS de todas as tabelas com testes automáticos (5 papéis × 4 operações), fotos, edge functions, segredos (gitleaks em todo o histórico), configuração do Auth, dependências e analytics.<br>Correções: os 3 altos e 5 médios; verificação em dois passos (migração 059; a regra da equipa está desligada até vocês a ligarem); cabeçalhos do site; CI com gitleaks e `npm audit`; `docs/SEGURANCA.md` com o plano de violação de dados e a rotação de chaves.<br>Detalhe dos achados em `docs/privado/`, fora do git | `350a7a12f5` |
| I-57 | Códigos de origem (migração 057): `?origem=` e `/r/CODIGO`, guardados uma vez no registo; página da equipa com registos e ativações por código | `563eb0b984` |
| I-56 | CRM da equipa (migração 058), com as tuas 6 decisões confirmadas, o tipo "marca" e a importação do CSV do Sheet tal como está.<br>O boletim de segunda (`crm-weekly-digest`) está publicado e agendado, só para a equipa.<br>O CSV fictício foi ensaiado na produção numa transação desfeita: deu "entra", "Não contactar", "recusada com motivo" e "duplicada", e nada foi gravado. **O Sheet real não foi importado** | `153c1be990` |
| T-33 | Matriz de testes (`docs/TESTES_MATRIZ.md`): 7 projetos (Firefox, WebKit iPhone, Chromium a 375 px, telemóvel grande, tablet, computador e PWA); famílias fictícias criadas e apagadas pelos testes; datas (mudança de hora, passagem de ano, 2028 bissexto); rede lenta, sem rede e sessão expirada; fotos grandes, HEIC e páginas dos PDFs; axe e teclado; cobertura mínima da lógica crítica.<br>CI rápido em cada PR e completo todas as noites, com um passo por browser. **Verde a 14 dez** | `12635b4c0c` |
| T-32 (fim) | **CSP obrigatória**, com `'wasm-unsafe-eval'` e `data:` para os PDFs. Em nexseed.pt: 0 avisos em 11 páginas, e um PDF do relatório gerado sem erros | `12635b4c0c` |
| P-51 | Detalhe da atividade no Planeador (semana e horário; teclado; Escape fecha) | `3360b33ef8` |
| P-52 | "Para quem" no Rumo do ano: botões grandes por criança, nome e ano em destaque; capturas antes e depois em `docs/ux/noite6/` | `3360b33ef8` |
| P-53 | Pré-escolar: as 6 áreas e domínios das OCEPE no Diário, no plano, no Rumo e nos Manuais (Q-26) | `3360b33ef8` |
| P-54 | Manuais: tema da semana em cada bloco pela ordem do índice, com a página; só os blocos que fogem ao tema são pedidos outra vez.<br>Verificado com um plano real da conta de demonstração (`docs/ux/noite6/P-54_antes_depois.md`): os 5 blocos de Matemática seguiram as páginas 6 a 10.<br>A verificação encontrou um erro: as lições "Lição seguinte · <título>" ficavam sem tema. Corrigido (`bf1304ce59`) | `3360b33ef8` e o merge do fix |
| R-07 | "Para imprimir (compacto)" no Relatório e no Portefólio: sem capa, descrições nem fotos | `3360b33ef8` |
| P-04 | Spec dos minutos por criança e do inverno/verão (`docs/specs/P-04_minutos_inverno_verao.md`, migração 060 prevista) | `3360b33ef8` |
| B-05 | `./scripts/backup-semanal.sh --verificar` corrido: falta tudo o que é do Gil. **O backup não foi feito** | (docs) |
| B-13 | Não foi feito: neste Mac não há chave do Resend. Lista de 2 minutos para o Gil | (docs) |
| P-05 | Parado: espera pela Q-25 | — |
| M6 | Produção verificada; bateria 3 vezes (mais uma depois de corrigir 5 testes que dependiam da data); relatório da semana (`docs/RELATORIO_SEMANA_2026-12-13.md`) | merge do fix |

**O que os testes novos encontraram e foi corrigido:**
- as fotos tiradas no Safari levavam EXIF;
- o calendário do Diário não fechava com Escape;
- 37 seletores não tinham nome para os leitores de ecrã;
- algum texto tinha pouco contraste (o resto fica no T-35);
- no CRM, o botão "Registar" ficava por baixo do "Conta-nos";
- os PDFs precisavam de duas entradas na CSP;
- o tema "Lição seguinte" do P-54 ficava de fora.

## b) Bloqueado ou a meio

| O quê | Motivo | Quem |
|---|---|---|
| Backup (B-05) | Ferramentas e variáveis no Mac do Gil | Gil |
| Emails de conta pelo Resend (B-13) | Definição do Auth; sem chave do Resend neste Mac | Gil |
| Dois passos obrigatórios para a equipa | Elton e Andrea têm de ligar primeiro | Elton, Andrea |
| CRM com a conta da equipa | Não tenho a password da equipa (e não a devo ter); vi as regras na base de dados e os testes com um Supabase local | Elton (V-193 a V-196) |
| Contraste de cor | Revisão do design | T-35 (Andrea) |
| Dependências com alertas | Precisam de versões maiores | T-34, até 31 jan |
| P-04 | Só a spec; o código fica para a próxima sessão | Próxima sessão |
| P-05 | Q-25 | Elton |
| `db:snapshot` e `db:types` | A estrutura de 057–059 já está no CI pelas migrações; a fotografia local fica para a próxima sessão com o token | Próxima sessão |

## c) Testes novos para ti (Doc "Testes NexSeed")
- **V-193 a V-196:** CRM (Hoje, Quadro, registo rápido, importação em ensaio).
- **V-197 a V-200:** as tuas 4 notas.
- **V-201:** verificação em dois passos.
- **V-202:** códigos de origem.
- **V-205:** compacto para imprimir. Era o V-203, mas outra sessão usou esse número no mesmo dia para os documentos da escola.

## d) Decisões que tomei sozinho (para confirmares)
1. **Pré-escolar (P-53):** mostrar todas as áreas e domínios das OCEPE, já que não há sítio para escolher por criança (Q-26).
2. **Rumo do ano (P-52):** o seletor passou a botões grandes ("Para quem"), em vez da lista.
3. **Manuais (P-54):** a "Lição seguinte" sem título não tem tema (a app não sabe qual é a lição). Com título, conta.
4. **Compacto (R-07):** sem capa, sem descrições e sem fotos. A nota do Decreto-Lei 70/2021 e os dados da criança vão no topo da 1.ª página.
5. **CSP:** duas entradas que o modo de relatório não mostrou (`'wasm-unsafe-eval'` e `data:` em `connect-src`). São de baixo risco e necessárias para os PDFs.
6. **Acessibilidade:** o teste do axe corre sem a regra do contraste até à revisão do T-35. Tudo o resto tem de passar.
7. **Dependências:** 4 alertas aceites até 31 jan 2027 (T-34), com prazo no próprio CI.

## e) Registo de proveniência (merges da noite)

| Data | Commit | O quê | Aprovado por |
|---|---|---|---|
| 2026-12-11 | `db45cec6e2` | Merge: noite 6, passo 0 | `Elton, 11 dez 2026, no chat, "noite 6"` |
| 2026-12-11 | `350a7a12f5` | Merge: T-32 segurança | idem |
| 2026-12-11 | `563eb0b984` | Merge: I-57 códigos de origem | idem |
| 2026-12-12 | `153c1be990` | Merge: I-56 CRM da equipa | idem |
| 2026-12-14 | `12635b4c0c` | Merge: T-33 testes em situações diferentes; CSP obrigatória | idem |
| 2026-12-14 | `3360b33ef8` | Merge: notas do Elton (M5), R-07, spec P-04 | idem |
| 2026-12-14 | (ver `git log`: "Merge: P-54 lição seguinte; relatórios") | Merge do fix do P-54 e dos relatórios | idem |

As linhas para o Sheet estão no `docs/SYNC_GOOGLE_DOCS.md`.

## Segurança e testes
- Produção (14 dez, só leitura): 78 tabelas, todas com RLS. As 19 das migrações 050 a 059 têm políticas. Nenhuma função privilegiada pode ser chamada sem sessão. 15 edge functions ativas, e só as 2 exceções documentadas aceitam pedidos sem login.
- CI noturno verde a 14 dez nos 7 projetos e no teste em nexseed.pt.
- Bateria local, 3 voltas seguidas, sem falhas: typecheck, lint (0 erros), 886 testes unitários e `db:test`.
- **Testes ponta a ponta em nexseed.pt** (conta de demonstração), 3 voltas:
  - nas 3 voltas falharam sempre os mesmos 5 testes (69 a 70 passaram). Não era a app: eram testes que dependiam da semana em que corriam (a conta de demonstração não tem plano na semana de 14 dez, e a palavra desta semana ainda é rascunho). Corrigidos com o relógio fixo numa semana com plano;
  - na 1.ª volta caiu mais um, isolado, que não se repetiu;
  - depois da correção, uma 4.ª volta: **75 passaram, 0 falharam**. Os outros 61 só correm com o Supabase local ou na matriz noturna.
