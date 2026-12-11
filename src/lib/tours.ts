// ─── Visitas guiadas (walkthroughs) ──────────────────────────────────────────
// Cada tour é uma sequência de passos ancorados a elementos reais da UI através
// do atributo `data-tour="<target>"`. O TourOverlay trata do spotlight e da
// navegação; aqui vive apenas o conteúdo e as regras de arranque.

export type TourId = "boas-vindas" | "planeador" | "plano-gerado" | "diario" | "rumo";

export interface TourStep {
  /** Valor do atributo data-tour do elemento a destacar. Sem target = cartão centrado. */
  target?: string;
  title: string;
  body: string;
  /** Passos ancorados à sidebar não existem em mobile (offcanvas) — são filtrados. */
  desktopOnly?: boolean;
}

export interface TourDef {
  id: TourId;
  /** Nome apresentado no menu de ajuda. */
  name: string;
  /** Rota onde o tour decorre. Ao iniciar noutra página, navega-se primeiro para cá. */
  route: string;
  /** Arranca automaticamente na primeira visita à rota (tours de página inteira). */
  autoStart?: boolean;
  steps: TourStep[];
  /** Ação principal opcional no último passo, além de "Concluir". */
  finishCta?: { label: string; route: string };
}

export const TOURS: TourDef[] = [
  {
    id: "boas-vindas",
    name: "Visita de boas-vindas",
    route: "/",
    autoStart: true,
    steps: [
      {
        title: "Bem-vindos à NexSeed 🌱",
        body: "Uma visita guiada de um minuto para conhecerem a app. Podem sair a qualquer momento — e repeti-la sempre que quiserem no botão de ajuda, no canto do ecrã.",
      },
      {
        target: "nav-planear",
        desktopOnly: true,
        title: "Planear",
        body: "O coração da NexSeed. No Planeador Semanal geram o plano de atividades de cada semana; a Agenda dá-vos a visão de conjunto.",
      },
      {
        target: "nav-aprender",
        desktopOnly: true,
        title: "Aprender",
        body: "Bibliotecas de ideias e conteúdos prontos a usar: áreas de aprendizagem, projetos e missões do mundo.",
      },
      {
        target: "nav-registar",
        desktopOnly: true,
        title: "Registar & Provar",
        body: "Registam no Diário o que foram fazendo — e a app transforma isso no Portfólio e nos Relatórios trimestrais para a escola.",
      },
      {
        target: "dashboard-hoje",
        title: "O vosso dia, num relance",
        body: "O Início mostra o que cada criança tem hoje. Por baixo, duas caixas dizem como vai a semana e o ano. Quando ainda não há plano, é aqui que aparece o atalho para o gerar.",
      },
      {
        target: "header-ajuda",
        title: "Ajuda contextual",
        body: "Em qualquer página, este «?» abre o Manual de Instruções já na secção certa.",
      },
      {
        target: "help-button",
        title: "Dúvidas? Estamos aqui",
        body: "Este botão está sempre disponível: repetir as visitas guiadas, abrir o manual, ver as perguntas frequentes ou falar diretamente connosco.",
      },
    ],
    finishCta: { label: "Ir para o Planeador", route: "/weekly-planner" },
  },
  {
    id: "planeador",
    name: "Visita ao Planeador Semanal",
    route: "/weekly-planner",
    steps: [
      {
        target: "planner-semana",
        title: "Escolham a semana",
        body: "Por omissão está selecionada a próxima semana. Usem as setas para planear outra — cada plano cobre de segunda a sexta.",
      },
      {
        target: "planner-interesses",
        title: "Interesses da semana",
        body: "Dinossauros, vulcões, Sonic… Os interesses tematizam as atividades. A matéria é a mesma — o tema é o que motiva a criança.",
      },
      {
        target: "planner-conteudos",
        title: "Ajustar os conteúdos (opcional)",
        body: "Não é preciso preencher: a NexSeed escolhe os conteúdos a partir do currículo desta altura do ano. Abram só quando quiserem trocar algum.",
      },
      {
        target: "planner-sexta",
        title: "Ver Mundo esta semana",
        body: "Escolham o dia (ou os dias) da saída desta semana, de manhã, à tarde ou o dia todo, e o que já está planeado. O plano organiza-se à volta dela.",
      },
      {
        target: "planner-leitura",
        title: "Tema de leitura",
        body: "Deste tema nasce uma mini-série de leitura em 4 episódios, de segunda a quinta. Em branco, usa o interesse principal da criança.",
      },
      {
        target: "planner-gerar",
        title: "Gerar o plano",
        body: "Quando estiver tudo pronto, cliquem aqui. A IA demora cerca de um minuto a criar o plano completo dos 5 dias.",
      },
    ],
  },
  {
    id: "plano-gerado",
    name: "Visita ao plano gerado",
    route: "/weekly-planner",
    steps: [
      {
        target: "plano-preview",
        title: "O vosso plano",
        body: "Revejam as atividades dia a dia, criança a criança — ou todos juntos na vista Família.",
      },
      {
        target: "plano-editar",
        title: "Ajustar e regenerar",
        body: "Algo que não encaixa? Voltem ao formulário, ajustem os campos e gerem uma nova versão.",
      },
      {
        target: "plano-versoes",
        title: "Histórico de versões",
        body: "Cada regeneração cria uma nova versão. Podem sempre comparar e voltar a uma anterior.",
      },
      {
        target: "plano-acoes",
        title: "Guardar, imprimir, enviar",
        body: "O botão em destaque é o próximo passo: guardar o plano ou enviá-lo por email. Os PDF (horário e guia de atividades) ficam ao lado; a folha para imprimir está em «Mais».",
      },
    ],
  },
  {
    id: "diario",
    name: "Visita ao Diário",
    route: "/activities",
    autoStart: true,
    steps: [
      {
        title: "O Diário 📔",
        body: "É aqui que o dia-a-dia vira prova de aprendizagem. Um registo demora menos de 30 segundos.",
      },
      {
        target: "diario-form",
        title: "Registo rápido",
        body: "Escolham a criança e a data, deem um título e, se quiserem, a área curricular e uma pequena descrição.",
      },
      {
        target: "diario-fotos",
        title: "Fotos valem ouro",
        body: "Uma foto do trabalho ou do momento enriquece o portfólio e os relatórios que apresentam à escola.",
      },
      {
        target: "diario-guardar",
        title: "Direto ao Portfólio",
        body: "Ao guardar, o registo entra automaticamente no Portfólio e alimenta os Relatórios trimestrais. Sem trabalho extra.",
      },
    ],
  },
  {
    // P-46: substitui a visita das Áreas de Aprendizagem (INS-07)
    id: "rumo",
    name: "Visita ao Rumo do ano",
    route: "/roteiro-anual/calendario",
    autoStart: true,
    steps: [
      {
        title: "O Rumo do ano 🧭",
        body: "O ano de cada criança num só sítio: o que dar em cada altura e o que já ficou aprendido. O plano semanal segue este rumo.",
      },
      {
        target: "rumo-ritmo",
        title: "Ritmo do ano",
        body: "Numa linha, como vai o ano. É uma orientação, não uma dívida: toquem para ver o detalhe por disciplina.",
      },
      {
        target: "rumo-vistas",
        title: "Duas vistas, a mesma lista",
        body: "No Calendário, o ano por períodos e semanas. Nas Áreas, cada disciplina com o estado de cada conteúdo. As antigas Áreas de Aprendizagem estão aqui.",
      },
      {
        target: "rumo-conteudos",
        title: "Um conteúdo, um painel",
        body: "Toquem numa matéria, em qualquer das vistas, para ver o detalhe e marcar o que já deram. Marcar faz o plano semanal acertar melhor.",
      },
    ],
  },
];

