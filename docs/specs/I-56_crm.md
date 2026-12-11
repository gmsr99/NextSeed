# I-56 · CRM da equipa (versão NexSeed, B2C)

Pedido do Elton (M3, 11 dez 2026). Depende do **I-57 (M2, códigos de origem)**: a implementação só começa depois de o I-57 estar no `main`. Esta spec fica escrita antes, para fixar o ponto de ligação (secção 10).

## Problema
O Elton e a Andrea falam com comunidades, grupos, criadoras de conteúdo, associações e media que chegam às famílias. Hoje isso vive num Sheet ("NexSeed | Afiliados e parceiros") e na memória: não se sabe, em cada dia, com quem se está a falar, em que ponto está cada relação, qual é o próximo passo, nem quantas famílias cada parceiro trouxe.

## Proposta
Um CRM pequeno, só para a equipa, em `/equipa/crm`. A NexSeed é B2C: **as famílias não entram no CRM** (já estão na app; o funil delas está em `/equipa/funil`). O CRM é para quem chega às famílias.

### Princípios (não negociáveis)
1. Nenhuma conversa aberta sem próxima ação e data. A base de dados recusa guardar sem elas.
2. Registam-se contactos, não contadores. Reuniões, mensagens e respostas contam-se a partir do histórico.
3. O histórico só se cria e se lê. Corrigir é registar um contacto novo que substitui o anterior (`substitui`).
4. Cada resultado de contacto tem uma só regra, que cria o passo seguinte com prazo.
5. Numa parceria mede-se as famílias que traz (registos e ativações pelo código de origem), não euros. Sem comissões nesta fase (A-06).
6. Só contactos profissionais públicos. Nada copiado de grupos privados. Nada real no repositório (testes e sementeiras com dados fictícios: `Comunidade Exemplo`, `@exemplo.invalid`).

## 1. Base de dados

Migração **058** (a 057 fica para o I-57), aditiva. RLS ligada em todas as tabelas, com políticas só para `is_team_admin()` nas 4 operações (exceto `crm_activities`: ver abaixo). `anon` sem permissões. Família e membro convidado não veem nada.

Os valores das listas fechadas (tipo, país, canal, fase, resultado…) são `text` com `CHECK`, com as chaves em minúsculas sem acentos (ex.: `ensino_domestico`); os rótulos em português vivem no cliente (`src/lib/crm/labels.ts`). As listas que a equipa edita (motivos, origens, tipos de oportunidade) vivem em `crm_lists`.

### crm_organizations (quem chega às famílias)
| Coluna | Notas |
|---|---|
| `nome` | obrigatório |
| `tipo` | `comunidade_ensino_domestico`, `grupo_online`, `criadora_conteudo`, `associacao`, `escola_projeto_educativo`, `literacia_financeira`, `media_podcast`, `parceiro_institucional`, `pessoa` (sem organização: ver crm_people) |
| `pais` | `PT`, `BR`, `outro` |
| `canal` | `instagram`, `facebook`, `whatsapp`, `youtube`, `site`, `email`, `presencial` |
| `ligacao` | URL pública (opcional) |
| `publico` | array de `ensino_domestico`, `afterschooling`, `financinhas` |
| `alcance`, `alcance_data` | inteiro aproximado e a data em que foi visto |
| `produto` | `nexseed`, `financinhas`, `ambos` |
| `encaixe` | 1 a 3 (encaixe com a nossa voz) |
| `prioridade` | `A`, `B`, `C` |
| `estado` | `por_contactar`, `em_relacao`, `parceiro_ativo`, `ex_parceiro`, `nao_contactar` (ver abaixo como se calcula) |
| `marca_financeira` | booleano: banco ou marca com produtos financeiros para crianças (regra da Financinhas, secção 7) |
| `origem` | chave de `crm_lists` (`origem`) |
| `responsavel` | `user_id` de um team_admin (`on delete set null`) |
| `notas` | texto |
| `importado_em`, `importado_por`, `importado_lote` | preenchidos só pela importação |
| `nao_contactar_em` | data; definitivo |

