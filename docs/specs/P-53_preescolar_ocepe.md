# P-53 · Pré-escolar: todas as áreas e domínios das OCEPE (V-157 reaberto)

Origem: Elton, nota no Testes NexSeed, até 11 dez (nota 3). Missão: Plano à medida de cada criança.

**Problema.** Desde o P-49 (8 dez), uma criança do pré-escolar via só as três áreas grandes (Formação Pessoal e Social, Expressão e Comunicação, Conhecimento do Mundo) no Diário e no plano, e no Rumo do ano › Áreas os nomes do 1.º ciclo (Português, Matemática, Artes e Expressão, Estudo do Meio). Os domínios das OCEPE não apareciam.

**Leitura escolhida (Q-26).** A nota diz "todas as áreas e domínios das OCEPE escolhidos para a criança". A app não tem um sítio onde se escolham áreas por criança, por isso a leitura mais provável é: **as áreas e os domínios das OCEPE que estão no currículo da criança** (o do pré-escolar na base de dados). A Expressão e Comunicação aparece pelos seus domínios: Linguagem Oral e Abordagem à Escrita, Matemática, Educação Artística, Educação Física. Fica a pergunta Q-26 para o Elton confirmar (ou dizer onde quer escolher as áreas de cada criança).

**Proposta.** Uma só definição (`PRESCHOOL_AREAS` e `PRESCHOOL_CONTENT_FIELDS` em `src/lib/childDisciplines.ts`, `PRESCHOOL_GC_LABELS`/`gcLabel` em `src/lib/gcConstants.ts`) usada em:
- **Diário › Nova Atividade:** as 6 opções (FPS; EC · 4 domínios; Conhecimento do Mundo).
- **Plano:** as atividades do pré-escolar mostram o domínio (Português → EC · Linguagem Oral e Abordagem à Escrita; Matemática → EC · Matemática; Expressão → EC · Educação Artística); "Ajustar os conteúdos desta semana" tem os 6 campos; o pedido à IA leva os mesmos nomes.
- **Rumo do ano › Áreas:** os nomes das OCEPE nas disciplinas do currículo do pré-escolar.
- **Manuais:** a lista das áreas e dos domínios da criança (os manuais com índice continuam a entrar a partir do 1.º ano, P-49).

**Dados.** Sem migração. Os registos antigos com `expression_communication` continuam válidos e com o mesmo nome.

**Critérios.** Testes de `childDisciplines.test.ts` atualizados; o teste V-198 no TESTES.md. Esforço S/M.
