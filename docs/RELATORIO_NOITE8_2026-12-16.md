# Relatório da noite 8 · 15 a 16 de dezembro de 2026 · P-17 horas do plano e T-34 versões maiores

Sessão `ee4633df-8ac1-4a43-ad98-fd1980015f9b`. Dois ramos publicados: `feat/p-17-horas-do-plano` e `chore/t-34-versoes-maiores`. **Sem merge, sem migrações e sem edge functions**, como pediste. Não foi precisa nenhuma migração: a 061 continua livre.

## Resumo para o Elton

**O que muda para as famílias (depois do teu OK)**

*P-17 · Horas do plano*
1. **Em "A nossa semana" há um bloco novo: "Horas fixas (opcional)".** A família escolhe a atividade (Português, Matemática, Estudo do Meio, Projeto, Expressão, Inglês ou Leitura em família), a hora e os dias. Por exemplo: "Matemática às 10:30, todos os dias".
2. **Sem "Mostrar horas"** (o que vem por omissão): só a atividade com hora fixa mostra a hora, "às 10:30 · cerca de 18 min". O resto continua sem horas, como hoje.
3. **Com "Mostrar horas"**, as horas passam a seguir a idade e o tempo de cada criança (P-04), em vez de uma grelha igual para todos:
   - uma criança do 2.º ano tem Português das 09:45 às 10:03 (18 min), e não até às 10:10;
   - uma do pré-escolar tem atividades de 12 min;
   - quando uma atividade não cabe, as seguintes passam para depois, e nada se sobrepõe.
4. **Duas horas fixas muito perto uma da outra**: a app avisa logo ao escolher, e no plano a segunda passa para logo a seguir à primeira, com "marcado para as 10:40".
5. **Dias curtos, verão e tempo por criança continuam a mandar.** A hora fixa nunca traz de volta uma atividade que o dia curto tirou.
6. **O plano gerado e o pedido à IA ficam exatamente iguais.** As horas calculam-se só para mostrar. Ao Gemini não vai nada de novo, e não há nenhum dado novo sobre as crianças: as horas são da família.

*T-34 · Versões maiores*
- **Nada muda para as famílias.** Atualizei três peças por dentro (o vitest, o vite e o react-router). Com isso, desaparecem os 4 alertas de segurança que tínhamos aceite até 31 de janeiro.

**Os ramos**
- `feat/p-17-horas-do-plano`: CI verde em `47e3387` (testes, segurança e e2e-equipa, incluindo o teste novo das horas). O PR abre-se num clique em https://github.com/gmsr99/NextSeed/pull/new/feat/p-17-horas-do-plano (o texto está no fim deste relatório).
- `chore/t-34-versoes-maiores`: CI verde em `761a09c` (testes, segurança e e2e-equipa). O PR abre-se em https://github.com/gmsr99/NextSeed/pull/new/chore/t-34-versoes-maiores
- Neste Mac continua a não haver a ferramenta do GitHub para abrir os PR. Por isso, ficam os links.

**O que testar (depois do merge, em nexseed.pt, com a tua conta)**
- **V-210:** Planeador › Ajustar a semana › "Horas fixas (opcional)":
  1. Escolhe "Matemática", às 10:30, em todos os dias.
  2. Toca em "Pôr esta hora" e depois em Guardar.
  3. Volta a abrir: aparece "Matemática às 10:30 · todos os dias", e o resto da semana fica igual.
- **V-211:** Gera a semana seguinte, sem guardar. A Matemática de cada criança diz "às 10:30 · cerca de N min"; as outras atividades continuam sem horas. Na vista Família, a Matemática tem "às 10:30".
- **V-212:** Liga "Mostrar horas no horário" e gera outra vez:
  - na criança do 2.º ano, Português das 09:45 às 10:03 e Matemática das 10:30 às 10:48;
  - na do pré-escolar, atividades de 12 min;
  - a folha da semana (PDF) mostra as mesmas horas.
- **V-213:** Junta "Português" às 10:40, só à segunda:
  1. Aparece "Segunda: Matemática e Português ficam muito perto".
  2. No plano, o Português passa para logo a seguir, com "marcado para as 10:40".
  3. No fim, tira as duas horas fixas e desliga as horas: o plano volta ao de sempre.
- **V-214 (T-34):** Abre o Início, o Planeador, o Rumo do ano, as Crianças, o Diário, os Relatórios (descarrega um PDF) e a Financinhas, e volta atrás com o botão do browser. Tudo funciona como antes.