**Estado global**, calculado por trigger a partir das oportunidades (não se escreve à mão, exceto `nao_contactar`): nenhuma oportunidade → Por contactar; alguma em Identificada a Combinado ou Em pausa → Em relação; alguma Ativa → Parceiro ativo; já teve Ativa e nenhuma aberta → Ex-parceiro; `nao_contactar_em` preenchida → Não contactar (ganha a tudo).

### crm_people
`organizacao_id` (opcional), `nome`, `papel` (`decide`, `divulga`, `contacto`), `contacto` (email, telefone ou perfil público, texto), `estado` (`ativa`, `saiu`, `contacto_invalido`), `base_legal` (`interesse_legitimo_b2b`, `consentimento`), `consentimento_em` (data), `nao_contactar_em`, `ultimo_contacto_em` (mantido por trigger, para a revisão anual).

CHECK: sem organização ⇒ `base_legal = 'consentimento'` e `consentimento_em` preenchida (as mães da co-criação).

### crm_opportunities (a relação concreta; uma organização pode ter várias)
| Coluna | Notas |
|---|---|
| `organizacao_id` | obrigatório (uma pessoa sozinha tem uma organização do tipo `pessoa`, criada no mesmo gesto) |
| `tipo` | chave de `crm_lists` (`tipo_oportunidade`): Divulgação, Colaboração de conteúdo, Co-criação ou teste (mães), Embaixadora (sem comissão), Media, Parceria Financinhas |
| `fase` | secção 2 |
| `combinado` | texto curto |
| `inicio_em` | data para começar (Combinado) |
| `proxima_acao`, `proxima_acao_em` | obrigatórias, exceto em Não avançar |
| `voltar_em` | obrigatória em Em pausa |
| `motivo` | chave de `crm_lists` (`motivo_nao_avancar`), obrigatória em Não avançar |
| `reativar_em`, `reativada` | reativação opcional a 12 meses, uma vez só |
| `origin_code_id` | código do I-57 (secção 10) |
| `responsavel` | `user_id` de um team_admin |

**Próxima ação = a tarefa aberta mais próxima.** As colunas `proxima_acao` e `proxima_acao_em` são mantidas por trigger a partir de `crm_tasks` (uma só fonte de verdade). Mudar a próxima ação à mão cria uma tarefa `manual`. Fechar a última tarefa aberta de uma oportunidade aberta obriga a criar a seguinte no mesmo gesto (a função recusa: "Falta o passo seguinte").

### crm_activities (o histórico)
`oportunidade_id` ou `organizacao_id` (pelo menos um), `pessoa_id`, `tipo` (`mensagem`, `email`, `chamada`, `reuniao`, `publicacao_deles`, `nota`), `ocorreu_em` (timestamptz), `resultado` (secção 3; nulo em `nota`), `nota` (até 500 caracteres), `automatica` (bool), `autor` (`user_id`, `on delete set null`), `autor_nome` (cópia do nome no momento, para o histórico continuar legível), `substitui` (id, opcional), `criada_em`.

**Imutável:** políticas só de `SELECT` e `INSERT` para team_admins; `REVOKE UPDATE, DELETE` a `authenticated` e `anon`; trigger `BEFORE UPDATE OR DELETE` que recusa sempre, mesmo com a service role. **Única exceção:** `crm_delete_person` (secção 7), que liga uma variável de sessão local à transação para tirar a pessoa do histórico. Teste de BD garante as duas coisas.

Uma atividade substituída continua visível na linha do tempo, riscada, com "Corrigido em …". As contagens ignoram as substituídas.

### crm_tasks
`oportunidade_id` ou `organizacao_id`, `pessoa_id` (opcional), `o_que`, `prazo` (data), `lembrete_em` (opcional, para a véspera de reuniões), `feita_em`, `cancelada_em`, `origem` (`regra:<resultado>` ou `manual`), `atividade_id` (a que a gerou), `responsavel`.

### crm_lists
`lista` (`motivo_nao_avancar`, `origem`, `tipo_oportunidade`, `prazo`), `chave`, `rotulo`, `dias` (inteiro, só em `prazo`), `ordem`, `ativo`. Desativar em vez de apagar (os registos antigos continuam a apontar para a chave). Sementeira com os valores desta spec:

