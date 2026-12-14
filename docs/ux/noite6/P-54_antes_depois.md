# P-54 · Manuais pelo tema da semana: antes e depois

Conta de demonstração (família fictícia, criança C1, 2.º ano), semana de 4 a 8 de janeiro de 2027. O manual de Matemática da conta é de teste ("Matemática 2 (teste)", índice com 30 temas e páginas: Tema 1 nas páginas 6 a 10, Tema 2 nas 11 a 15, …). O plano "depois" foi gerado em nexseed.pt a 14 dez e **não foi guardado**.

## Antes (plano guardado, gerado antes do P-54)
As 10 atividades de Matemática da semana não tinham ligação ao manual. Por exemplo:
- "Problemas com Frutos na Cozinha" (adição e subtração);
- "Tabuadas com Cartas de Jogar";
- "Medir o Comprimento de Folhas";
- "Padrões Numéricos com Saltos".

Nenhuma diz o tema do manual nem a página.

## Depois (P-54)
O pedido à IA leva uma secção nova, "Tema do manual em cada bloco", com o tema de cada bloco pela ordem do índice:

```
- B22: manual «Matemática 2 (teste)», tema «Tema 1 de Matemática» (páginas 6 a 10)
- B26: … o mesmo tema …
```

A resposta seguiu o tema e a página, um passo por dia:

| Dia | Atividade | Página |
|---|---|---|
| segunda | Matemática: Tema 1 de Matemática | página 6 |
| terça | Matemática: Tema 1 de Matemática | página 7 |
| quarta | Matemática: Tema 1 de Matemática | página 8 |
| quinta | Matemática: Tema 1 de Matemática | página 9 |
| sexta | Matemática: Tema 1 de Matemática | página 10 |

Nenhum bloco fugiu ao tema, por isso a app fez um só pedido à IA. A semana seguinte continua no índice a partir do Rumo do ano (a repartição do índice pelas semanas não mudou e está testada em `annualPlan`). Não gerei a semana seguinte.

## O que a verificação encontrou
- O manual de Estudo do Meio da conta tem índice sem páginas ("Lição seguinte · Lição 1 do Meio"). Essas linhas ficavam sem tema. Corrigido a 14 dez: contam como tema, pela ordem do índice. Só a "Lição seguinte" sem título continua sem tema, porque a app não sabe qual é a lição.
- Com os títulos de teste ("Tema 1 de Matemática"), as atividades saem genéricas ("resolver os exercícios da página 6"). Com os títulos reais de um manual (por exemplo, "Adição com transporte"), a IA tem um tema concreto para propor uma forma prática. É isto que o V-200 confirma na conta do Elton.
