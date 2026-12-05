// CUI-01 · "Para ti": cuidar de quem cuida.
// Conteúdo fixo, igual para todas as famílias, escrito pela equipa (spec
// docs/specs/CUI-01.md; textos de CUI_02 v0.2 no projeto claude.ai).
// Sem IA e sem dados de crianças: só se guarda o que cada adulto já leu.
//
// Regras de texto (doc 06 e CUI_01 §5):
// - forma neutra em género sempre que possível;
// - nunca culpa nem tom de claque; cada leitura acaba com "Se hoje não correu assim";
// - cada leitura cita a inspiração (autor e obra), sem copiar passagens.
//
// Para acrescentar um percurso: juntar um objeto a PERCURSOS (ids estáveis:
// o visto "lida" fica guardado pelo id da leitura, não o mudem depois de publicado).

export type PalavraTipo = "truque" | "repara" | "lembra" | "ideia" | "reconhecer";

export interface Palavra {
  id: string;
  tipo: PalavraTipo;
  /** Parágrafos */
  texto: string[];
  /** Leitura para "ir mais fundo" (id da leitura) */
  leitura?: string;
}

export interface Apoio {
  nome: string;
  detalhe: string;
  /** Número para a ligação tel: (sem espaços) */
  tel?: string;
}

export interface Leitura {
  id: string;
  titulo: string;
  etiquetas: string[];
  ideia: string;
  porque: string;
  ferramenta?: string[];
  /** Só na leitura de apoio (Quando é demais) */
  sinais?: string[];
  apoio?: Apoio[];
  experimenta?: string;
  seNao: { titulo?: string; texto: string };
  frase: string;
  inspiracao?: string;
  /** Nota final, em letra pequena (só na leitura de apoio) */
  nota?: string;
  /** false: não conta para o "N de M lidas" (página de apoio, não tarefa) */
  conta?: boolean;
}

export interface Percurso {
  id: string;
  titulo: string;
  /** A tensão, numa frase */
  tensao: string;
  leituras: Leitura[];
}

// ─── Palavras da semana ───────────────────────────────────────────────────────
// Rodam pela ordem da lista, uma por semana. Regra: o mesmo tipo nunca em duas
// semanas seguidas (também na volta do fim para o início) e "reconhecer" no
// máximo uma vez em cada três (testado em lib/__tests__/paraTi.test.ts).
export const PALAVRAS: Palavra[] = [
  {
    id: "s1",
    tipo: "truque",
    leitura: "uma-so-coisa",
    texto: [
      "Segunda-feira. A semana passada não tem de ter corrido bem para esta correr. Se houve um dia em que as coisas não saíram como planeado, significa que o espontâneo pode ganhar o seu espaço. E certamente que esse dia também ensinou alguma coisa, a ti e a eles.",
      "Para esta semana escolhe uma só coisa que, se acontecer, já faz desta uma boa semana. Escreve-a num papel e cola-a no frigorífico. Estamos contigo.",
    ],
  },
  {
    id: "s2",
    tipo: "repara",
    leitura: "dizer-o-que-ves",
    texto: [
      "Um exercício de curiosidade para esta semana: repara quantas vezes por dia dizes \"despacha-te\". Sem julgamento, só para observar. Muitas vezes, ver chega para começar a mudar. E estamos todos no mesmo caminho de aprendizagem e evolução.",
    ],
  },
  {
    id: "s3",
    tipo: "lembra",
    texto: [
      "Esta semana, ao jantar, faz uma pergunta simples: \"O que foi a coisa mais interessante que descobriste hoje?\" Não para avaliar. Só para ouvir.",
      "Há dias em que o caderno parece vazio. Mas uma criança que tem coisas para contar ao jantar está a aprender. Foi por isso que escolheste este caminho.",
    ],
  },
  {
    id: "s4",
    tipo: "truque",
    leitura: "ritual-do-estudo",
    texto: [
      "Um truque pequeno para esta semana: marca o início e o fim do estudo com um gesto. Acender uma vela, tocar uma campainha, mudar de mesa, pôr uma música. Sempre o mesmo.",
      "Parece pouco, mas ajuda os dois a perceber quando estás a ensinar e quando voltas a ser só mãe ou pai. E torna mais fácil começar.",
    ],
  },
  {
    id: "s5",
    tipo: "reconhecer",
    leitura: "a-carga-que-nao-se-ve",
    texto: [
      "Organizar a semana, preparar materiais, lembrar consultas, pensar no jantar, responder à avó, acompanhar o ritmo de cada um. Muito do que fazes não se vê, e é por isso que cansa tanto.",
      "Esta semana, escreve numa folha tudo o que tens na cabeça. Só isso. Pôr no papel já tira peso.",
    ],
  },
  {
    id: "s6",
    tipo: "ideia",
    leitura: "ligacao-antes-da-correcao",
    texto: [
      "A educadora Jane Nelsen resume muito do que sabemos sobre crianças numa frase: ligação antes da correção. Uma criança que se sente ligada a nós está mais disponível para ouvir, para tentar outra vez e para aceitar ajuda.",
      "Esta semana, antes de corrigir, experimenta primeiro sentar-te ao lado.",
    ],
  },
  {
    id: "s7",
    tipo: "truque",
    leitura: "o-teu-tempo",
    texto: [
      "Abre o plano desta semana e procura uma hora para ti. Não para arrumar, não para preparar a semana seguinte. Para ti: ler, caminhar, ficar em silêncio a beber um café quente.",
      "Escreve-a no plano, como escreves a matemática. O que está escrito tem mais hipóteses de acontecer.",
    ],
  },
  {
    id: "s8",
    tipo: "lembra",
    texto: [
      "Pensa em setembro. O que é que o teu filho ou a tua filha ainda não fazia e hoje já faz? Pode ser ler uma palavra nova, pedir ajuda sem chorar, arrumar a mochila, fazer uma pergunta difícil.",
      "Escreve uma ou duas coisas. Não é um relatório, é uma lembrança: o caminho está a fazer-se, mesmo nas semanas em que não parece.",
    ],
  },
];