| Prazo (`lista = 'prazo'`) | Dias |
|---|---|
| `sem_resposta` | 5 (úteis) |
| `sem_resposta_max` | 3 (tentativas) |
| `pausa_sem_resposta_meses` | 3 |
| `contacto_invalido` | 2 (úteis) |
| `pessoa_saiu` | 5 (úteis) |
| `interessada` | 1 (útil) |
| `pediu_info` | 1 (útil) |
| `ver_resultado` | 7 (corridos) |
| `agora_nao_meses` | 3 |
| `arrefecer_ativa_semanas` | 6 |
| `arrefecer_conversa_semanas` | 4 |
| `revisao_meses` | 24 |

Motivos iniciais de "Não avançar": Sem interesse; Público não encaixa; Não fazem parcerias; Pedem pagamento ou comissão; Valores ou voz diferentes; Sem resposta depois de pausa; Outro.

### Índices
`crm_opportunities (fase)`, `(proxima_acao_em)`, `(responsavel)`; `crm_tasks (prazo) where feita_em is null and cancelada_em is null`; `crm_activities (oportunidade_id, ocorreu_em desc)` e `(organizacao_id, ocorreu_em desc)`; `crm_organizations` com `pg_trgm` sobre `unaccent(nome)` para a pesquisa (as extensões já existem desde a 054).

## 2. Fases e critérios

Comuns a todos os tipos. Cada fase só entra se cumprir o critério; quem verifica é um trigger `BEFORE INSERT OR UPDATE` em `crm_opportunities`, que recusa com uma mensagem em português (código `P0001`, texto mostrado tal qual na app).

| Fase | Critério para entrar | Mensagem se falhar |
|---|---|---|
| Identificada | a organização tem uma pessoa ativa com contacto, ou `ligacao`/`canal` preenchidos | "Falta um contacto: juntem uma pessoa ou a ligação do canal." |
| Em contacto | há pelo menos uma atividade (não `nota`, não substituída) | "Ainda não há nenhum contacto registado." |
| Em conversa | houve uma resposta (resultado diferente de Sem resposta/Devolvido) **e** há uma reunião ou conversa marcada ou feita (`reuniao_marcada` ou atividade `reuniao`/`chamada`) | "Ainda não houve resposta com conversa marcada." |
| Combinado | `combinado` escrito e `inicio_em` preenchida | "Escrevam o que foi combinado e a data para começar." |
| Ativa | `origin_code_id` preenchido (botão "Criar código" na própria mensagem) | "Uma parceria ativa precisa de um código de origem." |
| Em pausa | `voltar_em` preenchida, no futuro | "Digam quando voltamos a falar." |
| Não avançar | `motivo` preenchido | "Escolham o motivo." |

Em todas, exceto Não avançar: `proxima_acao` e `proxima_acao_em` não nulas ("Falta a próxima ação e a data."). Em Em pausa a próxima ação é criada sozinha ("Voltar a falar", na data `voltar_em`).

Uma reunião registada sem passo seguinte combinado não muda a fase (a regra de `reuniao` só cria a tarefa; a mudança para Combinado é sempre um resultado `combinamos`).

**Reativação:** ao passar a Não avançar pode marcar-se "Lembrar daqui a 12 meses": cria uma tarefa a 12 meses. Ao reativar, `reativada = true`; uma segunda passagem a Não avançar já não oferece a opção.

Mudanças de fase ficam no histórico como atividade `nota` automática ("Fase: Em contacto → Em conversa").

## 3. Regras de cada resultado

Tudo numa função `crm_log_activity(...)` (`SECURITY INVOKER`, corre com a RLS de quem chama), numa só transação: insere a atividade, aplica a regra, fecha a tarefa aberta que respondia a este contacto (se houver) e cria a seguinte. Prazos de `crm_lists`. **Dias úteis** = segunda a sexta, sem feriados nacionais, contados a partir da data de hoje em Lisboa (`(now() at time zone 'Europe/Lisbon')::date`), com a função `crm_add_business_days(date, int)`.

Feriados nacionais (função `crm_is_holiday(date)`, calculada, sem tabela para manter): 1 jan, Sexta-feira Santa, Domingo de Páscoa, 25 abr, 1 mai, Corpo de Deus, 10 jun, 15 ago, 5 out, 1 nov, 1 dez, 8 dez, 25 dez. A Páscoa pelo algoritmo de Meeus/Butcher. Carnaval e feriados municipais não contam.

