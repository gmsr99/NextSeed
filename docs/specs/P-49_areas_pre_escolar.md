# P-49 · Áreas do pré-escolar (8 dez 2026)

Nota do Elton (7 dez, Testes NexSeed): "Está um erro com esta parte no site: quando se trata de uma criança em idade pré-escolar, não são estas as disciplinas que ela tem." A nota não diz o ecrã.

## Passo 1 · Levantamento (código, 8 dez)
Onde uma criança do pré-escolar via disciplinas do 1.º ciclo:

| Ecrã | O que mostrava | Fonte |
|---|---|---|
| Rumo do ano › Calendário › Manuais ("Adicionar manual, curso ou PDF") | Português, Matemática, Estudo do Meio, Inglês, Artes e Expressão | `MANUAL_DISCIPLINES` (`src/lib/manualIndex.ts`); a BD (`child_manuals`, migração 026) só aceita estas cinco |
| Diário › Nova Atividade (e pelo botão do portefólio): "Área Curricular" e "Também trabalhou" | Português, Matemática, Estudo do Meio, Expressão Artística, Inglês, Projeto… e até os blocos fixos do dia (Almoço, Pausa, Ritual, Relaxamento) | `Object.entries(DISCIPLINE_LABELS)` (`src/lib/planGenerator.ts`) |
| Diário › "Do plano da semana" | A área do plano (Português, Matemática…), porque o plano do pré-escolar usa as mesmas chaves do irmão, no mesmo horário | `PlanActivityPicker` |
| Rumo do ano › Áreas | Sem conteúdos; o texto dizia "vai do pré-escolar ao 4.º ano" (contraditório) | `AreasView` |

Sem problema: Portefólio (filtros) e Relatórios mostram só as áreas que existem nos registos; Crianças › ficha mostra a cobertura vinda da BD.
Fora da lista, por confirmar com o Elton: o **Planeador** mostra as atividades do pré-escolar com as etiquetas do horário ("Português", "Matemática"), porque os horários estão alinhados com os do irmão. Se a nota era sobre este ecrã, é outra entrega.

## Passo 2 · O que mudou
- `disciplinesForChild(child)` (`src/lib/childDisciplines.ts`): pré-escolar → Formação Pessoal e Social, Expressão e Comunicação, Conhecimento do Mundo (chaves `personal_social`, `expression_communication`, `world_knowledge`); 1.º ciclo → as de hoje, sem os blocos fixos do dia. `disciplinesForChildren` junta as etapas quando a atividade é para várias crianças (R-18).
- Nova Atividade usa-a no "Área Curricular" e no "Também trabalhou". "Do plano da semana" passa a área do plano para a área das OCEPE (`planDisciplineForChild`).
- **Manuais no pré-escolar:** em vez do botão "Adicionar manual", uma frase: "No pré-escolar o plano segue as áreas das Orientações Curriculares…; os manuais entram a partir do 1.º ano." Porquê: o rumo do ano não existe para o pré-escolar e a BD dos manuais só aceita as disciplinas do 1.º ciclo, por isso um manual guardado não teria efeito no plano. Os manuais já guardados continuam visíveis, para editar ou retirar.
- Áreas: texto próprio para o pré-escolar.
- Sem migração. Registos antigos com disciplinas do 1.º ciclo continuam a aparecer; só deixam de ser oferecidas.

## 2.ª parte (8 dez, 14h50): o ecrã da nota era o Planeador
O Elton confirmou com uma imagem: era "Ajustar os conteúdos desta semana" (Plano Semanal), que no pré-escolar mostrava Linguagem, Matemática, Expressão Artística e Explorar o Mundo.
- Os campos do pré-escolar passam a ser as três áreas (`PRESCHOOL_CONTENT_FIELDS`). O prompt diz à IA em que atividades do horário entra cada área.
- No Planeador, as atividades do pré-escolar mostram a área das OCEPE (`planLabelForChild`), em vez de "Português" ou "Matemática". Só a etiqueta: o plano guardado continua com as chaves do horário, alinhado com o irmão.
- 3.ª parte (8 dez, 15h): o mesmo no "Ver o dia" do Início, no diálogo do dia, no guia de atividades e na folha da semana (pedido do Elton). O mapa da criança já não mostrava área no pré-escolar.
