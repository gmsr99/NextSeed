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
  // ─── Lote 2 (noite 4, 11 dez 2026): RASCUNHO, por rever pelo Elton ───────────
  // docs/conteudos/para-ti-lote2-para-rever.md. Só a equipa as vê até passarem a "revisto".
  {
    id: "s9",
    estado: "rascunho",
    semana: "2026-12-14",
    tipo: "truque",
    leitura: "o-plano-b-do-dia",
    texto: [
      "Dezembro tem dias que fogem: festas, visitas, compras, crianças agitadas. Esta semana, escreve o teu \"dia B\": as três coisas que fazem um dia mínimo. Ler juntos, uma conta, ir à rua.",
      "Quando o dia fugir, não tens de decidir nada. Basta dizer \"hoje é dia B\".",
    ],
  },
  {
    id: "s10",
    estado: "rascunho",
    semana: "2026-12-21",
    tipo: "repara",
    texto: [
      "Nas férias, repara no que as crianças escolhem fazer quando ninguém lhes pede nada. O livro a que voltam, a construção que não querem desmanchar, a pergunta que repetem.",
      "Não é para transformar em trabalho. É para conheceres melhor o que as move.",
    ],
  },
  {
    id: "s11",
    estado: "rascunho",
    semana: "2026-12-28",
    tipo: "lembra",
    leitura: "as-vossas-razoes",
    texto: [
      "Fim de ano é tempo de balanços, e os balanços tendem a lembrar o que faltou. Esta semana, lembra também o que aconteceu: uma descoberta, uma conversa, um dia bom.",
      "Escreve três coisas deste ano de que te orgulhas no vosso caminho. Ficam para os dias de dúvida.",
    ],
  },
  {
    id: "s12",
    estado: "rascunho",
    semana: "2027-01-04",
    tipo: "ideia",
    leitura: "ritmo-nao-horario",
    texto: [
      "Recomeçar depois das férias custa a todos. Em vez de voltar logo ao horário completo, experimenta voltar à ordem do dia: primeiro isto, depois aquilo, sem relógio.",
      "O ritmo volta mais depressa quando não tem de caber em horas.",
    ],
  },
  {
    id: "s13",
    estado: "rascunho",
    semana: "2027-01-11",
    tipo: "truque",
    leitura: "colar-a-um-habito",
    texto: [
      "Um truque para começar o estudo sem negociação: cola-o a uma coisa que já acontece todos os dias. \"Depois de levantar a mesa do pequeno-almoço, abrimos os cadernos.\"",
      "Ao fim de uma semana, a deixa já está no dia e ninguém tem de convencer ninguém.",
    ],
  },
  {
    id: "s14",
    estado: "rascunho",
    semana: "2027-01-18",
    tipo: "repara",
    leitura: "faz-bem-quem-consegue",
    texto: [
      "Esta semana, quando ouvires \"não quero\", repara no que vem antes. Fome, cansaço, uma tarefa que parece grande demais, uma coisa que não percebeu.",
      "Muitas vezes o \"não quero\" é um \"não consigo\" com outro nome.",
    ],
  },
  {
    id: "s15",
    estado: "rascunho",
    semana: "2027-01-25",
    tipo: "reconhecer",
    leitura: "uma-hora-de-porta-fechada",
    texto: [
      "Janeiro é longo e os dias ainda são curtos. Se estás mais sem paciência do que o costume, não é falta de jeito: é cansaço acumulado.",
      "Esta semana, marca uma hora só para ti. Escreve-a no plano, como escreves a matemática.",
    ],
  },
  {
    id: "s16",
    estado: "rascunho",
    semana: "2027-02-01",
    tipo: "ideia",
    leitura: "um-tema-varios-niveis",
    texto: [
      "Com irmãos de idades diferentes, experimenta esta semana um só tema para todos, com tarefas à medida de cada um. Sobre a chuva: um mede, outro desenha, o mais novo conta as gotas no vidro.",
      "Menos preparação para ti e mais conversa entre eles.",
    ],
  },
  {
    id: "s17",
    estado: "rascunho",
    semana: "2027-02-08",
    tipo: "truque",
    leitura: "duas-escolhas-um-limite",
    texto: [
      "Quando o estudo vira braço de ferro, oferece duas escolhas dentro do que não muda. \"A matemática faz-se hoje. Queres começar por ela ou pela leitura?\"",
      "O limite fica igual, e a criança ganha uma parte da decisão.",
    ],
  },
  {
    id: "s18",
    estado: "rascunho",
    semana: "2027-02-15",
    tipo: "lembra",
    leitura: "a-preocupacao-por-tras",
    texto: [
      "Quando alguém da família pergunta \"E a escola?\", lembra-te de que muitas perguntas difíceis são cuidado mal dito.",
      "Esta semana, experimenta responder primeiro à preocupação: \"Percebo que penses nisso. Queres ver o que ela fez este mês?\"",
    ],
  },
  {
    id: "s19",
    estado: "rascunho",
    semana: "2027-02-22",
    tipo: "repara",
    leitura: "cada-um-no-seu-caminho",
    texto: [
      "Repara esta semana nas comparações que te escapam, entre irmãos, com os primos ou com a escola. Mesmo as que parecem elogios.",
      "Depois, experimenta trocar uma por uma descrição: \"Há um mês não sabias isto.\"",
    ],
  },
  {
    id: "s20",
    estado: "rascunho",
    semana: "2027-03-01",
    tipo: "ideia",
    leitura: "comecar-pelo-mais-pequeno",
    texto: [
      "Uma página inteira assusta; uma conta, não. Esta semana, quando uma tarefa parecer uma montanha, combina só o primeiro passo.",
      "Começar é muitas vezes o que falta. O resto costuma vir atrás.",
    ],
  },
  {
    id: "s21",
    estado: "rascunho",
    semana: "2027-03-08",
    tipo: "truque",
    leitura: "dez-minutos-ao-domingo",
    texto: [
      "Se há outro adulto em casa, marquem dez minutos ao domingo à noite para verem a semana juntos: compromissos, saídas, quem trata do quê.",
      "Terminem com uma coisa boa que querem fazer a dois.",
    ],
  },
  {
    id: "s22",
    estado: "rascunho",
    semana: "2027-03-15",
    tipo: "lembra",
    leitura: "rever-o-ritmo",
    texto: [
      "O ritmo que resultou em outubro pode já não servir em março. As crianças cresceram e os dias estão maiores.",
      "Esta semana, pergunta-lhes qual é a parte do dia de que mais gostam e a que mais custa. Muda só uma coisa.",
    ],
  },
  {
    id: "s23",
    estado: "rascunho",
    semana: "2027-03-22",
    tipo: "reconhecer",
    leitura: "quem-faz-o-que",
    texto: [
      "Preparar materiais, falar com a escola, juntar o portefólio do período. Muito do trabalho de educar em casa não se vê, e o fim do período junta tudo.",
      "Esta semana, escreve as tarefas invisíveis numa folha. Pôr no papel já ajuda a dividir.",
    ],
  },
  {
    id: "s24",
    estado: "rascunho",
    semana: "2027-03-29",
    tipo: "ideia",
    leitura: "dez-minutos-com-cada-um",
    texto: [
      "Nas férias da Páscoa, experimenta dar dez minutos por dia só a cada criança. Sem estudo, sem telemóvel, a fazer o que ela escolher.",
      "Estar juntos o dia todo não é o mesmo que ter um tempo de cada um.",
    ],
  },
];