| Resultado | Efeito | Tarefa criada |
|---|---|---|
| `sem_resposta` | conta as `sem_resposta` seguidas desde a última resposta nesta oportunidade | "Novo contacto (outro canal: X)" em 5 dias úteis, sugerindo um canal ainda não usado, se houver. **À 3.ª seguida:** Em pausa por 3 meses, motivo na nota automática |
| `devolvido` (mensagem ou email devolvido, contacto errado) | pessoa → `contacto_invalido` | "Procurar contacto" em 2 dias úteis |
| `pessoa_saiu` | pessoa → `saiu` | "Identificar novo contacto" em 5 dias úteis |
| `interessada` | — | "Propor conversa" em 1 dia útil |
| `pediu_info` | — | "Enviar apresentação ou kit" em 1 dia útil |
| `reuniao_marcada` (pede data e hora) | fase → Em conversa (se cumprir o critério) | "Reunião" na data, com lembrete na véspera (dia útil anterior não se aplica: véspera de calendário) |
| `combinamos` (pede o que foi combinado e a data) | fase → Combinado | "Confirmar arranque" na data combinada |
| `publicou` (pede o que publicou: ligação ou texto) | regista a publicação; se em Combinado e com código, fase → Ativa | "Ver resultado (registos pelo código)" 7 dias depois |
| `agora_nao` (data opcional) | fase → Em pausa até à data dita, ou 3 meses | "Voltar a falar" nessa data |
| `sem_interesse` (pede o motivo, da lista) | fase → Não avançar | nenhuma (opção de lembrar a 12 meses) |
| `nao_contactar` | pessoa (ou organização, se for a ela) → `nao_contactar_em = hoje`; todas as tarefas abertas canceladas; oportunidades abertas → Não avançar com motivo "Pediu para não ser contactada" | nenhuma; definitivo (RGPD) |

Não há cadência automática de mensagens: a app nunca envia nada às organizações. É sempre uma pessoa da equipa a escrever; a app só lembra.

## 4. Ecrãs (`/equipa/crm`, só team_admins; telemóvel e computador)

Rotas com `lazyWithReload`; quem não é team_admin vê o "Não encontrado" habitual das páginas da equipa.

- **Hoje** (`/equipa/crm`, entrada): tarefas de hoje e atrasadas (por responsável, "As minhas" por omissão); oportunidades sem próxima ação (deve estar vazio; se não estiver, aparece em primeiro); pausas que voltam esta semana; parcerias a arrefecer (Ativa sem contacto há 6 semanas; Em conversa há mais de 4). Cada linha tem "Feito" (que abre o registo rápido já preenchido) e "Adiar" (nova data, fica no histórico).
- **Quadro** (`/equipa/crm/quadro`): colunas por fase. Arrastar no computador; no telemóvel, "Mudar fase" num menu. Se o critério falhar, a carta volta ao sítio e aparece a mensagem da secção 2, com o atalho para resolver (ex.: "Criar código").
- **Ficha da organização** (`/equipa/crm/org/:id`): dados e pessoas; oportunidades; linha do tempo dos contactos (com as substituídas riscadas e "Corrigir", que regista um contacto novo com `substitui`); códigos de origem com famílias registadas e ativadas (1.º plano), **só números**; "Não contactar" (pede confirmação, explica que é definitivo).
- **Registo rápido:** botão flutuante sempre visível nas páginas do CRM. 4 campos: organização (pesquisa com as recentes primeiro), tipo, resultado, nota. Os campos extra aparecem só quando o resultado os pede (data da reunião, o que foi combinado, motivo). Mostra logo a tarefa criada ("Próximo: Novo contacto, quinta 18 dez"). Meta: 15 segundos no telemóvel; teste e2e com no máximo 6 toques de seleção.
- **Lista** (`/equipa/crm/lista`): pesquisa por nome (sem acentos), filtros tipo, país, produto, fase, responsável, prioridade; 50 por página; exportação CSV.
- **Definições** (`/equipa/crm/definicoes`): editar motivos, origens, tipos de oportunidade e prazos; importação; revisão anual (secção 7).

