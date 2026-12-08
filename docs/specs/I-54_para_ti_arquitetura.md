# I-54 · "Para ti": arquitetura para crescer

Pedido do Elton (missão da noite 2, 9 dez 2026). Continua o I-46 (CUI-01).

## Problema
O "Para ti" tinha 8 palavras e 2 percursos num só ficheiro (`src/content/paraTi.ts`). Acrescentar conteúdo obrigava a mexer em código e não havia forma de pôr um texto na app sem o mostrar logo às famílias.

## Proposta
1. Conteúdo em `src/content/para-ti/`: `types.ts`, `palavras.ts`, `percursos/<id>.ts`, `index.ts`. Os ids não mudam (o "Li esta" da migração 048 continua válido: teste com a lista dos ids publicados).
2. Cada palavra, percurso e leitura tem `estado`: `"rascunho"` (só a equipa, com a etiqueta "Rascunho") ou `"revisto"` (todas as famílias). Os percursos em rascunho e as leituras em rascunho não aparecem às famílias, nem no progresso, nem na Caixa de ferramentas.
3. Modelo fixo de leitura (título, a ideia em 2–3 frases, porque ajuda em 2–3 frases, ferramenta com até 3 passos, experimenta esta semana, se hoje não correu assim, a frase, inspiração com autor e obra, etiquetas). A página de apoio "Quando é demais" é do tipo `apoio`, com os seus campos. Teste que falha se faltar um campo ou se aparecer "épico", "incrível", "devem", "coaching" ou "streak".
4. Etiquetas fechadas: comunicação, conflitos, tempo, autonomia, emoções, limites, comunidade. As etiquetas antigas foram passadas para esta lista (não estavam visíveis em lado nenhum). Vista nova **Caixa de ferramentas** (`/para-ti/caixa-de-ferramentas`): escolher uma etiqueta e ver as leituras revistas dessa etiqueta, de todos os percursos.
5. Calendário das palavras: cada palavra tem a segunda-feira em que sai (`semana`). As 8 atuais ficaram nas semanas da rotação de antes (a partir de 7 set 2026), por isso nada muda para as famílias. Semana sem palavra revista: repetem-se as publicadas, pela ordem, a começar pela mais antiga, sem aviso. Teste para as 52 semanas de 2027.
6. Percursos novos em rascunho, só com título e descrição: "Rotina sem rigidez", "O olhar dos outros", "Quando a criança não quer", "Irmãos de idades diferentes", "Tempo para o casal e para ti". `docs/conteudos/para-ti-lote-2.md` não existe: ficam os esqueletos.
7. Guia de escrita: `docs/conteudos/para-ti-guia.md`.
8. Sem streaks, contadores de dias, emblemas, notificações ou emails. Sem dados de crianças. Sem IA. Sem migração.

## Alteração de texto revisto (registar)
Na leitura "Pedir ajuda é parte do plano", a ideia tinha 4 frases; as duas últimas passaram a uma, com dois pontos ("Pedir ajuda não é sinal de que não estás à altura: é como as coisas sempre funcionaram."). O sentido não muda. Se o Elton preferir o texto antigo, sobe-se o limite do modelo para essa leitura.

## Critérios de aceitação
- Família: vê só os 2 percursos revistos, as leituras revistas e a Caixa de ferramentas; não vê "Rascunho".
- Equipa: vê também os 5 percursos novos, com "Rascunho"; ao abrir um, "As leituras deste percurso estão a ser escritas."
- Os vistos "Li esta" de antes continuam marcados.

## Impacto técnico
Só frontend e conteúdo. `src/lib/paraTi.ts` (visibilidade, calendário, Caixa), `src/pages/ParaTi.tsx`. Testes: `paraTi.test.ts`, `paraTiConteudo.test.ts`. Sem BD, sem funções.

## RGPD
Nada novo: o único dado continua a ser o que cada adulto leu (048).

## Esforço
S.