**O que ficou por fazer, e porquê**
- **Os merges:** esperam pelo teu OK.
- **Horas pela metodologia (P-15):** a metodologia é da família, e não por criança. Dar horas diferentes por metodologia pede primeiro uma decisão tua: quanto dura um bloco em cada metodologia. Se for por criança, pede também uma mudança na base de dados. Fica para o P-15.
- **Hora fixa só para uma das crianças:** seria um dado novo sobre a criança (doc 04). Por agora, a hora fixa vale para a família toda.
- **A vista Família e a grelha do horário (PDF)** continuam com a grelha de sempre, porque juntam as crianças na mesma linha. Só marcam "às 10:30" nas atividades com hora fixa.
- **Não vi o P-17 em nexseed.pt com a gravação real:** a verificação no browser foi feita sem gravar nada (ver abaixo). A gravação verdadeira está coberta pelo e2e do CI, contra a base de dados de teste.

**Os pedidos de OK**
- **(a) Merge do P-17** (`feat/p-17-horas-do-plano`). Não precisa de migração.
- **(b) Merge do T-34** (`chore/t-34-versoes-maiores`). Recomendo depois do (a). Se o PR #3 (snapshot da 060) entrar antes, há um conflito de uma linha na data do `BACKLOG.md`, que eu resolvo.

Basta escreveres no chat, por exemplo: "OK merge do P-17" e "OK merge do T-34".

---

## a) Passo 0 · arranque

- **O `main` e a produção:**
  - o CI do `main` estava verde em `7605b6b` (testes, segurança, e2e-equipa e e2e-webkit);
  - a Vercel tinha publicado essa versão;
  - o PR #3 (`chore/snapshot-060`) continua aberto: parti do `main` e não lhe toquei.
- **IDs livres:** os testes V-210 em diante e a migração 061 estavam livres. Usei os testes V-210 a V-214. A 061 não foi precisa.

## b) Missão 1 · P-17

**A spec:** `docs/specs/P-17.md`. Diz o que o P-27 e o P-04 já resolvem e qual é a versão mais pequena. A proposta de partida (a) e (b) foi feita toda, sem migração.

| Parte | Onde |
|---|---|
| Regras (horas pela idade, horas fixas, conflitos, listar, juntar e tirar) | `src/lib/planHours.ts` |
| Guardar e ler as horas fixas em `family_week_routines.days`, como `{"m","o","h"}` | `src/lib/familyRoutine.ts` (`normalizeRoutine`, `serializeRoutine`, `dayPins`) |
| "Horas fixas (opcional)" | `src/components/FamilyRoutineCard.tsx` |
| Planeador (vista por criança e vista Família) | `src/components/planner/PlanPreview.tsx`, `src/pages/WeeklyPlanner.tsx` |
| PDF | `WeekSheetPDF.tsx`, `ActivityGuidePDF.tsx` (horas calculadas) e `SchedulePDF.tsx` ("às HH:MM" no título, só nas horas fixas) |

**Decisões tomadas sozinho (para confirmares):**
1. **A hora fixa vale para a família toda**, em todas as crianças que tenham essa atividade nesse dia.
2. **No modo "horas"**, cada atividade começa à hora de sempre e dura o que a idade pede. Os blocos fixos (transição, pausa, almoço) mantêm a duração e passam para depois só quando é preciso. Ficam alguns intervalos maiores (por exemplo, o Português acaba às 10:03 e a transição é às 10:10), o que dá folga e não se sobrepõe.
3. **Num conflito, fica a hora mais cedo.** Com a mesma hora, fica a atividade que vem primeiro no dia de sempre.
4. **Uma atividade sem hora fixa que choque com uma fixa passa para depois dela.** Por exemplo: com a Matemática às 10:00, o Português (09:45 às 10:03) passa para as 10:18.
5. **No modo sem horas, a ordem do dia segue a hora fixa.** Por exemplo, a Matemática às 09:00 aparece antes do Português.
6. **Horas aceites:** das 07:00 às 21:59. A "Leitura em família" também pode ter hora (por exemplo, às 21:00).

**Testes**
- **Unitários: 961 a passar** (eram 942, mais 19 do P-17), 0 falhas. Typecheck com 0 erros. Lint com 0 erros e os mesmos 28 avisos. O build passa.
- **Regressão:** as 36 referências do P-04 continuam iguais. Os testes novos confirmam também que, sem horas fixas, no modo "blocos", nada se calcula, e que o plano gerado é o mesmo com e sem horas fixas.
- **Pedidos da missão:**
  - hora fixa respeitada (nos dois modos e nas duas crianças);
  - conflito entre duas horas fixas (a segunda passa para logo a seguir, com aviso);
  - hora fixa num dia curto (vale para o que fica, e o que saiu não volta);
  - modo "blocos" igual a hoje.