Textos na voz NexSeed: claros, sem vermelho alarmista ("atrasada" em âmbar).

## 5. Boletim de segunda

Edge function `crm-weekly-digest` (`verify_jwt = true`), agendada com `pg_cron` + `pg_net` como o lembrete de domingo (migração 033): corre às 07:00 e às 08:00 UTC de segunda e só envia quando em Lisboa são 08:00.

- Só para os emails dos team_admins (lidos no servidor). Via Resend, como as outras.
- Blocos, até 5 linhas cada (com "e mais N" quando houver mais): tarefas da semana, atrasadas, pausas que voltam, a arrefecer, famílias trazidas na última semana por parceiro (registos e ativações pelo código).
- **Idempotente:** tabela `crm_digest_runs (semana date primary key, enviado_em)`; `insert … on conflict do nothing returning` antes de enviar; se não inseriu, não envia. Correr duas vezes envia uma.
- **Modo de teste:** `?teste=1` chamado com o JWT de um team_admin envia já, só para a caixa de quem chamou, e não marca a semana.
- Sem link de "deixar de receber" (é email interno), mas com a linha "Recebes isto porque és da equipa NexSeed".

## 6. Importação e exportação

**Importação do CSV do Sheet "NexSeed | Afiliados e parceiros"** (Definições › Importar). Colunas esperadas: nome, tipo, país, canal, ligação, público, alcance aproximado, produto, encaixe, prioridade, notas. O cabeçalho é lido por nome (sem acentos, sem maiúsculas), não pela ordem.

1. **Ensaio** (`crm_import_preview(linhas jsonb)`, sem escrever nada): devolve cada linha com `entra`, `duplicado` ou `recusada`, **sempre com o motivo**:
   - duplicado: mesmo nome (sem acentos, sem maiúsculas, sem espaços a mais) **e** mesma ligação (normalizada: sem `https://`, `www.`, barra final); diz com qual organização;
   - recusada: sem nome; tipo, país, canal ou produto que não está na lista (diz o valor e os aceites); encaixe fora de 1 a 3; prioridade fora de A/B/C; alcance não numérico;
   - colunas a mais: ignoradas e listadas num aviso; colunas em falta: as obrigatórias (nome) recusam o ficheiro todo com a lista do que falta, as opcionais ficam vazias.
   - marcas financeiras (secção 7): entram em Não contactar, com a nota.
2. **Confirmar por lotes** de 50 (`crm_import_commit(linhas jsonb, lote uuid)`): volta a validar no servidor, insere só as `entra`, marca `importado_em`, `importado_por`, `importado_lote`. Repetir o mesmo lote não duplica.
3. Codificação: UTF-8 (com ou sem BOM); se o ficheiro vier em Windows-1252 (Excel), o ensaio deteta e converte, e avisa.

**Exportação:** CSV das organizações e das oportunidades (filtros da Lista aplicados), UTF-8 com BOM para abrir bem no Excel. Pessoas não entram na exportação (minimização); entram só nas fichas.

## 7. RGPD

- Só contactos profissionais públicos (aviso fixo no formulário da pessoa: "Só contactos públicos e profissionais. Nada copiado de grupos privados.").
- Pessoas sem organização (mães da co-criação): só com consentimento registado e data (CHECK na BD).
- **Não contactar** é definitivo: tira a pessoa ou a organização de todas as listas, tarefas, quadro e boletim; a ficha mostra só o nome e a data, para não voltarmos a contactar. Não há botão para desfazer.
- **Apagar pessoa** (`crm_delete_person(id)`): apagamento real, um a um (a função recebe um só id; não há seleção múltipla). Apaga a linha; nas atividades dessa pessoa põe `pessoa_id = null` e substitui a nota por "[apagado a pedido]" (única escrita no histórico permitida, por variável de sessão local). As tarefas dela são canceladas.
- **Revisão anual:** em Definições, a lista das pessoas sem contacto há 24 meses, para a equipa decidir (manter, apagar, não contactar). Nada se apaga sozinho. Aparece também no boletim de segunda da 1.ª semana de cada trimestre, só o número.
- **Bancos e marcas com produtos financeiros para crianças** (`marca_financeira = true`): estado Não contactar por omissão, com a nota "sem decisão do Elton" (regra da Financinhas). Só sai desse estado quando a nota for mudada para a decisão, registada como atividade. (Exceção explícita à regra "Não contactar é definitivo": aqui foi a equipa, não a pessoa, que decidiu.)
- **Exportação de dados da família:** os dados do CRM não entram no `export-family-data` (não são de famílias).
- **Decisão (registada aqui, a pedido do Elton):** se a conta de um team_admin for apagada, os dados do CRM **ficam**: são da NexSeed, não da pessoa. `responsavel` e `autor` passam a nulo (`on delete set null`) e o histórico continua legível pelo `autor_nome`. O `delete-family-account` não toca nas tabelas `crm_*`.
- **Doc 04:** entrada nova em "Por aplicar" no SYNC (contactos de parceiros, interesse legítimo, retenção e revisão a 24 meses).