// ─── I-55 · Visita de boas-vindas da navegação nova (flag nav_v2) ────────────
// A antiga continua igual enquanto a flag estiver desligada.
const BOAS_VINDAS_V2: TourDef = {
  id: "boas-vindas",
  name: "Visita de boas-vindas",
  route: "/",
  autoStart: true,
  steps: [
    {
      title: "Bem-vindos à NexSeed 🌱",
      body: "Um minuto para conhecerem a app. Tudo o que usam no dia a dia está em cinco sítios. Podem sair quando quiserem e repetir a visita no botão de ajuda.",
    },
    { target: "nav2-hoje", desktopOnly: true, title: "Hoje", body: "O que cada criança tem hoje. É aqui que a app abre." },
    { target: "nav2-semana", desktopOnly: true, title: "Semana", body: "Preparar o plano da semana, ajustá-lo e imprimi-lo. As ideias para a semana (projetos, ideias rápidas, missões) estão lá dentro." },
    { target: "nav2-ano", desktopOnly: true, title: "Ano", body: "O Rumo do ano: o que falta dar, semana a semana, e o que já deram." },
    { target: "nav2-registo", desktopOnly: true, title: "Registo", body: "O Diário do que fizeram, o portefólio e os relatórios para a escola, lado a lado." },
    { target: "nav2-comunidade", desktopOnly: true, title: "Comunidade", body: "A Agenda do que acontece perto de vós e, quando abrir, o Fórum das famílias." },
    { target: "dashboard-hoje", title: "O vosso dia, num relance", body: "Marquem aqui o que já fizeram. Quando ainda não há plano, aparece o atalho para o gerar." },
    { target: "nav2-perfil", desktopOnly: true, title: "A vossa conta", body: "Crianças, metodologias, definições e ajuda ficam aqui, fora do caminho." },
  ],
  finishCta: { label: "Preparar a semana", route: "/weekly-planner" },
};

let navVersion: "v1" | "v2" = "v1";
/** Chamado pelo invólucro da app quando a navegação nova está ligada. */
export function setTourNavVersion(v: "v1" | "v2") { navVersion = v; }

const forNav = (t: TourDef): TourDef => (navVersion === "v2" && t.id === "boas-vindas" ? BOAS_VINDAS_V2 : t);

export function getTour(id: TourId): TourDef | undefined {
  const t = TOURS.find((x) => x.id === id);
  return t && forNav(t);
}

/** Tours que decorrem numa dada rota (o /weekly-planner tem dois). */
export function getToursForRoute(pathname: string): TourDef[] {
  return TOURS.filter((t) => t.route === pathname).map(forNav);
}

// ─── Persistência (localStorage, por utilizador) ─────────────────────────────
// Guardado localmente: um tour repetido num segundo dispositivo é inofensivo e
// evita-se uma migração de base de dados só para isto.

const storageKey = (userId: string) => `nexseed_tours_seen:${userId}`;

export function getSeenTours(userId: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    const parsed = raw ? JSON.parse(raw) : {};
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function markTourSeen(userId: string, tourId: TourId) {
  try {
    const seen = getSeenTours(userId);
    seen[tourId] = new Date().toISOString();
    localStorage.setItem(storageKey(userId), JSON.stringify(seen));
  } catch {
    /* localStorage indisponível — o tour repete na próxima sessão */
  }
}