- **Testes a mais:** 30 min dá atividades de 15 min; 3 h desloca as seguintes, sem sobreposições; só nos dias escolhidos; gravar e ler sem estragar a Ver Mundo; valores estranhos ignorados.
- **Os três PDF** geram-se nos dois modos, com horas fixas e com um dia curto.
- **e2e para o CI** (`e2e/local/horas.spec.ts`, base de dados de teste): grava "Matemática às 10:30" pela interface, recarrega e confirma; gera e vê "às 10:30 · cerca de 18 min"; o pedido à IA é igual antes e depois; com horas, 09:45-10:03 e 10:30-10:48; no fim, repõe tudo. **Passou.**
- **O CI falhou uma vez,** no teste do verão do P-04: o seletor "De" passou a encontrar três campos ("Atividade com hora fixa" e "Hora da atividade" também têm "de" no nome). Corrigi o seletor para o nome exato (`47e3387`), e o CI ficou verde.
- **No browser, contra a produção, com a conta de demonstração (C1 e C2), sem gravar nada.** A semana da família e a gravação foram simuladas no browser, e a IA também.
  - **Sem horas:**
    - C1: Português "cerca de 18 min", Matemática "às 10:30 · cerca de 18 min";
    - C2: Matemática "às 10:30 · cerca de 12 min";
    - vista Família: a hora fixa aparece 10 vezes.
  - **Janela:** "Português às 10:40 · segunda" juntou-se, com o aviso. O que iria para a base de dados era `{"m":"full","h":{"language":"10:40","math":"10:30"}}` à segunda e `{"m":"full","h":{"math":"10:30"}}` nos outros dias.
  - **Com horas:**
    - C1: 09:45–10:03, 10:30–10:48, 11:11–11:29, 14:00–14:18;
    - C2: 09:45–09:57, 10:30–10:42, 11:05–11:17.
  - O pedido à IA foi igual nos dois modos e sem nenhuma das horas fixas.
  - 0 erros na consola. No telemóvel (375 px), a janela cabe sem deslizar para o lado.
  - Capturas em `docs/ux/noite8/`. A captura da janela tem o texto antigo do aviso ("A segunda passa…"); depois mudei-o para "A que vem depois passa para logo a seguir à outra", porque "segunda" lia-se como o dia.

## c) Missão 2 · T-34

Um commit por dependência, pela ordem pedida:

| Commit | O quê | Verificação |
|---|---|---|
| `77e05b6` | **vitest 3.2 → 4.1** (e `@vitest/coverage-v8`). O tinypool sai. O vitest 4 já não traz os tipos do Node pelo `vitest/globals`, por isso ficam explícitos no `tsconfig.app.json` (antes vinham por arrasto) | 942 testes, cobertura acima dos limites, typecheck, lint, build; e2e público, navegação e CSP |
| `cafbe7d` | **vite 5.4 → 7.3.** O `vite-plugin-pwa` 1.3, o `@vitejs/plugin-react-swc` 3.11 e o `lovable-tagger` já aceitam o vite 7, por isso não mudam. O CI usa o Node 22 (o vite 7 pede 20.19 ou mais) | Os mesmos verdes, a PWA gerada (`sw.js`, manifest). e2e completo contra a produção: 78 passaram, 60 ignorados (precisam de outras contas ou só correm no CI) e 1 intermitente (`manual-tema`: o "Guardar" demorou mais de 5 s; sozinho, passou 2 de 2) |
| `3e85cd4` | **react-router: future flags da v7** (`v7_startTransition`, `v7_relativeSplatPath`), o primeiro passo do guia oficial. A app usa o modo declarativo (`BrowserRouter`), por isso as outras flags não se aplicam. Só há uma rota `*`, e nenhum link relativo | 942 testes; e2e: 17 passaram |
| `761a09c` | **react-router-dom 6.30 → react-router 7.18** (os imports passam a `"react-router"`; as flags saem, porque já são o comportamento por omissão). A allowlist fica vazia, e o `docs/SEGURANCA.md` foi atualizado | Ver abaixo |

**npm audit:** `npm audit --audit-level=high` sai limpo, e o `scripts/audit-gate.mjs` diz "0 exceções com prazo". Os 4 alertas ficaram resolvidos, e por isso saíram todos da allowlist. Ficam só alertas **moderados** (eslint, tailwind typography, workbox-build), que o CI não bloqueia.