## 8. Testes

- **BD** (`supabase/tests/150_crm.test.sql`, papel de equipa no CI):
  - RLS: família, membro convidado e anon não veem nada em nenhuma tabela `crm_*`; team_admin lê e escreve tudo;
  - histórico: `UPDATE` e `DELETE` em `crm_activities` falham para team_admin e para a service role; `crm_delete_person` consegue limpar só a pessoa;
  - um teste por regra da secção 3 (11), incluindo a 3.ª Sem resposta → Em pausa por 3 meses e Não contactar a cancelar as tarefas;
  - critérios de fase: recusa sem próxima ação, Em pausa sem data, Não avançar sem motivo, Ativa sem código, reunião sem passo seguinte não avança;
  - dias úteis: 24 dez 2026 (quinta) + 1 = 28 dez (salta o Natal e o fim de semana); 30 nov 2026 (segunda) + 1 = 2 dez (salta 1 dez); 7 dez 2026 + 1 = 9 dez (salta 8 dez); Sexta-feira Santa 2027 (26 mar) e Corpo de Deus 2027 (27 mai, quinta, feriado a meio da semana);
  - importação: duplicado por nome e ligação, colunas a mais e a menos, acentos (`Associação` = `associacao`), lote repetido não duplica;
  - boletim: duas chamadas à reserva da semana, só a primeira devolve verdadeiro.
- **Unitários (vitest):** leitura do CSV (cabeçalhos, BOM, Windows-1252), rótulos.
- **e2e:** Hoje, registo rápido (com contagem de toques) e mudança de fase recusada com mensagem; conta de equipa de teste, dados fictícios criados e apagados no próprio teste.

## 9. Fica de fora, de propósito
Propostas e valores; comissões e programa de afiliados pago (A-06, depois de março); mailing em massa e qualquer envio automático às organizações; áudio e transcrição; território e perfis além de team_admins; as famílias que usam a app.

## 10. Ligação ao I-57 (códigos de origem)

O CRM só precisa de duas coisas do I-57. Se o I-57 lhes der outros nomes, adapta-se aqui antes de implementar:
- uma tabela de códigos com `id`, `codigo`, e a possibilidade de a equipa criar um código a partir do CRM (função `create_origin_code(rotulo)` ou equivalente, só team_admins);
- uma função só de agregados, só para team_admins: `origin_code_stats(ids uuid[], desde timestamptz)` → `(code_id, registos, ativacoes)`, onde ativação = família com o 1.º plano gerado. Nunca devolve ids ou nomes de famílias.

`crm_opportunities.origin_code_id` referencia a tabela do I-57 (`on delete set null`). Um código pode estar ligado a mais de uma oportunidade da mesma organização (a mesma parceria em fases diferentes), nunca a organizações diferentes (índice único parcial).

## Critérios de aceitação
- Não é possível guardar uma oportunidade aberta sem próxima ação e data, nem as transições da secção 2 sem o critério (testes de BD).
- Registar "Sem resposta" no telemóvel cria a tarefa a 5 dias úteis, visível em Hoje.
- Passar a Ativa sem código mostra a mensagem e o botão para criar um.
- Importação do Sheet em ensaio mostra, para cada linha, entra, duplicado ou recusada com o motivo.
- Boletim em modo de teste chega só à caixa de quem pediu; o agendado, chamado duas vezes, sai uma.
- Família, convidado e anon: zero linhas em todas as tabelas `crm_*`.