// ─── Percursos ───────────────────────────────────────────────────────────────
export const PERCURSOS: Percurso[] = [
  {
    id: "cuidar-de-ti",
    titulo: "Cuidar de ti",
    tensao: "Quem cuida de todos não se pode esquecer de si.",
    leituras: [
      {
        id: "uma-so-coisa",
        titulo: "Uma só coisa",
        etiquetas: ["tempo", "prioridades"],
        ideia: "Quando tudo parece importante, nada avança. Em vez de uma lista de vinte coisas para a semana, escolhe uma: a que, se acontecer, torna as outras mais fáceis ou menos necessárias.",
        porque: "A cabeça cheia de pendentes cansa mesmo quando não estamos a fazer nada. Uma prioridade clara dá-te um critério: quando aparece uma coisa nova, perguntas \"isto ajuda a minha coisa desta semana?\". Se não ajuda, pode esperar.",
        ferramenta: [
          "À segunda de manhã, pergunta-te: \"Qual é a única coisa que, se acontecer, já faz desta uma boa semana?\"",
          "Escreve-a num papel e põe-no à vista.",
          "Dá-lhe o primeiro bocado de energia do dia, antes das outras.",
        ],
        experimenta: "Escolhe uma só coisa para a família e uma só coisa para ti.",
        seNao: { texto: "A semana não é um teste. Se a tua coisa não aconteceu, olha para o que a impediu: às vezes a resposta é a próxima \"uma só coisa\"." },
        frase: "Menos coisas, mais inteiras.",
        inspiracao: "Gary Keller e Jay Papasan, The ONE Thing.",
      },
      {
        id: "o-teu-tempo",
        titulo: "O teu tempo também vai para o calendário",
        etiquetas: ["tempo", "autocuidado"],
        ideia: "Planeias a semana das crianças ao pormenor. O teu tempo costuma ficar com o que sobra, e quase nunca sobra. Pôr um bloco teu no plano, por escrito, é tratá-lo como uma coisa que conta.",
        porque: "O que não está escrito é o primeiro a desaparecer quando o dia aperta. E o teu descanso não é um luxo: é parte do que te permite estar presente o resto da semana. Com pouca energia, sobra menos paciência, menos curiosidade e menos humor, e as crianças sentem isso.",
        ferramenta: [
          "Escolhe um bloco pequeno e realista: 30 a 60 minutos, uma ou duas vezes por semana.",
          "Escreve-o no plano com um nome (\"O meu tempo\"), à mesma hora, se possível.",
          "Combina com quem pode ficar com as crianças nesse bloco, ou prepara uma atividade que façam sem ti.",
        ],
        experimenta: "Marca um bloco teu e protege-o como protegerias uma consulta.",
        seNao: { texto: "Se o bloco foi engolido pelo dia, não o apagues: muda-o de sítio. Às vezes o primeiro bloco serve só para descobrir a hora em que ele cabe." },
        frase: "O teu tempo também faz parte da semana.",
        inspiracao: "Oliver Burkeman, Four Thousand Weeks.",
      },
      {
        id: "a-carga-que-nao-se-ve",
        titulo: "A carga que não se vê",
        etiquetas: ["carga mental", "casal", "tempo"],
        ideia: "Fazer uma tarefa é uma coisa. Lembrar-se dela, planeá-la e garantir que acontece é outra. Essa segunda parte, a carga mental, costuma ficar com uma só pessoa, e no ensino doméstico cresce muito.",
        porque: "Quando a carga é invisível, ninguém a vê para a dividir, e quem a leva sente-se só mesmo numa casa cheia. Pô-la à vista é o primeiro passo para a partilhar sem discussão.",
        ferramenta: [
          "Escreve tudo o que tens na cabeça sobre a casa e o estudo, sem ordem.",
          "Ao lado de cada coisa, marca quem trata dela hoje: de lembrar até fazer.",
          "Escolham juntos uma ou duas coisas que mudam de mãos inteiras, do lembrar ao fazer.",
        ],
        experimenta: "Faz a lista e escolhe uma coisa para passar, inteira.",
        seNao: { texto: "Se a conversa ficou tensa, não quer dizer que falhou: estas conversas raramente correm bem à primeira. Volta à lista outro dia, com uma coisa só." },
        frase: "Partilhar a carga é partilhar também o lembrar.",
        inspiracao: "Eve Rodsky, Fair Play.",
      },
      {
        id: "dizer-nao-sem-culpa",
        titulo: "Dizer não sem culpa",
        etiquetas: ["limites", "autocuidado"],
        ideia: "Cada \"sim\" que dás a uma coisa é um \"não\" a outra, muitas vezes a ti. Dizer não a um convite, a uma atividade extra ou a um favor não é egoísmo: é escolher onde pões a tua energia.",
        porque: "Quem educa em casa recebe muitos pedidos, porque \"está em casa\". Sem limites, a semana enche-se de coisas dos outros e o plano da família fica para o fim. As crianças também aprendem com isto: veem alguém que cuida do seu tempo.",
        ferramenta: [
          "Antes de responder, dá-te tempo: \"Deixa-me ver e digo-te amanhã.\"",
          "Pergunta-te: \"Se eu disser sim, a que estou a dizer não?\"",
          "Se a resposta é não, diz-o curto e com calor: \"Desta vez não consigo. Fico contente por te lembrares de nós.\"",
        ],
        experimenta: "Usa o \"deixa-me ver e digo-te amanhã\" pelo menos uma vez.",
        seNao: { texto: "Se disseste sim e te arrependeste, ainda podes ajustar: \"Pensei melhor e não vou conseguir. Desculpa avisar só agora.\" É raro ser tarde demais." },
        frase: "Um não bem dito também é cuidado.",
        inspiracao: "Nedra Glover Tawwab, Set Boundaries, Find Peace.",
      },
      {
        id: "pedir-ajuda",
        titulo: "Pedir ajuda é parte do plano",
        etiquetas: ["rede", "comunidade", "autocuidado"],
        ideia: "Muitas famílias em ensino doméstico sentem que têm de provar que conseguem sozinhas. Mas nenhuma família educa sozinha: avós, amigos, outras famílias, vizinhos, a biblioteca. Pedir ajuda não é sinal de que não estás à altura. É como as coisas sempre funcionaram.",
        porque: "Uma rede reparte o peso, traz outras pessoas e outros saberes à vida das crianças, e dá-te alguém a quem ligar num dia difícil. E quem ajuda costuma gostar de ser chamado.",
        ferramenta: [
          "Escreve três nomes de pessoas a quem podias pedir uma coisa pequena.",
          "Pensa num pedido concreto e com hora: \"Podes ficar com eles quinta das 10 às 12?\"",
          "Oferece troca quando faz sentido: hoje ficas tu, na próxima fico eu.",
        ],
        experimenta: "Faz um pedido pequeno a uma dessas três pessoas.",
        seNao: { texto: "Se a resposta foi não, não é sobre ti: as pessoas têm as suas semanas. Tenta outro nome, ou o mesmo noutro dia." },
        frase: "Educar em casa não tem de ser educar a sós.",
        inspiracao: "Brené Brown, A Coragem de Ser Imperfeito.",
      },
      {
        id: "quando-e-demais",
        titulo: "Quando é demais",
        etiquetas: ["saúde", "apoio"],
        conta: false,
        ideia: "Cansaço faz parte de qualquer vida com crianças. Mas há um cansaço que não passa com um fim de semana, e uma tristeza ou irritação que começa a ocupar os dias todos. Reconhecer isso é cuidar de ti e da tua família.",
        porque: "Pedir apoio cedo costuma tornar o caminho mais curto. Não é preciso estar em crise para falar com alguém.",
        sinais: [
          "Acordas sem energia, mesmo depois de dormir, durante semanas.",
          "Deixaste de ter prazer em coisas de que gostavas.",
          "Andas com o pavio muito curto, quase todos os dias.",
          "Sentes que já não dás conta de tudo, e que isso não passa.",
        ],
        // Decisão do Elton (5 dez): sem linhas de aconselhamento psicológico nem
        // de crise. A NexSeed não é uma autoridade de saúde: aponta para quem é
        // (o médico de família e a linha geral do SNS), sem avaliar nem aconselhar.
        apoio: [
          { nome: "Alguém de confiança", detalhe: "Uma pessoa da família, uma amiga, um amigo. Dizer em voz alta já ajuda." },
          { nome: "O teu médico de família", detalhe: "No centro de saúde. É quem te pode acompanhar." },
          { nome: "SNS 24 · 808 24 24 24", detalhe: "A linha do Serviço Nacional de Saúde, a qualquer hora. Orienta-te para o apoio certo.", tel: "808242424" },
          { nome: "112", detalhe: "Numa emergência.", tel: "112" },
        ],
        nota: "Estas leituras são ideias e ferramentas do dia a dia. Não substituem o acompanhamento de um profissional de saúde.",
        seNao: { titulo: "Se hoje é um desses dias.", texto: "Não tens de decidir nada já. Uma chamada, uma mensagem a alguém de confiança, chega como primeiro passo." },
        frase: "Cuidar de ti também é cuidar deles.",
      },
    ],
  },
  {
    id: "os-dois-papeis",
    titulo: "Os dois papéis",
    tensao: "Ser pai ou mãe e também quem ensina, à mesma mesa. Como proteger a relação quando há resistência no estudo.",
    leituras: [
      {
        id: "dizer-o-que-ves",
        titulo: "Dizer o que vês, não o que pensas",
        etiquetas: ["comunicação", "resistência ao estudo"],
        ideia: "Na Comunicação Não Violenta, o primeiro passo é separar o que observamos da avaliação que fazemos. \"Estás sempre com a cabeça noutro lado\" é uma avaliação. \"Levantaste-te três vezes nos últimos dez minutos\" é uma observação.",
        porque: "Diante de um rótulo, a criança defende-se (\"não estou nada!\"). Diante de um facto, há um chão concreto para agir. A conversa passa de quem tem razão para o que está a acontecer.",
        ferramenta: [
          "Antes de falar, pergunta-te: uma câmara de filmar veria isto?",
          "Troca \"sempre\" e \"nunca\" pelo que aconteceu agora.",
          "Diz o facto e espera. Muitas vezes a criança completa sozinha.",
        ],
        experimenta: "Uma vez por dia, transforma uma frase de avaliação numa frase de observação.",
        seNao: { texto: "Acontece a toda a gente. Reparar também conta: \"Há pouco disse que estavas sempre com a cabeça noutro lado. Não foi justo. O que vi foi que te levantaste várias vezes. Está alguma coisa a incomodar-te?\"" },
        frase: "Os factos abrem conversas; os rótulos fecham-nas.",
        inspiracao: "Marshall B. Rosenberg, Comunicação Não Violenta.",
      },
      {
        id: "o-que-sentes",
        titulo: "O que sentes, o que precisas",
        etiquetas: ["comunicação", "emoções"],
        ideia: "Depois de observar, a Comunicação Não Violenta propõe dois passos: dizer o que sentimos e de que precisamos. \"Estou a ficar sem paciência, porque preciso que acabemos isto antes do almoço.\" Funciona para o adulto e, com o tempo, a criança aprende a fazer o mesmo.",
        porque: "Quando falamos de nós (\"estou sem energia\") em vez de falarmos da criança (\"tu nunca colaboras\"), a criança não tem de se defender. E quando ela consegue dizer \"isto está a frustrar-me porque não percebo\", a resistência ao estudo deixa de ser um braço de ferro e passa a ser um problema para resolver juntos.",
        ferramenta: [
          "Fala na primeira pessoa: \"Eu sinto…\" em vez de \"Tu fazes…\".",
          "Liga o sentimento a uma necessidade: \"…porque preciso de…\".",
          "Quando a criança resiste, pergunta: \"Estás a sentir o quê? O que te ajudava agora?\"",
        ],
        experimenta: "Numa resistência ao estudo, troca o \"vá, faz\" por \"estou a ver que isto está a custar. O que te ajudava?\".",
        seNao: { texto: "Se saiu um \"tu nunca\", podes voltar atrás um minuto depois: \"Deixa-me dizer de outra maneira. Estou sem energia e queria acabar antes do almoço.\"" },
        frase: "Por trás de cada \"não quero\" há uma necessidade à espera de ser ouvida.",
        inspiracao: "Marshall B. Rosenberg, Comunicação Não Violenta.",
      },
      {
        id: "pedir-em-vez-de-mandar",
        titulo: "Pedir em vez de mandar",
        etiquetas: ["comunicação", "autonomia"],
        ideia: "O último passo da Comunicação Não Violenta é o pedido: concreto, possível e dito de forma a que a outra pessoa possa responder. \"Arruma isso!\" é uma ordem. \"Podes guardar os lápis na caixa antes de irmos lanchar?\" é um pedido.",
        porque: "Uma ordem convida à resistência ou à obediência sem vontade. Um pedido claro diz exatamente o que se espera e quando, e deixa espaço para a criança propor outra coisa. Isso não tira autoridade ao adulto: torna-a mais tranquila.",
        ferramenta: [
          "Diz o que queres, não o que não queres (\"podes falar mais baixo?\" em vez de \"pára de gritar\").",
          "Torna-o concreto e com momento (\"antes do lanche\", \"até ao fim desta página\").",
          "Se a resposta for não, pergunta: \"Então como fazemos?\"",
        ],
        experimenta: "Transforma uma ordem que repetes todos os dias num pedido concreto.",
        seNao: { texto: "Há dias em que só sai a ordem, sobretudo com pressa. Tudo bem. Quando a pressa passar, experimenta o mesmo pedido da outra forma." },
        frase: "Um pedido claro dá à criança a hipótese de dizer sim por vontade própria.",
        inspiracao: "Marshall B. Rosenberg, Comunicação Não Violenta.",
      },
      {
        id: "ligacao-antes-da-correcao",
        titulo: "Ligação antes da correção",
        etiquetas: ["relação", "resistência ao estudo", "conflitos"],
        ideia: "Quando um exercício corre mal, a tentação é corrigir logo. Mas uma criança com frustração ou vergonha não está em condições de aprender. Primeiro a ligação, depois a correção.",
        porque: "Em casa, quem corrige é também quem a criança mais quer agradar. Uma correção a quente pode soar a \"desiludi a minha mãe\" ou \"o meu pai está zangado comigo\". Um momento de ligação baixa a tensão e devolve a vontade de tentar.",
        ferramenta: [
          "Pára e aproxima-te: senta-te ao lado, ao nível dos olhos.",
          "Nomeia o que vês: \"Isto está a ser difícil, não está?\"",
          "Só depois corrige, e uma coisa de cada vez: \"Vamos olhar para esta primeiro.\"",
        ],
        experimenta: "No próximo erro, conta até três e senta-te ao lado antes de dizer o que está errado.",
        seNao: { texto: "Se a correção saiu dura, a ligação pode vir depois: um abraço, \"há pouco a minha frustração era com o exercício, não contigo\"." },
        frase: "A relação é o que faz a matemática valer a pena.",
        inspiracao: "Jane Nelsen, Disciplina Positiva.",
      },
      {
        id: "ritual-do-estudo",
        titulo: "Um ritual para entrar e sair do estudo",
        etiquetas: ["rotina", "relação"],
        ideia: "Em casa não há toque de campainha nem porta da sala de aula. Por isso, o papel de quem ensina e o de quem é pai ou mãe misturam-se o dia todo. Um ritual simples marca quando o estudo começa e, sobretudo, quando acaba.",
        porque: "Um começo previsível poupa negociações (\"agora?\"). Um fim claro protege o resto do dia: o que correu mal no estudo fica lá, e a relação continua inteira. As crianças sentem-se mais seguras quando sabem o que vem a seguir.",
        ferramenta: [
          "Escolhe um gesto para começar: acender uma vela, uma música, abrir o caderno juntos.",
          "Escolhe um gesto para acabar: fechar o caderno, dizer uma coisa que correu bem, sair da mesa.",
          "Mantém os dois sempre iguais durante umas semanas.",
        ],
        experimenta: "Escolhe só o gesto de fim e faz sempre o mesmo.",
        seNao: { texto: "Se o estudo acabou numa discussão, o ritual de fim ainda pode acontecer: \"Hoje foi difícil. Fechamos o caderno e logo é outro bocado.\"" },
        frase: "O estudo tem fim; a relação continua.",
        inspiracao: "Kim John Payne, Simplicity Parenting.",
      },
      {
        id: "elogiar-o-esforco",
        titulo: "Elogiar o esforço que se vê",
        etiquetas: ["comunicação", "motivação"],
        ideia: "\"Muito bem!\" e \"Que inteligência!\" saem com carinho, mas dizem pouco. Descrever o que vemos diz muito mais: \"Tentaste três maneiras até dar certo.\" \"Leste a página toda sem parar.\"",
        porque: "Um elogio descritivo mostra à criança exatamente o que fez bem, para poder repetir. E, ao valorizar o esforço e a estratégia em vez do talento, ajuda-a a não ter medo de errar: o que conta é tentar, não acertar à primeira.",
        ferramenta: [
          "Descreve o que viste: \"Reparei que…\"",
          "Nomeia o esforço ou a estratégia: \"…voltaste atrás para confirmar.\"",
          "Deixa a criança tirar a conclusão: às vezes chega um \"e agora, como te sentes?\".",
        ],
        experimenta: "Troca um \"muito bem\" por dia por uma frase que comece com \"Reparei que…\".",
        seNao: { texto: "Os \"muito bem\" vão continuar a sair, e não fazem mal. É só juntar-lhes, de vez em quando, o que viste." },
        frase: "Quem se sente visto tem vontade de tentar outra vez.",
        inspiracao: "Adele Faber e Elaine Mazlish, Como Falar para as Crianças Ouvirem e Como Ouvir para as Crianças Falarem; Carol Dweck, Mindset.",
      },
    ],
  },
];
