# P-04 (resto) · Minutos por dia por criança e variação inverno/verão

Origem: F-01, equipa (INS-03), Elton (testes de 22 nov: "à sexta só podemos fazer uma hora"). Já existe (22 nov, migração 030): dias de estudo e dias curtos por família; ano letivo próprio (P-24). Falta o que está abaixo.

## Problema
O plano usa a mesma duração por idade (`targetMinutes`, cerca de 18 min no 2.º ano, 10–12 no pré-escolar) e o mesmo número de atividades para todas as crianças da família. Uma família com uma criança do 4.º ano que estuda 3 h por dia e outra do pré-escolar que faz 40 min não consegue dizer isso. E no verão (ou no inverno, com menos luz) muitas famílias reduzem o tempo.

## Proposta (versão mais pequena)
1. **Minutos por dia, por criança** (opcional): em Crianças › ficha, "Quanto tempo de estudo por dia?" com 4 escolhas: *cerca de 30 min*, *cerca de 1 h*, *cerca de 2 h*, *3 h ou mais*. Sem escolha, fica como hoje (o plano essencial).
2. **Inverno e verão** (opcional, por família): em "A nossa semana", "No verão, menos tempo?" com uma data de início e de fim (por omissão, 15 jun a 15 set) e a percentagem (menos um terço / menos metade).
3. **O plano respeita:** o número de blocos por dia de cada criança e a duração indicada à IA (`targetMinutes`) passam a vir de (1) × (2): por exemplo, 30 min → 2 blocos curtos; 1 h → 3 blocos (o essencial de hoje); 2 h → 4 blocos; 3 h → 5 blocos. Os dias curtos continuam a ser metade. Os blocos fixos (ritual, almoço) não contam.

## Base de dados (migração aditiva, 060)
- `children.daily_minutes smallint null check (daily_minutes in (30, 60, 120, 180))`.
- `family_week_routines.summer jsonb null` (`{ "from": "06-15", "to": "09-15", "factor": 0.66 }`, com CHECK de formato no cliente e na função de leitura).
- RLS: as políticas atuais de `children` e `family_week_routines` cobrem as colunas novas (família só a sua; equipa não). Entram no export pelas tabelas que já lá estão; o apagamento é em cascata como hoje. A matriz de RLS (150) não muda (colunas, não tabelas).

## Critérios de aceitação
- Sem nada escolhido, o plano é igual ao de hoje (teste de regressão do gerador).
- 30 min → no máximo 2 atividades por dia para essa criança; 3 h → 5; o irmão sem escolha fica igual.
- Entre as datas do verão, os blocos descem pela percentagem (arredondando para cima, nunca menos de 1).
- O pedido à IA leva os minutos certos por criança ("cabe em cerca de N minutos").
- Testes: unitários no gerador (`planGenerator`, `essentialPlan`), datas na fronteira do verão (14/15 jun, 15/16 set), db:test da 060.

## Impacto
`src/lib/essentialPlan.ts` (blocos e minutos por criança), `src/lib/familyRoutine.ts` (verão), `src/lib/geminiPlanner.ts` (minutos no pedido), ficha da criança e "A nossa semana". Doc 04: a duração do estudo é informação sobre a criança, mínima, só para o plano; entrada nova no SYNC quando for implementado.

## Riscos
Regressão no gerador (mitigada pelo teste "sem escolha = igual"); famílias que escolhem 3 h e recebem planos longos demais (a regra da simplicidade, P-36, continua a valer por atividade).

## Esforço
M (cerca de 1 dia). Fica pronta para a próxima sessão; não foi implementada na noite 6 por falta de tempo seguro para testar o gerador nas duas etapas.
