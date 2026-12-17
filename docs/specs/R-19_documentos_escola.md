# R-19 · Documentos para a escola: relatório do período e projeto educativo

Pedido do Elton (13 dez 2026), missão prioritária. Estado: fase a publicada a 14 dez, só para a equipa. **Aberta a todas as famílias no ramo `feat/r-19-abrir-documentos` (noite 10, 16 dez), à espera do OK para merge** (secção "Abrir às famílias", no fim). A fase b sem IA (guardar na conta, migração 063) está no ramo `feat/r-19-guardar-na-conta` (noite 11, 17 dez): ver `docs/specs/R-19_faseb.md`. A IA para a redação continua por decidir.

## Problema
O relatório atual (`TrimesterReportPDF`) é uma compilação de atividades. Não identifica o agrupamento, não tem estrutura de relatório e o texto não prevalece. A escola pede também um projeto educativo na matrícula, sem dar orientação. As famílias escrevem os dois documentos do zero, todos os períodos.

## O que a lei e as escolas esperam (pesquisa de 13 dez)
- **DL 70/2021:** o projeto educativo segue com o pedido de matrícula. Explica a organização do currículo (art. 7.º), com referência ao Perfil dos Alunos, às Aprendizagens Essenciais e às dimensões de Cidadania e Desenvolvimento. O protocolo de colaboração (art. 12.º) fixa a monitorização.
- **Fim de cada período:** a família entrega o portefólio (art. 18.º), pelo menos 10 dias antes do conselho de turma. O professor-tutor faz uma apreciação síntese. A lei não exige um relatório da família. Por isso, um relatório que leva o tutor área a área, com provas, é o que dá confiança.
- **Cidadania e Desenvolvimento (AE de 2025, em vigor desde 2025/26):** são oito dimensões. Direitos Humanos; Democracia e Instituições Políticas; Desenvolvimento Sustentável; Literacia Financeira e Empreendedorismo; Pluralismo e Diversidade Cultural; Media; Saúde; Risco e Segurança Rodoviária. No 1.º ciclo são todas obrigatórias.
- **Fontes:** minuta de protocolo da ES Arganil; nota explicativa do DL 70/2021; DGE, *Aprendizagens Essenciais de Cidadania e Desenvolvimento*.

## Proposta (fase a: o que está no ramo)
- Página `/documentos-escola`, só para a equipa (`useIsTeamAdmin`), com três separadores:
  - **Ficha da família** (uma vez por criança): nome completo do aluno, agrupamento, escola de matrícula, turma de referência, professor-tutor, nome completo do responsável educativo, forma de assinar, localidade e frase de fecho opcional.
  - **Relatório do período:** períodos (1.º, 2.º ou 3.º período; 1.º ou 2.º semestre; ano letivo) com datas editáveis. A app compõe o rascunho (`src/lib/schoolDocs/compose.ts`) a partir das notas das atividades do portefólio, das Aprendizagens Essenciais dadas no período (`child_content_progress`, em progresso ou consolidadas), dos manuais (unidades feitas e em curso), dos marcos, das atividades extracurriculares e das metodologias. Cada área tem texto livre e uma caixa de provas (AE e manuais). As fotos vêm desligadas: a família escolhe uma a uma e uma delas para a capa. O texto entre [parênteses retos] fica marcado como "por completar".
  - **Projeto educativo:** 11 secções e uma tabela do currículo por componente. Inglês é disciplina a partir do 3.º ano; antes, entra como sensibilização.
- **PDFs** (`src/components/pdf/schoolDocs/`): estilo próprio, sem marca NexSeed. Lora no texto, Nunito nos títulos (OFL, em `public/fonts`). Capa com a identificação completa, um título nunca separado do primeiro parágrafo, provas em caixa, fotos legendadas, assinatura com localidade e data.
- **Sem IA e sem migração:** a ficha e os rascunhos ficam no `localStorage` (`nexseed:docs-escola:v1:*`). Nada sai da app.

## Critérios de aceitação
1. Com a ficha preenchida, o PDF do relatório mostra o agrupamento, a escola, a turma, o tutor, o responsável, o período com as datas e o ano letivo.
2. Cada área inclui as notas do portefólio dentro do período, e só essas, e as AE em progresso ou consolidadas com data no período.
3. Nenhuma foto entra no PDF sem ter sido escolhida pela família.
4. O projeto educativo cita o DL 70/2021, o Perfil dos Alunos, as AE do ano e as oito dimensões de Cidadania.
5. Os rascunhos sobrevivem a recarregar a página no mesmo navegador.