## Impacto técnico
- Migração 058 (+ reversão em `supabase/rollback/058_crm.sql`), sementeira das listas na própria migração.
- Edge function nova `crm-weekly-digest` e agendamento `pg_cron` (correr à parte, como o 033).
- Páginas novas em `src/pages/equipa/crm/`, lógica de cliente em `src/lib/crm/`. Sem bibliotecas novas (CSV lido à mão; o quadro usa arrastar nativo e o menu "Mudar fase").
- `CLAUDE.md`: próxima migração 059; nota de que `crm_*` são da equipa (fora do isolamento por família, como o Fórum).

## Riscos
- **RGPD:** dados de terceiros (pessoas de contacto). Mitigado: só públicos e profissionais, base legal por pessoa, Não contactar definitivo, apagamento real, revisão a 24 meses, sem exportação de pessoas. Entrada no doc 04 antes de importar o Sheet real.
- **Regressões:** nenhuma tabela existente muda. O `delete-family-account` e o `export-family-data` ficam iguais (verificar no teste que não leem `crm_*`).
- **Dependência:** sem o I-57 não há "Ativa" nem famílias por parceiro. Não se implementa antes.
- **Tempo da equipa (D-023):** o CRM só funciona se for mais rápido do que o Sheet. Por isso o registo rápido e a página Hoje são o núcleo; o resto pode ficar para uma 2.ª passagem se o esforço apertar.

## Decisões (confirmadas pelo Elton a 11 dez 2026, no chat, todas as 6)
1. Migração 058; a 057 fica para o I-57.
2. "Marca financeira" é um campo próprio (sim/não), não um tipo novo de organização.
3. Pessoa sem organização ganha uma organização do tipo `pessoa` (as oportunidades ficam sempre numa organização).
4. As pessoas não entram na exportação CSV.
5. A lista de feriados é calculada (inclui Páscoa e Corpo de Deus); Carnaval e feriados municipais não contam.
6. "Publicou" passa uma oportunidade Combinado com código a Ativa sem passo extra.

## Esforço
L. Ordem dentro do trabalho: BD e testes → Hoje e registo rápido → ficha e quadro → importação → boletim → lista, exportação e definições.

## Testes para o Elton (V-193 em diante, depois de publicado)
- V-193: importar o Sheet em modo de ensaio e ver entra/duplicado/recusada com motivo.
- V-194: registar um contacto no telemóvel com "Sem resposta" e ver a tarefa a 5 dias úteis.
- V-195: tentar passar uma oportunidade a Ativa sem código e ver a app a pedir um.
- V-196: receber o boletim de segunda em modo de teste, só na caixa dele.

## Implementação (noite 6, 11 dez 2026)
Dois ajustes pedidos pelo Elton (prompt da noite 6):
1. O tipo **`marca`** entra na lista de tipos de organização (há marcas no Sheet de parceiros).
2. A importação aceita o Sheet tal como é exportado em CSV, com as colunas `Nome | Segmento | Tipo | País | Canal principal | Ligação pública | Público | Alcance aproximado | Produto | Encaixe (1-3) | Prioridade | Estado | Notas | Fonte` (`src/lib/crm/importSheet.ts`): os rótulos em português passam a chaves; "—" e vazio contam como vazio; Segmento e Fonte vão para as notas; "Estado = Não contactar" passa a `nao_contactar` com `marca_financeira = true`; Público é texto livre (vai para as notas e o array fica vazio se não bater com as chaves); o ensaio mostra, em cada linha, o que mudou de forma.

Diferenças em relação ao texto acima:
- O teste de BD chama-se `supabase/tests/190_crm.test.sql` (o 150 ficou para a matriz de RLS do T-32).
- O código de origem de uma parceria cria-se no Quadro (mensagem "Uma parceria ativa precisa de um código de origem" com o botão "Criar código"); fica ligado à organização (`referral_codes.crm_org_id`) e não pode passar para outra.
- Passar a "Não avançar" faz-se pelo registo rápido ("Sem interesse" com o motivo); no Quadro a app explica isso.
- O agendamento do boletim (`crm-boletim-segunda`, 07:00 e 08:00 UTC de segunda) corre à parte, como o 033; o SQL está no fim da migração 058.
