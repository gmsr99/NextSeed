# I-55 · Polimento do Planeador (noite 4, M2)

Seguimento do problema de gravidade média registado na spec da navegação (`I-55_navegacao_essencial.md`): a hierarquia dos 5 botões do Planeador e os estados vazios. Sem funcionalidades novas.

## O que estava mal (capturas `docs/ux/planeador/antes/`)
1. **Cinco botões ao mesmo nível** ("Regenerar", "Atualizar", "Descarregar PDFs", "Folha para imprimir", "Enviar por Email"); no telemóvel ocupavam 4 linhas antes do plano. O único em destaque era o email, mesmo com o plano por guardar.
2. **"Regenerar" não regenerava**: voltava ao formulário.
3. **Sem crianças**, a página mostrava só uma barra cinzenta, sem explicação, e a visita guiada do plano arrancava sem os botões a que aponta.
4. **Erros no formulário invisíveis**: a mensagem só aparecia no ecrã do plano (ex.: o aviso da semana de experiência do I-58, que volta ao formulário).
5. **Mensagem técnica quando a IA falha**: "IA indisponível (…) — plano gerado com templates", a vermelho.
6. A leitura dizia "4 episódios (Seg a Qui)"; hoje são 3 (P-27) e dependem dos dias de estudo.
7. Botões de semana só com ícone, sem nome para leitores de ecrã; o "a gerar" sem anúncio.

## O que mudou (capturas `docs/ux/planeador/depois/`, 375 px e computador)
- **Um só botão principal, o passo que falta:** "Guardar plano" (ou "Guardar alterações" quando se trocou uma atividade num plano guardado); depois de guardado, "Enviar por email". "Descarregar PDFs" fica ao lado, em contorno. "Folha para imprimir" (e o email, quando ainda falta guardar) vão para "Mais".
- "Regenerar" passa a "Ajustar e gerar de novo" (ou "Voltar ao formulário"), discreto, por cima.
- O subtítulo diz o estado: "Ainda não há plano para esta semana…", "Esta semana já tem plano…", "Plano por guardar" ou "Plano guardado".
- **Estados vazios:** sem crianças, um cartão explica porquê e leva a Crianças (sem visita guiada); semana de balanço no Rumo do ano, uma nota (sem conteúdos novos: plano leve ou rever e escolher para o portefólio); no pré-escolar, uma linha por criança (sem programa a cumprir, o tema pelas três áreas das OCEPE).
- **Mensagens:** erros e avisos no topo, em qualquer passo (`role="alert"`); quando a IA falha, aviso calmo em âmbar (`role="status"`): "A IA não respondeu desta vez. Preparámos o plano com as atividades-base da NexSeed…". O detalhe técnico fica só na consola. "A guardar…", "A enviar…" no próprio botão.
- **Acessibilidade:** nomes nos botões da semana e em "Mais", ícones escondidos dos leitores de ecrã, o progresso da geração anunciado (`aria-live`), o menu abre e fecha pelo teclado.
- Visita guiada: o passo das ações explica o botão em destaque e o "Mais".

## Testes
- `src/components/planner/__tests__/PlanActions.test.tsx`: por guardar, guardado, guardado com alterações, a guardar, a enviar, enviado, menu "Mais".
- `e2e/planeador.spec.ts`: um só passo principal, "Mais" pelo teclado (Enter, Escape), semana sem plano, sem crianças.
- `e2e/planeador-capturas.spec.ts`: as capturas (`PLANEADOR_CAPTURAS=antes|depois`).

## Fica para depois
- O formulário continua longo (interesses, conteúdos, Ver Mundo, leitura, notas). Encurtá-lo é mudar o produto, não polir: fica para uma decisão do Elton com os testes do arranque curto (V-178).
