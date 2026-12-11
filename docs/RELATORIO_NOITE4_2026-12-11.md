# Relatório da noite 4 · 11 de dezembro de 2026

## Resumo para o Elton

**As 3 maiores mudanças**
1. **O plano já não troca as disciplinas (T-26).** Encontrei a causa: a app punha a 1.ª atividade da resposta da IA no 1.º bloco do horário, a 2.ª no 2.º, e assim por diante. No plano de 7 dez, a IA devolveu uma atividade a mais logo no início e tudo ficou deslocado um lugar (a tabuada em Estudo do Meio, a história em Matemática). Agora cada bloco tem uma etiqueta e a app junta pela etiqueta, nunca pela ordem. Gerei 3 planos novos com a conta de demonstração (77 atividades): todas no sítio certo.
2. **O Planeador ficou mais claro.** Em vez de cinco botões iguais, há um só em destaque, o passo que falta ("Guardar plano" ou, depois, "Enviar por email"); os PDF ao lado e o resto em "Mais". Sem crianças, a página explica e leva a Crianças. Quando a IA falha, a mensagem é calma, sem termos técnicos.
3. **Importar o histórico da Financinhas faz o que pediste a 28 nov.** O ficheiro do script já é lido (12 aulas, 26 níveis e 13 sinais no teu ficheiro, só contei); os níveis chegam como propostas para aceitares um a um ou todos; os sinais "o que observar" ficam por confirmar; uma aula repetida noutra data pergunta o que fazer; e, quando falha, há "Descarregar exemplo".

Também: o lote 2 do "Para ti" está escrito, **todo em rascunho** (só a equipa vê); a sementeira do Fórum foi corrida, com o Fórum fechado; e o painel do Rumo do ano fecha sempre com Escape.

**O que testar primeiro no sábado**
- **V-182:** gera o plano da semana de 14 dez e vê se cada atividade está na disciplina certa.
- **V-186:** importa o ficheiro do histórico das tuas aulas e vê os níveis como propostas (não aceites à partida).
- **V-185:** lê o lote 2 do "Para ti" (também em `docs/conteudos/para-ti-lote2-para-rever.md`) e diz no chat o que passa a revisto.

---

## T-26 · Atividades na disciplina errada

- **Causa (confirmada):** junção pela posição. No plano de 7 dez da conta de demonstração, as 43 atividades estão todas deslocadas exatamente uma posição, das duas crianças e de segunda a sexta: a IA acrescentou um objeto no início (muito provavelmente só com o tema da semana, que o pedido mandava pôr "no primeiro objeto") e o último ficou de fora. No plano de 4 jan só havia uma atividade trocada (Inglês num bloco de Português), escrita assim pela própria IA.
- **Mudança:** cada bloco do pedido leva um id (`B12`) e a chave da disciplina; a IA devolve-os com cada atividade e a app junta por eles. O que falta, ou vem com a disciplina de outro bloco, pede-se outra vez, só esses blocos. Se ainda assim faltar, o bloco fica com o nome da disciplina, nunca com a atividade de outro. Cada correção fica registada só com números (nada de nomes nem textos). Regenerar uma atividade e "Ver o dia" já usavam a disciplina guardada: não mudaram.
- **Testes:** um teste que falha com o código antigo e passa com o novo (objeto a mais no início, em falta a meio, outra ordem, disciplina trocada, pré-escolar sozinho e com irmão, três crianças, dias curtos, dia sem estudo e saídas, resposta antiga sem ids, regenerar uma atividade). Com o Gemini real: pré-escolar + 3.º ano, 2.º ano com dias curtos e saídas, pré-escolar sozinho, verificados à mão.
- **As famílias devem regenerar a semana?** **Não é preciso.** Nos planos guardados das famílias não há o sinal do desvio (episódios da história fora do bloco de leitura); só o plano de demonstração de 7 dez o tem. Não alterei nenhum plano guardado. Se alguém vir uma atividade fora do sítio, basta regenerar essa atividade ou a semana.
- A função `generate-weekly-plan` não mudou (o pedido é montado na app), por isso não foi publicada de novo.

## a) O que foi feito, por ID

| ID | O quê | Merge |
|---|---|---|
| T-26 | Junção pelo id do bloco, novo pedido só do que falta, registo com contagens | `23080ba6d8` |
| I-55 | Polimento do Planeador: hierarquia dos botões, estados vazios, mensagens, teclado e leitor de ecrã; capturas antes/depois em `docs/ux/planeador/` | `011e168e18` |
| I-54 | Lote 2 do "Para ti": 5 leituras em cada um dos 5 percursos novos e as palavras de 14 dez a 29 mar, todas em rascunho; testes que garantem o rascunho e a ausência de contactos de apoio | `7609f5b1f8` |
| I-42, I-39, I-41, I-43, I-44 | Importação do histórico da Financinhas (D-030 respeitada; sem migração) | `a91b61385d` |
| T-23 | Escape das janelas: a causa está no Radix (só liga o Escape da janela depois de um novo render; um Escape logo a seguir a abrir era ignorado, 10 em 20 no teste, também em nexseed.pt). Correção nas nossas janelas; 20 em 20 seguidas | `25cfec49e4` |
| I-47 | Sementeira do Fórum corrida (adenda) | (só base de dados) |
| I-54 | "Pedir ajuda é parte do plano" (com dois pontos, 3 frases) registada como confirmada por ti | (backlog) |