## Fase b (por decidir com o Elton)
- **Guardar na base de dados:** tabela `school_documents` (family_id, child_id, kind, period, sheet jsonb, draft jsonb). Precisa de RLS, de entrar no export e no apagamento e da matriz RLS. Passa a funcionar em vários aparelhos e deixa o Elton e a Andrea editar a meias.
- **IA para melhorar a redação, opcional:** um botão "melhorar o texto" por secção, através da edge function. Só depois da Q-03 (Gemini pago, B-01) e com a revisão do doc 04. Enviar só o texto da secção, sem nome, datas de nascimento, escola ou fotos. O nome da criança troca-se por "a criança" antes do envio e volta depois.
- Abrir às famílias, mais uma entrada no Manual (`/ajuda`) e uma ligação a partir de Relatórios.
- Exportar para Word ou Google Docs.
- Ligar a Financinhas à dimensão "Literacia Financeira e Empreendedorismo", só do lado da NexSeed (D-030), reaproveitando o `financinhasReport`.

## Riscos
- **RGPD:** o texto e as fotos já são da família e não se envia nada a terceiros. O `localStorage` fica no aparelho da família, que pode apagá-lo; num computador partilhado os rascunhos ficam visíveis. Na fase b, migrar para o Supabase com RLS.
- **Regressões:** não há nenhuma. O `TrimesterReportPDF` e a página Relatórios não mudam.

## Esforço
Fase a: M (feita). Fase b: M (BD) + M (IA).

## Aprendizagens do primeiro relatório real (14 dez 2026)
Feito à mão para a família F-01 (C1, 2.º ano), a partir dos dados da app. O que passou para o modelo:
- **Registo do texto:** terceira pessoa ("O C1 concluiu…"), nem formal de ofício nem tom de conversa. Rascunhos sem "nós trabalhámos"; os campos por preencher dizem o que escrever e em que registo.
- **Estrutura de cada área:** o que foi feito (manual, unidades) → o que se viu na vida real (notas do portefólio) → caixa das Aprendizagens Essenciais (consolidado / em progresso) com a linha do manual no fim → fotos em pares, com legenda "Título, d de mês".
- **Atividades regulares fora de casa** (desporto, música, ateliers) entram em Expressões; grupos de ensino doméstico, bibliotecas e oficinas em Socialização.
- **Introdução:** um parágrafo de enquadramento e outro com a organização do período (manhã de estudo estruturado, tarde de projetos e saídas).
- **Professor-tutor** em branco imprime "Não indicado pelo agrupamento até à data" (há agrupamentos que não o indicam).
- **Data da assinatura:** a do fim do período, não a do dia em que se gera o PDF.
- **Paragrafação:** um só estilo de parágrafo (justificado, mesmo espaçamento), sem linhas em branco soltas. Cor de destaque verde da app (não castanho).
- **Projeto educativo:** a referência real segue Identificação → Enquadramento → Perfil (interesses, pontos fortes, competências a desenvolver, estilo de aprendizagem) → Objetivos gerais e específicos (académicos, pessoais e sociais, expressivos, projetos) → Currículo (tabela) → Projetos estruturantes e atividades regulares → Metodologias → Tempo e espaço → Recursos → Avaliação → Articulação. O modelo ganhou a secção "Projetos e atividades regulares" e os pontos fortes e competências no perfil.

## Abrir às famílias (noite 10, 16 dez 2026)
- **Acesso:** a mesma regra dos Relatórios (`src/lib/schoolDocs/access.ts`): funcionalidade `relatorios`, plano Família. Com a faturação desligada (hoje), todas as famílias entram; a equipa entra sempre. Quem não tem acesso vê o convite dos Relatórios (o mesmo título e texto), sem "Agora não", para nunca ficar um ecrã vazio.
- **Onde se encontra:** "Documentos para a escola" no grupo Registo (navegação nova, `navV2.ts`, ao lado de Relatórios e com a mesma funcionalidade) e na barra antiga (Registar & Provar); nos Relatórios, um cartão que leva à página.
- **Rascunhos no aparelho:** a página diz "Os rascunhos ficam só neste aparelho e neste navegador." e tem "Apagar os rascunhos deste aparelho", com confirmação na própria página. Apaga só as chaves `nexseed:docs-escola:v1:*` das crianças desta família (`clearFamilyDrafts`); as de outra família no mesmo navegador e as outras chaves da app ficam.
- **Manual:** secção "Documentos para a escola" no `/ajuda`.
- **Sem IA nem envio para fora:** a página não chama nenhuma edge function (confirmado no browser: 0 pedidos a `/functions/v1/`, 0 pedidos fora do Supabase da app). Lê do Supabase da família as atividades, as aprendizagens, os manuais, os marcos e as fotos (URLs assinadas). O evento de analytics leva só o tipo de documento (`escola_relatorio` ou `projeto_educativo`); antes levava o nome do período, que é texto livre.
- **Critérios de aceitação 1 a 5:** confirmados no browser com a conta de demonstração e dados fictícios (relatório no noite 10).
