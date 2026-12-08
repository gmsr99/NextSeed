# "Para ti" · guia de escrita

Para quem escrever o próximo lote de palavras da semana e leituras. O "Para ti" é o cuidado com quem cuida: o adulto que educa em casa. Não é sobre as crianças nem sobre o plano.

## Onde se escreve
- **Palavra da semana:** um objeto em `src/content/para-ti/palavras.ts`.
- **Leitura nova:** um objeto dentro de `leituras` no percurso, em `src/content/para-ti/percursos/<id>.ts`.
- **Percurso novo:** um ficheiro em `src/content/para-ti/percursos/` e uma linha em `PERCURSOS` (`src/content/para-ti/index.ts`).
- Tudo entra com `estado: "rascunho"`. Só a equipa vê, com a etiqueta "Rascunho". Depois da revisão do Elton, passa a `"revisto"` e todas as famílias veem.
- **Os ids nunca mudam depois de publicados** (o "Li esta" de cada adulto está guardado pelo id). Ids em minúsculas, com hífenes, sem acentos: `quando-o-dia-nao-arranca`.
- Se o lote vier num documento, guardá-lo em `docs/conteudos/para-ti-lote-N.md` (sem nomes reais) para o agente importar.

## Palavra da semana
- `semana`: a segunda-feira em que sai (`"2027-01-04"`). Uma por semana. Se uma semana ficar sem palavra revista, a app repete as já publicadas, pela ordem, a começar pela mais antiga.
- `tipo`: truque · repara · lembra · ideia · reconhecer. O mesmo tipo não em duas semanas seguidas; "reconhecer" no máximo uma vez em cada três.
- Um ou dois parágrafos curtos. Pode apontar para uma leitura (`leitura: "<id>"`, "Ir mais fundo").

## Leitura (modelo fixo; o teste falha se faltar algum campo)
| Campo | O que é | Tamanho |
|---|---|---|
| `titulo` | O nome da ferramenta, em linguagem de casa | até 6 palavras |
| `ideia` | A ideia | 2 a 3 frases |
| `porque` | Porque ajuda | 2 a 3 frases |
| `ferramenta` | Os passos | no máximo 3 |
| `experimenta` | Experimenta esta semana | uma ação concreta |
| `seNao` | Se hoje não correu assim | 1 a 3 frases, sem culpa |
| `frase` | A frase para levar | uma frase |
| `inspiracao` | Autor e obra | "Autor, Obra." (sem copiar passagens) |
| `etiquetas` | Para a Caixa de ferramentas | 1 a 3 de: comunicação, conflitos, tempo, autonomia, emoções, limites, comunidade |

Cada percurso tem 5 a 6 leituras, de cerca de 3 minutos cada, e uma tensão numa frase (`tensao`), que é a descrição.

## Tom (doc 06)
- Fala-se a um adulto cansado, com respeito: "tu", frases curtas, exemplos de casa reais (sem nomes).
- Forma neutra em género sempre que possível ("quem educa", "a criança").
- Convida, não manda: "experimenta", "repara", "podes". Nunca culpa, nunca medo, nunca comparação com outras famílias.
- Cada leitura termina com uma saída para os dias maus ("Se hoje não correu assim"): o dia mau também conta.
- Ideias de livros com autor e obra; nunca citações longas.

## O que nunca dizer
- As palavras proibidas (o teste falha): **épico, incrível, devem, coaching, streak**.
- Nada de pontos, sequências de dias, emblemas, desafios com prémio, "não percas", contagens decrescentes.
- Nada de diagnósticos nem conselhos de saúde. Para o que é pesado, a leitura de apoio "Quando é demais" (médico de família, SNS 24, 112).
- Nada sobre uma criança concreta, nem exemplos com nomes reais, escolas ou terras.
- Sem promessas ("vais conseguir sempre"), sem tom de claque ("És fantástica!").
