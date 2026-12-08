// "Para ti" · palavras da semana (I-54). Só texto: acrescentar uma palavra é
// juntar um objeto aqui, com a segunda-feira em que sai (semana) e o estado.
// As famílias só veem as "revisto"; a equipa vê as "rascunho" com a etiqueta.
// Quando uma semana não tem palavra revista, repetem-se as já publicadas, pela
// ordem, a começar pela mais antiga (src/lib/paraTi.ts). Os ids não mudam
// depois de publicados. Guia: docs/conteudos/para-ti-guia.md
import type { Palavra } from "./types";

export const PALAVRAS: Palavra[] = [
  {
    id: "s1",
    estado: "revisto",
    semana: "2026-09-07",
    tipo: "truque",
    leitura: "uma-so-coisa",
    texto: [
      "Segunda-feira. A semana passada não tem de ter corrido bem para esta correr. Se houve um dia em que as coisas não saíram como planeado, significa que o espontâneo pode ganhar o seu espaço. E certamente que esse dia também ensinou alguma coisa, a ti e a eles.",
      "Para esta semana escolhe uma só coisa que, se acontecer, já faz desta uma boa semana. Escreve-a num papel e cola-a no frigorífico. Estamos contigo.",
    ],
  },
  {
    id: "s2",
    estado: "revisto",
    semana: "2026-09-14",
    tipo: "repara",
    leitura: "dizer-o-que-ves",
    texto: [
      "Um exercício de curiosidade para esta semana: repara quantas vezes por dia dizes \"despacha-te\". Sem julgamento, só para observar. Muitas vezes, ver chega para começar a mudar. E estamos todos no mesmo caminho de aprendizagem e evolução.",
    ],
  },
  {
    id: "s3",
    estado: "revisto",
    semana: "2026-09-21",
    tipo: "lembra",
    texto: [
      "Esta semana, ao jantar, faz uma pergunta simples: \"O que foi a coisa mais interessante que descobriste hoje?\" Não para avaliar. Só para ouvir.",
      "Há dias em que o caderno parece vazio. Mas uma criança que tem coisas para contar ao jantar está a aprender. Foi por isso que escolheste este caminho.",
    ],
  },
  {
    id: "s4",
    estado: "revisto",
    semana: "2026-09-28",
    tipo: "truque",
    leitura: "ritual-do-estudo",
    texto: [
      "Um truque pequeno para esta semana: marca o início e o fim do estudo com um gesto. Acender uma vela, tocar uma campainha, mudar de mesa, pôr uma música. Sempre o mesmo.",
      "Parece pouco, mas ajuda os dois a perceber quando estás a ensinar e quando voltas a ser só mãe ou pai. E torna mais fácil começar.",
    ],
  },
  {
    id: "s5",
    estado: "revisto",
    semana: "2026-10-05",
    tipo: "reconhecer",
    leitura: "a-carga-que-nao-se-ve",
    texto: [
      "Organizar a semana, preparar materiais, lembrar consultas, pensar no jantar, responder à avó, acompanhar o ritmo de cada um. Muito do que fazes não se vê, e é por isso que cansa tanto.",
      "Esta semana, escreve numa folha tudo o que tens na cabeça. Só isso. Pôr no papel já tira peso.",
    ],
  },
  {
    id: "s6",
    estado: "revisto",
    semana: "2026-10-12",
    tipo: "ideia",
    leitura: "ligacao-antes-da-correcao",
    texto: [
      "A educadora Jane Nelsen resume muito do que sabemos sobre crianças numa frase: ligação antes da correção. Uma criança que se sente ligada a nós está mais disponível para ouvir, para tentar outra vez e para aceitar ajuda.",
      "Esta semana, antes de corrigir, experimenta primeiro sentar-te ao lado.",
    ],
  },
  {
    id: "s7",
    estado: "revisto",
    semana: "2026-10-19",
    tipo: "truque",
    leitura: "o-teu-tempo",
    texto: [
      "Abre o plano desta semana e procura uma hora para ti. Não para arrumar, não para preparar a semana seguinte. Para ti: ler, caminhar, ficar em silêncio a beber um café quente.",
      "Escreve-a no plano, como escreves a matemática. O que está escrito tem mais hipóteses de acontecer.",
    ],
  },
  {
    id: "s8",
    estado: "revisto",
    semana: "2026-10-26",
    tipo: "lembra",
    texto: [
      "Pensa em setembro. O que é que o teu filho ou a tua filha ainda não fazia e hoje já faz? Pode ser ler uma palavra nova, pedir ajuda sem chorar, arrumar a mochila, fazer uma pergunta difícil.",
      "Escreve uma ou duas coisas. Não é um relatório, é uma lembrança: o caminho está a fazer-se, mesmo nas semanas em que não parece.",
    ],
  },
];
