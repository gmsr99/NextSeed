import {
  Rocket, CalendarCheck, ListChecks, BookHeart, FlaskConical,
  BarChart3, Map, Globe, Users, HelpCircle, BookOpen, Layers, MessagesSquare, School,
} from "lucide-react";
import type { ComponentType } from "react";
import { FinancinhasIcon } from "@/components/spaces/FinancinhasMark";
import type { Space } from "@/lib/spaces";

// ─── Modelo de conteúdo do Manual ───────────────────────────────────────────────
// Conteúdo estático, versionado com o código. Para editar o manual, mexe aqui.
// Formatação inline suportada no texto: **negrito** e [texto](/rota ou https://url).

export type ManualBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; text: string };

export interface ManualSection {
  slug: string;
  title: string;
  icon: ComponentType<{ className?: string }>;
  /** Frase curta mostrada no índice e no topo da secção. */
  summary: string;
  /** Termos extra para a pesquisa (além do título e do corpo). */
  keywords: string[];
  blocks: ManualBlock[];
  /** Conteúdo por validar pelos fundadores antes do lançamento. */
  draft?: boolean;
  /** I-45: espaço a que pertence (sem valor = NexSeed). "comum" aparece a todos. */
  space?: Space | "comum";
  /** I-55: só aparece com a navegação nova (flag nav_v2) */
  navV2Only?: boolean;
}