**Rotas no browser.** Testei a build de produção (`vite preview`) com a CSP exata do `vercel.json`, com a conta de demonstração e com a equipa simulada no browser (como no `e2e/equipa.spec.ts`).
- **Abriram:** Início, Planeador, Rumo do ano, Crianças, Agenda, Diário, Portefólio, Relatórios, Fórum ("Fórum: em breve", porque a conta não é da equipa no servidor), Financinhas e Ajuda. Na equipa, abriram `/equipa/funil`, `/equipa/crm` e `/equipa/codigos`.
- **Relatórios:** o PDF da C1 (`relatorio_C1_1º_Trimestre.pdf`) descarregou.
- **Voltar atrás com o browser** funciona.
- **A CSP:** 0 avisos.
- **Erros na consola:** só respostas 403 nas páginas da equipa. Vêm da equipa simulada: o servidor recusa a quem não é da equipa. Na build do `main` acontece o mesmo.
- **Para a Financinhas,** liguei-a na conta de demonstração e, no fim, voltei a desligá-la, como estava.
- **Um achado do meu teste, e não da app:** com as minhas simulações (intercetar todos os pedidos e fingir a equipa), sair do Fórum prendia a navegação seguinte. Na build do `main` acontecia o mesmo. Sem as simulações, sair do Fórum funciona normalmente.

**e2e completo com o react-router 7 e CI do ramo:** ver o fim do relatório ("Resultado do CI e dos e2e do T-34").

## d) Texto dos PR

**P-17**, título: `P-17: horas do plano pela idade e hora fixa opcional`

> Implementa `docs/specs/P-17.md`, sem migração.
>
> - Horas só para mostrar (`src/lib/planHours.ts`): no modo "horas", cada atividade dura o que a idade e o tempo da criança pedem (P-04), e as seguintes passam para depois quando não cabem; as horas fixas da família (em `family_week_routines.days`, `{"m","h"}`) põem uma atividade a uma hora, e as outras arrumam-se à volta; num conflito, fica a primeira e a outra vem logo a seguir, com aviso.
> - "Horas fixas (opcional)" em "A nossa semana"; Planeador, folha da semana e guia com as horas; vista Família e horário em grelha com "às HH:MM".
> - O plano gerado e o pedido à IA ficam iguais (36 referências do P-04 e um teste de igualdade); sem horas fixas, no modo "blocos", nada muda.
> - 19 testes unitários, e2e no CI (`e2e/local/horas.spec.ts`), seletor do teste do verão (P-04) pelo nome exato.
>
> Relatório: `docs/RELATORIO_NOITE8_2026-12-16.md`. Testes para o Elton: V-210 a V-213.
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

**T-34**, título: `T-34: vitest 4, vite 7 e react-router 7 (allowlist do audit vazia)`

> Um commit por dependência: vitest 4 (sai o tinypool), vite 7 (PWA e plugins compatíveis, sem mudança), react-router 7 (future flags primeiro, depois o pacote `react-router`). Os 4 alertas aceites até 31 jan 2027 ficam resolvidos e saem de `scripts/audit-allowlist.json`; `npm audit --audit-level=high` passa sem exceções. Nada muda para as famílias.
>
> Relatório: `docs/RELATORIO_NOITE8_2026-12-16.md`. Teste para o Elton: V-214.
>
> 🤖 Generated with [Claude Code](https://claude.com/claude-code)

## e) Proveniência

Os commits dos dois ramos estão no SYNC (entrada "Noite 8"), com Spec P-17 e T-34. O "Aprovado por" dos merges fica para quando deres o OK.

## Resultado do CI e dos e2e do T-34

- **CI do ramo: verde em `761a09c`** (testes com typecheck, lint, build e db:test; segurança com o `audit-gate`; e2e-equipa, 32 e2e contra o Supabase local).
- **e2e completo contra a produção, com o react-router 7** (conta de demonstração): 76 passaram, 60 ignorados e 2 falharam. As duas falhas foram no mesmo passo: o interruptor "Financinhas para a família" ficou a gravar mais de 5 s. Sozinhos, os dois testes passaram (7 de 7, com `espacos`).
- **Um percalço da sessão:** a primeira corrida completa foi interrompida a meio do teste "só Financinhas", e a conta de demonstração ficou nesse estado. Por isso, o teste do convite falhou duas vezes. Os testes dos espaços repuseram a conta, e o convite passou. **A conta de demonstração ficou como estava:** só NexSeed, com a Financinhas da família desligada.