**Sementeira do Fórum (adenda):** antes, confirmei que há um perfil da equipa com as regras aceites: o da **Andrea** (nome no Fórum "Andrea", criado a 7 dez). As 9 conversas estão em nome dela. Ensaio em transação desfeita (10 conversas no total, 9 novas, "Quem somos" fixada, Fórum fechado; depois desfeito), e depois a sério. Verificado: 9 conversas da sementeira + 1 que já existia, "Quem somos: apresentem-se aqui" fixada, `forum_config.aberto = false`.

**Migrações:** nenhuma. **Edge functions:** nenhuma publicada (nenhuma mudou). **Produção:** nexseed.pt atualizada depois de cada merge (confirmado nos ficheiros publicados; o token da Vercel continua a dar 403).

## b) Bloqueado ou a meio

| O quê | Motivo | Quem |
|---|---|---|
| "Para ti" lote 2 visível às famílias | Precisa da tua revisão (V-185) | Elton |
| T-28 · job `e2e-equipa` do CI falhou uma vez esta noite | Sem anotação de teste: falhou num passo de preparação; passou nos três merges seguintes. Ler o registo precisa de login no GitHub | Gil |
| T-29 · teste "Ver o dia" | Depende do plano de demonstração do próprio dia (à sexta falhou por causa do plano deslocado de 7 dez) | Próxima sessão |
| Itens do backlog para além das 5 missões (I-23, P-05) | Não houve tempo nesta noite | Próxima sessão |
| Abrir nav_v2, onboarding_v2, Fórum, faturação, retenção, agenda na Google | Tudo como estava, por decisão tua | Elton |

## c) Testes novos para ti (Doc "Testes NexSeed")

- V-182 · Planeador, semana de 14 dez · Gerar o plano com as duas crianças · Cada atividade na disciplina certa; os episódios da história só nos blocos de Leitura (T-26)
- V-183 · Planeador, plano guardado, no telemóvel · Ver os botões · Um só em destaque ("Enviar por email"), "Descarregar PDFs" ao lado, "Mais" com "Folha para imprimir" (I-55)
- V-184 · Planeador, plano guardado · Trocar uma atividade · O botão passa a "Guardar alterações" e o subtítulo diz "Plano por guardar" (I-55)
- V-185 · Para ti (equipa) · Ler os 5 percursos novos · 5 leituras em cada, com "Rascunho"; dizer no chat o que fica revisto (I-54)
- V-186 · Financinhas › Importar histórico · O ficheiro do script · Aulas das duas crianças; níveis como propostas, nenhum aceite; sinais por confirmar (I-42, I-39, I-41)
- V-187 · Financinhas › Importar histórico · Mesmo ficheiro com uma data mudada; depois um texto qualquer · Pergunta o que fazer com a aula repetida; "Descarregar exemplo" quando falha (I-43, I-44)
- V-188 · Rumo do ano › Áreas, só teclado · Enter para abrir e logo Escape · Fecha à primeira (T-23)
- V-189 · Fórum (equipa) · Abrir · 9 conversas, "Quem somos" fixada; numa conta de família, "em breve" (I-47)

## d) Decisões que tomei sozinho (para confirmares)

1. **T-26:** se a IA falhar um bloco duas vezes, o bloco fica com o nome da disciplina (como já acontecia), em vez de o plano inteiro falhar.
2. **Planeador:** o botão em destaque é o passo que falta (guardar; depois enviar). "Folha para imprimir" foi para "Mais". "Regenerar" (que voltava ao formulário) passou a "Ajustar e gerar de novo".
3. **"Para ti":** títulos das obras em português quando os conheço com segurança, no original nos outros; uma leitura para quem educa sem outro adulto em casa dentro de "Tempo para o casal e para ti"; nenhuma referência ao Fórum (ainda fechado). As palavras de 14, 21 e 28 dez só aparecem se as passares a revisto a tempo.
4. **Importação:** os níveis aceites continuam a não entrar para uma criança que já tem fotografia (aparecem esbatidos, com a razão). "Substituir" atualiza a aula que existia com a do ficheiro. O perfil do ficheiro (fase, semanada) não é importado.
5. **T-23:** a correção vale para todas as janelas da app (não só o painel do Rumo); o botão de fechar passou a dizer "Fechar" aos leitores de ecrã (dizia "Close").
6. **Testes dos manuais:** escolhem agora uma criança do 1.º ciclo (desde o P-49, o pré-escolar não tem manuais e os dois testes falhavam).

## e) Registo de proveniência (merges da noite)

Coautoria IA: `Claude Opus 5.5`; sessão `df4a2475-dbaa-427f-b94a-30f0d60bfe6d`; Aprovado por `Elton (11 dez 2026, no chat: noite 4, T-26, Planeador, Para ti lote 2, importação da Financinhas e o que puder avançar)`; Data de aprovação `2026-12-11`. As linhas de cada commit (hashes de 10 caracteres) estão em `docs/SYNC_GOOGLE_DOCS.md`, entrada da noite 4.

| Data | Commit | Descrição | Spec |
|---|---|---|---|
| 2026-12-11 | `23080ba6d8` | Merge: T-26, atividades juntas ao horário pelo id do bloco | T-26 |
| 2026-12-11 | `011e168e18` | Merge: polimento do Planeador | I-55 |
| 2026-12-11 | `7609f5b1f8` | Merge: Para ti lote 2 em rascunho | I-54 |
| 2026-12-11 | `a91b61385d` | Merge: importação do histórico da Financinhas | I-42, I-39, I-41, I-43, I-44 |
| 2026-12-11 | `25cfec49e4` | Merge: T-23, Escape fecha sempre as janelas | T-23 |