export const MANUAL_SECTIONS: ManualSection[] = [
  {
    slug: "navegacao",
    title: "Onde está cada coisa",
    icon: Layers,
    summary: "A app tem cinco sítios: Hoje, Semana, Ano, Registo e Comunidade.",
    keywords: ["menu", "navegação", "onde", "barra", "perfil", "separadores"],
    navV2Only: true,
    blocks: [
      { type: "p", text: "Tudo o que usam no dia a dia está em cinco sítios. No telemóvel, ficam na barra de baixo; no computador, na barra da esquerda." },
      { type: "ul", items: [
        "**Hoje**: o que cada criança tem hoje. Marquem o que já fizeram e abram \"Ver o dia\" para o detalhe.",
        "**Semana**: o plano da semana (gerar, ajustar, imprimir, enviar). Lá dentro estão as **Ideias para a semana**: Projetos, Ideias rápidas e Missões do Mundo.",
        "**Ano**: o Rumo do ano, com o que falta dar e o que já deram.",
        "**Registo**: o Diário, o Portefólio, os Relatórios e os Documentos para a escola, em separadores.",
        "**Comunidade**: a Agenda do que acontece perto de vós e, quando abrir, o Fórum.",
      ] },
      { type: "p", text: "No círculo com as vossas iniciais (no canto) ficam as Crianças, as Metodologias, as Extracurriculares, as Definições e a Ajuda. O **Para ti** está no fim da barra (no telemóvel, nesse mesmo menu)." },
      { type: "callout", text: "Os endereços antigos continuam a funcionar: um favorito ou um link de um email abre a página certa." },
    ],
  },
  {
    slug: "comecar",
    title: "Como começar",
    icon: Rocket,
    summary: "O que é a NexSeed e como está organizada em quatro passos simples.",
    keywords: ["onboarding", "primeiros passos", "introdução", "começar", "tutorial", "visita guiada", "tour", "ajuda"],
    blocks: [
      { type: "p", text: "A **NexSeed** é a vossa companheira de ensino doméstico. Foi pensada para famílias que educam os filhos em casa e que querem estrutura e tranquilidade — sem precisarem de formação pedagógica. A ideia é simples: a app trata do planeamento pesado para que vocês fiquem com a parte boa, que é aprender com os vossos filhos." },
      { type: "h", text: "A NexSeed em quatro passos" },
      { type: "p", text: "Toda a aplicação se organiza à volta de quatro verbos. Se perceberem estes quatro, percebem a app inteira:" },
      { type: "ol", items: [
        "**Planear** — todas as semanas, a NexSeed gera um plano de atividades para cada criança, cruzando o currículo nacional, a vossa metodologia e os interesses do momento da criança.",
        "**Fazer** — recebem o plano em PDF (horário + guia de atividades com materiais). Imprimem, ou seguem no ecrã, e fazem as atividades com as crianças.",
        "**Registar** — à medida que vão fazendo, registam no Diário o que correu bem, com fotos e notas. Demora segundos.",
        "**Provar** — esses registos viram automaticamente o Portfólio e os Relatórios trimestrais que apresentam à escola, com o currículo a ser cumprido visível a qualquer momento.",
      ]},
      { type: "callout", text: "Não precisam de usar tudo ao mesmo tempo. Comecem pelo Planeador Semanal. O resto vem naturalmente." },
      { type: "h", text: "Primeira semana" },
      { type: "ol", items: [
        "Confirmem o perfil de cada criança em [Crianças](/children): idade, ano de escolaridade e interesses atuais.",
        "(Opcional) Escolham uma [metodologia](/metodologias) — ou deixem em 'sem preferência'.",
        "Vão ao [Planeador Semanal](/weekly-planner), indiquem os interesses da semana e gerem o primeiro plano.",
        "Recebem o plano por email em PDF. A partir daí, é rock and roll.",
      ]},
      { type: "h", text: "Visitas guiadas e ajuda sempre à mão" },
      { type: "p", text: "Nas primeiras visitas às páginas principais, a NexSeed mostra **visitas guiadas** passo a passo sobre o próprio ecrã. Podem sair a qualquer momento — e repeti-las quando quiserem." },
      { type: "callout", text: "O **botão de ajuda** (a boia 🛟, no canto inferior direito) está sempre disponível: repete as visitas guiadas, abre este manual na secção certa, mostra as perguntas frequentes e permite falar diretamente connosco." },
    ],
  },
  {
    slug: "planeador",
    title: "Planeador Semanal",
    icon: CalendarCheck,
    summary: "O coração da NexSeed: como a IA cria o plano e o que faz com os vossos dados.",
    keywords: ["planeador", "plano semanal", "ia", "gemini", "gerar plano", "pdf", "horário", "inteligência artificial"],
    blocks: [
      { type: "p", text: "O Planeador Semanal é o coração da NexSeed. Uma vez por semana — tipicamente à sexta-feira, para a semana seguinte — preenchem um formulário curto e a app gera um plano completo de 5 dias para cada criança." },
      { type: "h", text: "O que a IA cruza" },
      { type: "p", text: "O plano não é aleatório. A inteligência artificial combina três coisas:" },
      { type: "ul", items: [
        "**O currículo nacional** (DGE) do ano de escolaridade de cada criança — para garantir que se cumprem os objetivos oficiais.",
        "**A vossa metodologia** — se escolheram, por exemplo, Montessori ou Waldorf, as atividades refletem essa abordagem.",
        "**Os interesses da criança** — se a criança adora vulcões, a matemática dessa semana pode contar erupções e o português pode ser uma história sobre um vulcão.",
      ]},
      { type: "callout", text: "Os interesses servem para **tematizar**, nunca para substituir os objetivos. 'Contagem até 10' com interesse 'dinossauros' torna-se 'contar dinossauros' — o objetivo curricular mantém-se." },
      { type: "h", text: "O plano é uma proposta, não uma ordem" },
      { type: "p", text: "O que a NexSeed gera é um ponto de partida editável. Conhecem os vossos filhos melhor do que qualquer algoritmo: troquem atividades, saltem o que não faz sentido naquele dia, adaptem. A app está ao vosso serviço, não o contrário." },
      { type: "h", text: "O que recebem" },
      { type: "ul", items: [
        "**Horário estruturado** — os blocos de cada dia (Matemática, Português, Projeto, Leitura, brincadeira livre) com uma atividade concreta em cada momento.",
        "**Guia de atividades** — explicação passo a passo de cada atividade e a lista de materiais necessários, para prepararem tudo com antecedência.",
        "**Guia de leitura** — uma mini-série de leitura de segunda a quinta, em capítulos, sobre o tema de interesse da criança.",
      ]},
      { type: "h", text: "Privacidade dos dados" },
      { type: "p", text: "Para gerar o plano, enviamos ao serviço de IA apenas o necessário: ano de escolaridade, interesses e o primeiro nome da criança. Não enviamos morada, fotos nem dados de identificação. Saibam mais em [Família, conta e privacidade](/ajuda/familia)." },
      { type: "h", text: "Com várias crianças" },
      { type: "p", text: "Quando há mais do que uma criança, cada atividade começa por dizer como se faz, para não terem de estar em dois sítios ao mesmo tempo:" },
      { type: "ul", items: [
        "**Em conjunto** — todas fazem a mesma atividade, cada uma ao seu nível (Estudo do Meio, Expressão, Projeto, Leitura e a Ver Mundo).",
        "**Com o adulto** — é a vez dessa criança ter a vossa atenção, por exemplo para um conteúdo novo.",
        "**Sozinho(a)** — a criança consegue fazer sem ajuda enquanto estão com a outra. No bloco seguinte, trocam.",
      ]},
      { type: "h", text: "O que guardar para o portefólio" },
      { type: "p", text: "Em cada semana, a NexSeed marca três ou quatro atividades por criança como boas para o [portefólio](/portfolio) e diz o que guardar (uma foto, a folha, um desenho). Aparecem em cada atividade e num resumo no topo do plano e do Guia de Atividades. Chegam essas: o resto da semana não precisa de ficar registado." },
      { type: "callout", text: "As atividades usam o que já há em casa: nada para imprimir nem para fabricar antes. E cada semana tem um fio condutor que liga as disciplinas." },
    ],
  },
  {
    slug: "conteudos-da-semana",
    title: "Conteúdos desta semana",
    icon: ListChecks,
    summary: "Como dizer à NexSeed exatamente o que querem ensinar numa semana.",
    keywords: ["conteúdos", "manual escolar", "matéria", "ensinar", "objetivos", "semana"],
    blocks: [
      { type: "p", text: "Às vezes não querem deixar tudo à IA — têm um manual escolar a seguir, ou querem trabalhar uma matéria específica esta semana. É para isso que serve o campo **Conteúdos desta semana** no Planeador." },
      { type: "h", text: "Como usar" },
      { type: "ol", items: [
        "No Planeador Semanal, em cada criança, encontram um campo por disciplina.",
        "Escrevam o que querem trabalhar — por exemplo, em Matemática: 'tabuada do 3 e do 4', ou em Português: 'os ditongos'.",
        "A IA dá **prioridade máxima** a estes conteúdos. Todas as atividades dessa disciplina nessa semana vão ensiná-los, usando os interesses só para os tornar divertidos.",
      ]},
      { type: "callout", text: "Deixem o campo vazio se quiserem que a NexSeed escolha os conteúdos com base no currículo e no que a criança ainda não dominou. É perfeitamente válido alternar." },
    ],
  },
  {
    slug: "metodologias",
    title: "Metodologias",
    icon: BookHeart,
    summary: "As 14 abordagens pedagógicas e como escolher a vossa.",
    keywords: ["metodologia", "montessori", "waldorf", "charlotte mason", "unschooling", "pedagogia", "abordagem"],
    blocks: [
      { type: "p", text: "Uma metodologia é a 'filosofia' com que ensinam. A NexSeed conhece 14 abordagens reconhecidas e usa a vossa escolha para dar cor e forma às atividades que gera." },
      { type: "h", text: "Não sabem qual escolher?" },
      { type: "p", text: "Sem problema. Podem deixar em **'sem preferência'** — a app gera atividades equilibradas e variadas. Mais tarde, à medida que descobrem o que funciona com os vossos filhos, podem escolher e até combinar abordagens." },
      { type: "h", text: "Como funciona a escolha" },
      { type: "ul", items: [
        "Podem definir uma metodologia para a família inteira, ou uma **metodologia diferente por criança** (no perfil de cada criança).",
        "Algumas metodologias combinam melhor do que outras — a página [Metodologias](/metodologias) mostra a compatibilidade entre elas.",
        "A metodologia influencia o estilo das atividades, mas o currículo nacional é sempre respeitado.",
      ]},
    ],
  },
  {
    slug: "areas-aprendizagem",
    title: "Onde estão as Áreas de Aprendizagem?",
    icon: BookOpen,
    summary: "Agora são a vista Áreas do Rumo do ano: as mesmas disciplinas, conteúdos e estados.",
    keywords: ["áreas de aprendizagem", "áreas", "currículo", "conteúdos", "avaliação", "dominado", "em progresso", "a aprender", "disciplinas", "gestão de conteúdos", "1-2-3"],
    blocks: [
      { type: "p", text: "As Áreas de Aprendizagem juntaram-se ao Rumo do ano. Estão em [Rumo do ano › Áreas](/roteiro-anual/areas): cada disciplina, com os conteúdos do currículo e o estado de cada um (a aprender, em progresso, dominado)." },
      { type: "p", text: "Para mudar o estado, toquem num conteúdo: abre um painel, o mesmo do Calendário. O que mudarem vê-se logo nas duas vistas. Os favoritos e os links antigos continuam a funcionar e levam à vista Áreas." },
      { type: "p", text: "Tudo sobre as duas vistas, o painel e o ritmo do ano: [Rumo do ano](/ajuda/roteiro-anual)." },
    ],
  },
  {
    slug: "diario-portfolio",
    title: "Diário, Portfólio e Marcos",
    icon: FlaskConical,
    summary: "Registar o que fizeram, com fotos, e ver o percurso a crescer.",
    keywords: ["diário", "atividades", "portfólio", "fotos", "registo", "marcos", "evidências"],
    blocks: [
      { type: "p", text: "Estas três secções são, na verdade, o mesmo: a memória do percurso de aprendizagem dos vossos filhos. Registam num sítio e aparece nos outros." },
      { type: "h", text: "Diário" },
      { type: "p", text: "Sempre que fizerem uma atividade — do plano ou espontânea — registem-na no [Diário](/activities): um título, uma nota curta, a disciplina e, se quiserem, **fotos**. É a prova concreta de que a aprendizagem aconteceu." },
      { type: "p", text: "Se a atividade veio do plano, escolham-na em **Do plano da semana**: a app preenche a criança, o título, a área e o dia, e só falta a foto e, se quiserem, as **Observações**. Quando uma atividade trabalha mais do que uma área, marquem as outras em **Também trabalhou**: conta em todas no portefólio e nos relatórios." },
      { type: "callout", text: "As fotos das crianças ficam guardadas de forma privada e só acessíveis à vossa família. Vê [Família, conta e privacidade](/ajuda/familia)." },
      { type: "h", text: "Portfólio" },
      { type: "p", text: "O [Portfólio](/portfolio) é a linha do tempo automática de tudo o que registaram, com filtros por criança e por disciplina. É o que mostram a quem quiser ver o caminho percorrido — incluindo a escola." },
      { type: "h", text: "Marcos" },
      { type: "p", text: "Para crianças mais pequenas (ou para momentos especiais de qualquer idade), os **Marcos** registam conquistas de desenvolvimento: as primeiras palavras, a primeira vez que andou de bicicleta, a primeira leitura sozinha." },
    ],
  },
  {
    slug: "relatorios",
    title: "Relatórios e a parte legal",
    icon: BarChart3,
    summary: "Os relatórios trimestrais e o enquadramento do ensino doméstico em Portugal.",
    keywords: ["relatórios", "trimestre", "escola", "legal", "matrícula", "avaliação", "pev", "lei"],
    draft: true,
    blocks: [
      { type: "p", text: "Os [Relatórios](/reports) transformam o que registaram ao longo do trimestre num documento organizado, com estatísticas de progresso e cobertura do currículo. Exportam em PDF e entregam." },
      { type: "h", text: "Porque é que isto importa" },
      { type: "p", text: "Em Portugal, o ensino doméstico e o ensino individual são legais e estão enquadrados na lei. As crianças estão matriculadas numa **escola de referência** (a 'escola-âncora'), e há momentos de **avaliação** — habitualmente provas e a entrega de evidências do trabalho realizado." },
      { type: "p", text: "Os relatórios e o portfólio da NexSeed servem precisamente para esses momentos: mostram, de forma estruturada e com evidências, que o currículo está a ser cumprido." },
      { type: "callout", text: "⚠️ Esta secção descreve o enquadramento geral e será revista e atualizada com informação legal verificada antes do lançamento. Confirmem sempre os requisitos específicos junto da vossa escola-âncora e da legislação em vigor, que pode mudar." },
    ],
  },
  {
    // R-19 (noite 10): a página abriu a todas as famílias
    slug: "documentos-escola",
    title: "Documentos para a escola",
    icon: School,
    summary: "O relatório do período e o projeto educativo, escritos a partir do que já registaram, para reverem e assinarem.",
    keywords: ["documentos", "escola", "relatório do período", "projeto educativo", "matrícula", "agrupamento", "tutor", "assinar", "pdf", "rascunho", "período", "fim do período"],
    blocks: [
      { type: "p", text: "Em [Documentos para a escola](/documentos-escola) preparam os dois documentos que a escola costuma pedir: o **relatório do período**, para entregar com o portefólio, e o **projeto educativo**, que segue com a matrícula. Também chegam lá a partir dos Relatórios." },
      { type: "h", text: "Como funciona" },
      { type: "ol", items: [
        "**Ficha da família**: preencham uma vez por criança o nome completo, o agrupamento, a escola, o professor-tutor (se já foi indicado) e quem assina. Estes dados aparecem na capa e na assinatura.",
        "**Preparar o rascunho**: a app junta o que registaram no período (as notas do portefólio, as aprendizagens que marcaram, os manuais, os marcos e as atividades fora de casa) e propõe um texto, área a área.",
        "**Rever**: o texto é vosso. Reescrevam o que quiserem. O que aparece entre [parênteses retos] é para completarem com as vossas palavras.",
        "**Fotos**: nenhuma entra sem a escolherem, uma a uma. Podem escolher também a da capa.",
        "**Descarregar o PDF**, ler com calma, assinar e entregar.",
      ] },
      { type: "p", text: "O projeto educativo segue a mesma ideia: a app propõe as secções que a escola espera (o currículo, as Aprendizagens Essenciais e a Cidadania e Desenvolvimento) e vocês ajustam ao vosso projeto." },
      { type: "h", text: "Onde fica o rascunho" },
      { type: "p", text: "Onde ficam a ficha e os rascunhos, a página diz-vos logo por baixo do título. **Na conta da família**: guardam-se sozinhos (aparece \"Guardado\"), abrem noutro computador ou telemóvel e qualquer adulto da família pode continuar. Só a vossa família os vê; entram no \"Exportar os meus dados\" e saem com a conta. Para os apagar, \"Apagar estes documentos\". Se tinham rascunhos no aparelho de antes, a página pergunta se os querem guardar na conta; nada é substituído sem perguntar." },
      { type: "p", text: "**Só neste aparelho e neste navegador** (enquanto a gravação na conta não estiver ligada): não vão para a base de dados nem para ninguém, e noutro computador ou telemóvel começam do zero. Se usarem um computador partilhado, carreguem em \"Apagar os rascunhos deste aparelho\" quando acabarem. Em nenhum dos casos os registos da app (Diário, portefólio, aprendizagens) mudam, e nada vai para a IA." },
      { type: "callout", text: "A app ajuda a escrever, mas quem conhece a criança são vocês. Leiam o documento até ao fim antes de assinar e confirmem com a escola o que ela pede." },
    ],
  },
  {
    slug: "roteiro-anual",
    title: "Rumo do ano",
    icon: Map,
    summary: "O ano de cada criança num só sítio: o Calendário, as Áreas e o ritmo do ano.",
    keywords: ["rumo", "roteiro", "anual", "plano anual", "currículo", "períodos", "semanas", "ano letivo", "família", "juntos", "irmãos", "áreas", "calendário", "ritmo", "estado", "dominado", "painel"],
    blocks: [
      { type: "h", text: "Duas vistas, a mesma lista" },
      { type: "ul", items: [
        "**Calendário**: o ano por períodos e semanas, com o que dar em cada altura.",
        "**Áreas** (as antigas Áreas de Aprendizagem): cada disciplina, com os conteúdos e o estado de cada um. Por cima da lista está a **Cobertura das Aprendizagens Essenciais** da criança escolhida: toquem em \"Ver cobertura\" para ver o que já tocaram, por disciplina e período (é o mesmo relatório da ficha da criança, em Crianças).",
        "A criança escolhida no topo mantém-se quando mudam de vista. A página abre na última vista que usaram neste dispositivo.",
      ]},
      { type: "h", text: "Um conteúdo, um painel" },
      { type: "p", text: "Toquem num conteúdo, em qualquer das vistas, para abrir o painel: diz a disciplina, em que período e semanas está no rumo, e o estado. É lá que se muda o estado, e a mudança vê-se logo nas duas vistas e no plano semanal:" },
      { type: "ul", items: [
        "**A aprender**: ainda por dar. O plano semanal pode propô-lo.",
        "**Em progresso**: já foi dado e precisa de mais. Volta em revisões curtas (é o que o fecho da semana grava quando marcam \"precisa de mais\").",
        "**Dominado**: já ficou aprendido. Deixa de voltar ao plano semanal.",
      ]},
      { type: "p", text: "No topo, a faixa **Ritmo do ano** diz numa linha como vai o ano (por exemplo, \"Bom ritmo · faltam cerca de 2 temas por semana até 30 de junho\"). Toquem nela para ver cada disciplina. Nas primeiras 4 semanas não tem cor: o ritmo ainda está a ganhar forma." },
      { type: "p", text: "Enquanto o Planeador olha para a semana, o [Rumo do ano](/roteiro-anual) dá-vos a vista de cima: a NexSeed distribui os conteúdos do currículo de cada criança pelas semanas do ano letivo, período a período. Não têm de decidir, semana a semana, o que ensinar a seguir." },
      { type: "h", text: "Para que serve" },
      { type: "ul", items: [
        "Ver o ano inteiro de uma vez: o que já passou, onde estão e o que vem aí.",
        "Ver, no cartão **Esta semana**, os conteúdos de todas as crianças lado a lado.",
        "Gerar o plano semanal sem escolher conteúdos: o Planeador parte do que o rumo traz para essa semana.",
      ]},
      { type: "h", text: "Como é feito" },
      { type: "ul", items: [
        "As semanas seguem o calendário escolar, com pausa no Natal e na Páscoa, até dizerem o contrário.",
        "Em **Ajustar as semanas** escolhem quando começa e acaba o vosso ano e quando param. Se não param no verão, basta mudar a data de fim; o rumo reparte tudo pelas vossas semanas.",
        "A última semana de cada período é de **balanço**: sem conteúdos novos, para rever e escolher o que entra no portefólio.",
        "Alguns conteúdos (por exemplo, de Artes) trabalham-se **ao longo do ano** e não têm semana marcada.",
        "Podem alternar entre **Semana a semana** e **Por disciplina**.",
        "Com mais do que uma criança, escolham **A família** no seletor: as crianças aparecem lado a lado, semana a semana, e cada semana diz o que podem fazer **juntos** (Estudo do Meio, Artes ou Formação Pessoal e Social, e o domínio, quando é o mesmo). Um tema para todos, cada um na parte do seu ano. Português e Matemática ficam sempre no nível de cada um.",
      ]},
      { type: "h", text: "Se trabalham com manuais" },
      { type: "p", text: "Na caixa **Manuais**, escolham a disciplina, deem um nome ao manual e escrevam o índice: uma unidade por linha. Se puserem no fim de cada linha a página onde a unidade começa, a NexSeed dá mais semanas às unidades maiores e diz que páginas trabalhar em cada semana." },
      { type: "ul", items: [
        "Nessa disciplina, o rumo e o plano semanal passam a seguir o manual em vez do currículo.",
        "Colem sempre o índice completo, mesmo que já vão a meio, e digam em **Onde vão neste manual?** a última página que fizeram (ou o tema onde vão). O que está para trás fica feito e a NexSeed sabe o que já aprenderam; o rumo continua daí, na semana que estão a preparar.",
        "Ao fim de semana, a semana que estão a preparar já é a seguinte.",
        "Em \"Como seguem este livro?\" há duas formas. **A NexSeed marca o ritmo**: escrevem o índice e a NexSeed reparte os temas (e as páginas) pelas semanas do ano; cada semana sabem o que fazer. **Vocês marcam o ritmo**: fazem a lição seguinte do livro quando der e é o livro que marca onde ficaram; cada semana o plano diz \"lição seguinte\" e prepara o resto à volta. Na dúvida, escolham a primeira. O índice é opcional, mas ajuda: com ele (as lições pela ordem), a NexSeed estima um ritmo realista para chegarem ao fim do ano, sem vos pedir quanto dura cada lição.",
        "O ritmo acerta-se sozinho: as lições que marcarem como dadas no fecho da semana saem da conta e as que faltam repartem-se pelas semanas que faltam.",
        "A NexSeed guarda só os títulos e as páginas que escreverem. As atividades do plano acompanham essas páginas; não substituem o manual.",
        "Funciona para qualquer ano, incluindo os que ainda não têm currículo na app.",
      ]},
      { type: "h", text: "Um plano que cabe no dia" },
      { type: "ul", items: [
        "Cada dia tem um **núcleo de 3 atividades** por criança: Português, Matemática e uma terceira que vai rodando. A leitura é uma história em família, três vezes por semana.",
        "O que aparece como **Se houver tempo** é extra: se o dia correr bem, fazem; se não, não faz falta.",
        "Cada atividade dura o tempo de atenção da idade: cerca de 10 minutos no pré-escolar, 15 a 20 no 1.º e 2.º ano, 20 a 25 no 3.º e 4.º.",
        "Com os PDF vem **o mapa da semana de cada criança**: o título com os interesses dela, a grande pergunta da semana, as atividades com um desenho e uma caixa para ela marcar, tarefas da casa e, no fim, um canto para escrever ou desenhar o que aprendeu e o que construiu.",
        "Quem não imprime pode usar **Mostrar à criança**, no Início: a mesma semana no ecrã, para verem e marcarem juntos. A criança não precisa de conta, e o que marca é o mesmo \"feito\" do Início. Não há pontos nem prémios: a recompensa é ver o caminho feito.",
        "Ao escolher os interesses da semana, **Para ajudar a escolher** traz três perguntas que mudam todas as semanas (por exemplo, o que pediu para ver ou fazer muitas vezes). O que a criança pede, o que precisa e o que vês que a ajuda: as três contam.",
        "O horário vem **sem horas**: segue a ordem dos blocos, à vossa hora. Se preferirem horas sugeridas, liguem \"Mostrar horas no horário\" em \"A vossa semana\".",
        "Em \"A vossa semana\" podem marcar um **Dia livre**: sem currículo, fica só o momento da manhã em família e a leitura em voz alta.",
        "Também em \"A vossa semana\", cada dia pode ter **Ver Mundo** (uma visita, uma ida a uma comunidade, um passeio): de manhã, à tarde ou o dia todo, as vezes que quiserem. O plano prepara-a convosco e essa parte do dia fica sem atividades. É o ponto de partida: no Planeador, em \"Ver Mundo esta semana\", mudam o dia ou escolhem não sair. Sem nada escolhido, a semana não tem Ver Mundo.",
        "**Semana difícil?** No Início, em \"Semana difícil? Fiquem só com o essencial\", o resto da semana fica leve: a leitura e o momento da manhã. O resto passa a \"Semana leve\", fica no plano se der e não conta para estarem em dia. Não é uma semana falhada, e podem voltar ao plano normal quando quiserem.",
      ]},
      { type: "h", text: "No Início: o dia, a semana e o ano" },
      { type: "ul", items: [
        "**Hoje** mostra o que cada criança tem no plano para hoje. Marquem a caixa quando estiver feito.",
        "**A semana** diz se vão em dia ou quase lá. O que ficar para trás encaixa-se noutro dia ou passa para a semana seguinte.",
        "**O ano** diz como vai o ritmo (o que já foi dado e o que falta até 30 de junho, com julho de folga). Toquem na caixa para abrir o Rumo do ano; na faixa **Ritmo do ano**, no topo, veem cada disciplina: a barra é o que foi dado, o traço é o que o rumo previa até hoje.",
        "À sexta, **Fechar a semana · 5 min**: marquem o que foi dado. Se precisar de mais, toquem em **Precisa de mais**: conta como dado e volta no plano seguinte como revisão curta (cerca de 10 minutos, com outro formato, e um título que começa por **Rever ·**). Há no máximo duas revisões por criança por semana, para não encher o plano. O que não marcarem passa para a semana seguinte como atividade normal.",
        "Se um tema voltar **3 vezes** e ainda precisar de mais, deixa de voltar sozinho e aparece **Com atenção** no Rumo do ano, com a sugestão de outra abordagem. Quando quiserem retomá-lo, carreguem em **Voltar a propor**.",
        "A **nota** do fecho é só para vocês: fica no Diário e não vai para o plano nem para a inteligência artificial.",
      ]},
      { type: "callout", text: "O rumo é uma orientação, não uma dívida. Se uma semana correr de outra maneira, ele continua lá. O que marcarem como **Dominado**, no painel de cada conteúdo, deixa de entrar nos planos, e o que marcarem como **Em progresso** passa à frente do rumo." },
    ],
  },
  {
    slug: "missoes-recompensas",
    title: "Missões do Mundo",
    icon: Globe,
    summary: "Tarefas da vida prática que a criança vai fazendo cada vez mais sozinha, sem pontos nem prémios.",
    keywords: ["missões", "mundo", "vida prática", "tarefas", "autonomia", "qualidades", "recompensas", "prémios", "pontos", "passos", "vi isto", "jardim", "sozinho", "foi engano", "corrigir", "apagar"],
    blocks: [
      { type: "p", text: "As [Missões do Mundo](/world-missions) trazem a aprendizagem para a vida prática: pôr a mesa, regar as plantas, ajudar a fazer o jantar. Cada missão trabalha qualidades como a responsabilidade, a autonomia ou o cuidado." },
      { type: "h", text: "Como funciona" },
      { type: "ol", items: [
        "Escolham uma missão à medida da idade e do espaço que têm.",
        "No fim, a criança diz o que aprendeu e como se sentiu: uma pequena reflexão que vale muito.",
        "Cada missão tem quatro passos: **Com ajuda**, **Com uma dica**, **Sozinho** e **Ensino alguém**. Quando virem a criança fazer com menos ajuda, toquem em **Vi isto** no cartão da missão. O passo sobe um de cada vez e não desce. Se tocarem por engano, abram **Vi isto** e, em \"O que já viram\", toquem em **Foi engano** no último registo: durante 7 dias, apaga esse registo (e a nota) e o passo volta ao anterior. Podem juntar uma nota curta, que fica só para a vossa família e não vai para a IA.",
        "Concluir uma missão não sobe o passo: conta o que viram a criança fazer. As missões feitas antes desta mudança começam em \"Com ajuda\".",
        "Quando a criança chega ao **Sozinho**, a app sugere a próxima missão da mesma qualidade e um momento para celebrar. Se quiserem, guardam-no nos Marcos da criança.",
        "Em **O caminho de…** está o jardim das qualidades: cada missão que a criança já faz sem ajuda é uma planta. O título (Explorador do Espaço, Guardião da Casa, Cuidador da Família, Construtor do Mundo) sobe com as missões que ela já faz sozinha.",
        "**Mostrar à criança** abre o jardim no ecrã, para o verem juntos. A criança não precisa de conta, e cada criança vê só o seu jardim.",
      ]},
      { type: "callout", text: "As Missões já não têm pontos nem prémios. A criança aprende a pôr a mesa porque já sabe e gosta de o fazer, não pelo que recebe em troca. Celebrem o passo: \"Lembras-te de quando precisavas de ajuda para isto?\"" },
    ],
  },
  {
    slug: "financinhas",
    title: "Financinhas",
    icon: FinancinhasIcon,
    space: "financinhas",
    summary: "Aprender a decidir com dinheiro, dos 5 aos 12 anos: uma história por semana e um ritual de 5 minutos.",
    keywords: ["financinhas", "dinheiro", "semanada", "mesada", "mealheiro", "poupar", "literacia financeira", "empreender"],
    blocks: [
      { type: "p", text: "O [Financinhas](/financinhas) não ensina finanças: ensina a decidir. Como se deseja, como se espera, como se escolhe, como se cria valor para os outros e como se agradece. O dinheiro aparece sempre como ferramenta e escolha, nunca como medo ou culpa." },
      { type: "h", text: "Como funciona" },
      { type: "ol", items: [
        "Começas com o **Trilho de Iniciação**: 12 sessões por ordem, uma por semana. Tu só escolhes o universo da história (o interesse do momento).",
        "A app gera a aula: o texto para colares no Gemini Notebook ou no NotebookLM (que faz a apresentação ilustrada), o quiz, as atividades e o guia para ti. Revês tudo antes de mostrares à criança.",
        "A partir da sessão 2 há mealheiros, o chão do 🐷 e um caderninho em papel. Os frascos entram aos poucos: aos 5–6 anos, primeiro 🐷 Gastar e 🎯 Poupar, e o ❤️ Dar mais tarde no trilho; aos 7–8 e aos 9–12, 🐷, 🎯 e ❤️ na sessão 2 e o 🚀 Investir (comprar os meios para criar valor) na sessão 10. Aos 5–6 não há Desafio da Semana: a semana é o ritual dos frascos e, quando houver ocasião, uma história. Todas as semanas, no mesmo dia, fazem o ritual da semanada e registas em 30 segundos.",
        "Se também usam a NexSeed, no [Plano Semanal](/weekly-planner) aparece o cartão **Financinhas desta semana**: o dia da semanada de cada criança e a aula por dar, com o botão **Copiar o prompt**. Em **Descarregar PDFs** sai também o guia do adulto, o quiz e as atividades dessa aula. A aula prepara-se sempre na página Financinhas.",
        "Em **Kit de arranque (PDF)**, no topo da página, estão as etiquetas dos frascos (usem só os que a criança já tem) e da linha do chão, o Mapa de Moedas (5–6 anos), a Página da Semana (7–8 anos), a folha do sonho e a ficha da fotografia inicial, para imprimir.",
        "Nos dias seguintes, em **O que observar**, confirmas o que viste acontecer. É isso, e só isso, que faz subir as competências.",
        "Depois da sessão 12 passam ao **ciclo semanal**: a app escolhe o tema pelas competências mais frágeis e pelo que a criança está a viver.",
      ]},
      { type: "callout", text: "A app é tua, não da criança: ela não tem conta, pontos nem ecrã, e o caderninho fica em papel. A semanada nunca é prémio nem castigo." },
      { type: "p", text: "Para a IA vai só a idade aproximada (o escalão), o interesse e a situação que escreveres. Nunca o nome nem a data de nascimento. Escrevam sem nomes na situação da semana: a história inventa os seus. Se escaparem os nomes das crianças da família, a app troca-os por \"a criança\" antes de enviar." },
    ],
  },
  {
    slug: "o-que-vejo",
    title: "Como escolher o que vejo na app",
    icon: Layers,
    space: "comum",
    summary: "NexSeed, Financinhas ou as duas: cada adulto escolhe o que vê, sem perder nada.",
    keywords: ["espaços", "nexseed", "financinhas", "seletor", "escolher", "mudar", "desligar", "ligar", "o que uso na app", "menu"],
    blocks: [
      { type: "p", text: "A app tem dois espaços: a **NexSeed** (o plano da semana, o Rumo do ano, o Diário, o portefólio e os relatórios) e a **Financinhas** (literacia financeira, uma história por semana). Cada adulto da família escolhe o que vê. Os dados são sempre da família: mudar o que vê não apaga nada." },
      { type: "h", text: "Onde se escolhe" },
      { type: "ol", items: [
        "Abram [Definições](/settings) › **O que uso na app**.",
        "Marquem a NexSeed, a Financinhas ou as duas (pelo menos uma).",
        "Quem marca as duas passa de uma para a outra com o **seletor** no topo da página. A app abre no último espaço usado.",
      ]},
      { type: "h", text: "A Financinhas da família" },
      { type: "p", text: "Em **O que uso na app** há também o interruptor **Financinhas para a família**. Desligado, a Financinhas não aparece a ninguém da família: nem no menu, nem no plano, nem nos relatórios. As aulas e os registos ficam guardados e voltam quando a ligarem outra vez." },
      { type: "h", text: "O que é comum aos dois espaços" },
      { type: "p", text: "A conta, as crianças, os membros da família e os convites, as definições, esta ajuda, a privacidade e a exportação dos dados." },
      { type: "callout", text: "Quem usa só a Financinhas não recebe os emails da NexSeed (o plano da semana e o lembrete de domingo). Se mais tarde juntar a NexSeed, a app mostra só os passos que faltam para começar." },
    ],
  },
  {
    // I-47: só aparece a quem pode usar o Fórum (ver Manual.tsx)
    slug: "forum",
    title: "O Fórum",
    icon: MessagesSquare,
    summary: "Conversas entre famílias: perguntar, partilhar, combinar encontros.",
    keywords: ["fórum", "forum", "comunidade", "conversa", "pergunta", "responder", "regras", "assinalar", "direitos", "deveres", "lei", "escola", "requerimento"],
    blocks: [
      { type: "p", text: "O [Fórum](/forum) é uma lista de conversas entre famílias. Os cinco espaços (Apresentações, Organizar o estudo, Lei e escola, Dia a dia e Perto de nós) são filtros no topo: tocam num para ver só as conversas desse espaço, ou em **Por responder** para ver as perguntas à espera de resposta." },
      { type: "h", text: "Começar" },
      { type: "ol", items: [
        "Escolham como aparecem às outras famílias: um nome e, se quiserem, o concelho e uma apresentação curta. Mais nada da vossa conta é visível.",
        "Leiam as cinco regras e aceitem-nas. Sem isso podem ler, mas não publicar.",
        "Toquem em **Abrir conversa**, escolham o espaço e escrevam. Se for uma dúvida, deixem ligado **É uma pergunta**.",
      ]},
      { type: "h", text: "Respostas e novidades" },
      { type: "ul", items: [
        "Quem abre ou responde a uma conversa passa a segui-la. O menu mostra um número quando há respostas novas.",
        "Numa pergunta vossa, toquem em **Isto ajudou-me** na resposta que resolveu: fica logo a seguir à pergunta, para quem procurar o mesmo.",
        "**Obrigada/o** agradece a quem escreveu. Não há pontos nem rankings.",
        "Podem editar e apagar o que escreveram, sempre.",
      ]},
      { type: "h", text: "Direitos e deveres" },
      { type: "p", text: "O guia da lei do ensino doméstico, com o artigo ao lado de cada ponto e modelos de requerimento para copiar, está no topo do espaço **Lei e escola**. Em cada ponto, **Conversar sobre isto** abre uma conversa com o ponto citado." },
      { type: "callout", text: "As crianças não têm nome no Fórum: falem delas pela idade. Se virem uma mensagem com dados de uma criança, toquem em **Assinalar**: fica escondida logo, até a equipa a ver." },
    ],
  },
  {
    slug: "familia",
    title: "Família, conta e privacidade",
    icon: Users,
    space: "comum",
    summary: "Convidar o outro progenitor, gerir a conta e o tratamento de dados.",
    keywords: ["família", "convidar", "conta", "privacidade", "rgpd", "dados", "membros", "apagar conta"],
    blocks: [
      { type: "h", text: "Convidar o outro progenitor" },
      { type: "p", text: "Nas [Definições](/settings) podem convidar outra pessoa (o outro pai/mãe, um avô que ajuda) para a vossa família. Recebe um email com um convite e passa a ter acesso à mesma família. Ao aceitar, escolhe o que quer usar: a NexSeed, a Financinhas ou as duas." },
      { type: "h", text: "Os vossos dados" },
      { type: "ul", items: [
        "Cada família só vê os seus próprios dados. Ninguém de fora da vossa família acede às vossas crianças, atividades ou fotos.",
        "As fotos ficam em armazenamento privado, acessível apenas à vossa família.",
        "Ao gerar planos, partilhamos com o serviço de IA apenas o mínimo necessário (ano escolar, interesses, primeiro nome) — nunca morada, contactos ou fotos.",
      ]},
      { type: "h", text: "Controlo total" },
      { type: "p", text: "Podem alterar ou apagar os vossos dados a qualquer momento. Apagar a conta remove a família e tudo o que lhe está associado. Consultem a [Política de Privacidade](/privacidade) e os [Termos](/termos) para os detalhes." },
    ],
  },
  {
    slug: "faq",
    title: "Perguntas frequentes",
    icon: HelpCircle,
    summary: "Respostas rápidas às dúvidas mais comuns.",
    keywords: ["faq", "dúvidas", "perguntas", "ajuda", "problemas"],
    blocks: [
      { type: "h", text: "Tenho de gerar um plano todas as semanas?" },
      { type: "p", text: "Não é obrigatório, mas é o ritmo ideal. Cada plano cobre uma semana. Podem gerar quando quiserem e adaptar à vossa vida." },
      { type: "h", text: "E se tiver mais do que uma criança?" },
      { type: "p", text: "A NexSeed foi feita para famílias com várias crianças. Gera um plano para cada uma e, quando há irmãos de idades diferentes, alinha os horários para vos facilitar a vida." },
      { type: "h", text: "Posso mudar as atividades que a IA sugere?" },
      { type: "p", text: "Sim, sempre. O plano é uma proposta editável. Vocês mandam." },
      { type: "h", text: "Preciso de saber 'dar aulas'?" },
      { type: "p", text: "Não. O guia de atividades explica cada passo e os materiais. Foi desenhado para pais sem qualquer formação pedagógica." },
      { type: "h", text: "Os meus filhos têm idades muito diferentes. Funciona?" },
      { type: "p", text: "Funciona. Desde o pré-escolar ao 4.º ano, a app adapta o nível de cada criança e, havendo irmãos, sugere como aproveitar a mesma atividade em níveis diferentes." },
      { type: "h", text: "Como revejo as visitas guiadas?" },
      { type: "p", text: "Cliquem no botão de ajuda (a boia, no canto inferior direito de qualquer página) e escolham a visita guiada. Cada página principal tem a sua — e a visita de boas-vindas pode ser revista a partir de qualquer sítio." },
    ],
  },
];

/** I-45: as secções dos espaços que o adulto usa, mais as comuns. */
export function sectionsFor(sections: ManualSection[], spaces: { nexseed: boolean; financinhas: boolean }): ManualSection[] {
  return sections.filter((s) => {
    const sp = s.space ?? "nexseed";
    return sp === "comum" || spaces[sp];
  });
}

export function getManualSection(slug: string): ManualSection | undefined {
  return MANUAL_SECTIONS.find((s) => s.slug === slug);
}
