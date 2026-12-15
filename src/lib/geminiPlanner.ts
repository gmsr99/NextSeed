import type { Child, FamilyMethodology } from "./types";
import type { GeneratedPlanItem } from "./planGenerator";
import { DISCIPLINE_LABELS, DAY_LABELS, EXTRA_DISCIPLINES, EXTRA_DISCIPLINE_PRESCHOOL, EXTRA_SLOT, getAlignedPreSchoolSlots } from "./planGenerator";
import { GC_DISCIPLINE_LABELS } from "./gcConstants";
import { buildMethodologyContext } from "./methodologyContext";
import { callGemini } from "./geminiCall";
import { withAiLabels, aiLabel, restoreNames, AI_NAME_RULE } from "./aiPrivacy";
import { applyFamilyWeek, blockModes, splitMode, withMode, type BlockMode } from "./familyWeek";
import { assignFormats } from "./activityFormats";
import { preschoolGuidance } from "./methodologyRoles";
import { applyPortfolioHints, splitPortfolio, withPortfolio, DEFAULT_HINTS } from "./portfolioHints";
import { applyWeekRoutine, renumberEpisodes, type WeekRoutine } from "./familyRoutine";
import {
  activityMinutes, applyChildTime, childDailyMinutes, childTimeLimits, coreForChildTime, dropReadingDay,
  isOptionalSlot, keepOnShortDay, markOptional, type DailyMinutes,
} from "./essentialPlan";
import { fillMissing, joinBySlot, joinHasIssues, slotId, type AiActivity, type JoinReport } from "./planJoin";
import { assignManualTopics, followsTopic, offTopicSlots, topicPromptLines } from "./manualTopics";

const MODE_LABEL: Record<BlockMode, string> = {
  juntos: "EM CONJUNTO",
  adulto: "COM O ADULTO",
  sozinho: "SOZINHO",
};

// ─── Estrutura do horário (espelho do planGenerator.ts — só slots variáveis) ──

const PRIMARY_DAYS_SKELETON = [
  // Seg
  [
    { slot: "09:45-10:10", discipline: "language",   sort: 0 },
    { slot: "10:17-10:42", discipline: "math",       sort: 1 },
    { slot: "11:05-11:50", discipline: "world",      sort: 2 },
    { slot: "14:00-14:30", discipline: "english",    sort: 3 },
    { slot: "14:45-15:15", discipline: "reading",    sort: 4, episode: 1 },
  ],
  // Ter
  [
    { slot: "09:45-10:10", discipline: "math",       sort: 0 },
    { slot: "10:17-10:42", discipline: "language",   sort: 1 },
    { slot: "11:05-11:50", discipline: "world",      sort: 2 },
    { slot: "14:00-14:30", discipline: "expression", sort: 3 },
    { slot: "14:45-15:15", discipline: "reading",    sort: 4, episode: 2 },
  ],
  // Qua
  [
    { slot: "09:45-10:10", discipline: "language",   sort: 0 },
    { slot: "10:17-10:42", discipline: "math",       sort: 1 },
    { slot: "11:05-11:50", discipline: "project",    sort: 2 },
    { slot: "14:00-14:30", discipline: "expression", sort: 3 },
    { slot: "14:45-15:15", discipline: "reading",    sort: 4, episode: 3 },
  ],
  // Qui
  [
    { slot: "09:45-10:10", discipline: "math",       sort: 0 },
    { slot: "10:17-10:42", discipline: "language",   sort: 1 },
    { slot: "11:05-11:50", discipline: "world",      sort: 2 },
    { slot: "14:00-14:30", discipline: "project",    sort: 3 },
    { slot: "14:45-15:15", discipline: "reading",    sort: 4, episode: 4 },
  ],
];

const PRE_SCHOOL_SLOTS_4Y = [
  { slot: "09:30-10:00", discipline: "language",   sort: 0 },
  { slot: "10:00-10:30", discipline: "math",       sort: 1 },
  { slot: "10:45-11:15", discipline: "expression", sort: 2 },
  { slot: "14:30-15:00", discipline: "world",      sort: 3 },
];

// ─── Esqueleto para geração de IA ──────────────────────────────────────────────

interface SkeletonItem {
  child_id: string;
  child_name: string;
  school_year: string;
  day_of_week: number;
  time_slot: string;
  discipline: string;
  discipline_label: string;
  is_friday_world: boolean;
  sort_order: number;
  episode?: number;
  /** P-04: bloco a mais, só para quem escolheu 3 h por dia */
  extra?: boolean;
}

/** A semana usada no último esqueleto (para marcar os blocos opcionais no pedido) */
let essentialRoutine: WeekRoutine | null = null;
/** P-04: no último esqueleto, que blocos contam todos (crianças com tempo próprio) */
let essentialCore: ((i: { child_id?: string; day_of_week: number }) => boolean) | undefined;
/** P-04: os minutos por dia de cada criança no último esqueleto (só o número vai à IA) */
let essentialMinutes = new Map<string, DailyMinutes | null>();

function buildSkeleton(children: Child[], routine: WeekRoutine | null = null, weekStart: string | null = null): SkeletonItem[] {
  // P-04: o tempo de cada criança (blocos por dia, verão); sem escolha, como antes
  const limits = childTimeLimits(children, routine, weekStart);
  // P-18: a semana da família (dias sem estudo, dias curtos, sexta sem saída)
  // P-27: plano essencial (a leitura de terça sai; a tarde fica "se houver tempo")
  const skeleton = dropReadingDay(applyChildTime(applyWeekRoutine(buildFullSkeleton(children), routine, keepOnShortDay(limits)), limits), routine);
  renumberEpisodes(skeleton);
  essentialRoutine = routine;
  essentialCore = limits.size ? coreForChildTime(limits) : undefined;
  essentialMinutes = new Map(children.map((c) => [c.id, childDailyMinutes(c)]));
  return skeleton;
}

function buildFullSkeleton(children: Child[]): SkeletonItem[] {
  const skeleton: SkeletonItem[] = [];
  // Deteta família multi-nível
  const hasPrimaryChild = children.some(
    (c) => !c.school_year.toLowerCase().startsWith("pré"),
  );

  for (const child of children) {
    const isPreSchool = child.school_year.toLowerCase().startsWith("pré");
    const aligned = isPreSchool && hasPrimaryChild;

    if (!isPreSchool) {
      PRIMARY_DAYS_SKELETON.forEach((day, dayIdx) => {
        day.forEach((s) => {
          skeleton.push({
            child_id: child.id,
            child_name: child.name,
            school_year: child.school_year,
            day_of_week: dayIdx + 1,
            time_slot: s.slot,
            discipline: s.discipline,
            discipline_label: DISCIPLINE_LABELS[s.discipline] ?? s.discipline,
            is_friday_world: false,
            sort_order: s.sort,
            episode: (s as { episode?: number }).episode,
          });
        });
        skeleton.push({
          child_id: child.id, child_name: child.name, school_year: child.school_year,
          day_of_week: dayIdx + 1, time_slot: EXTRA_SLOT, discipline: EXTRA_DISCIPLINES[dayIdx],
          discipline_label: DISCIPLINE_LABELS[EXTRA_DISCIPLINES[dayIdx]] ?? EXTRA_DISCIPLINES[dayIdx],
          is_friday_world: false, sort_order: day.length, extra: true,
        });
      });
      // Sexta-feira — 3 blocos variáveis
      skeleton.push({
        child_id: child.id, child_name: child.name, school_year: child.school_year,
        day_of_week: 5, time_slot: "09:45-11:50", discipline: "world_visit",
        discipline_label: "Ver Mundo", is_friday_world: true, sort_order: 0,
      });
      skeleton.push({
        child_id: child.id, child_name: child.name, school_year: child.school_year,
        day_of_week: 5, time_slot: "14:00-14:30", discipline: "expression",
        discipline_label: "Registo da Visita", is_friday_world: false, sort_order: 1,
      });
      skeleton.push({
        child_id: child.id, child_name: child.name, school_year: child.school_year,
        day_of_week: 5, time_slot: "14:45-15:15", discipline: "world_visit",
        discipline_label: "Encerramento Reflexivo", is_friday_world: false, sort_order: 2,
      });
    } else {
      // Pré-escolar: alinhado com irmão do primário, ou horário independente
      const age = child.school_year.includes("3 anos") ? 3
                : child.school_year.includes("4 anos") ? 4
                : 5;

      for (let d = 0; d < 4; d++) {
        if (aligned) {
          // Slots alinhados: mesma hora do irmão primário, duração ajustada por idade
          getAlignedPreSchoolSlots(age, d).forEach((s, idx) => {
            skeleton.push({
              child_id: child.id, child_name: child.name, school_year: child.school_year,
              day_of_week: d + 1, time_slot: s.slot, discipline: s.discipline,
              discipline_label: DISCIPLINE_LABELS[s.discipline] ?? s.discipline,
              is_friday_world: false, sort_order: idx,
            });
          });
        } else {
          // Horário independente do pré-escolar (sem irmãos no primário)
          PRE_SCHOOL_SLOTS_4Y.forEach((s) => {
            skeleton.push({
              child_id: child.id, child_name: child.name, school_year: child.school_year,
              day_of_week: d + 1, time_slot: s.slot, discipline: s.discipline,
              discipline_label: DISCIPLINE_LABELS[s.discipline] ?? s.discipline,
              is_friday_world: false, sort_order: s.sort,
            });
          });
        }
        skeleton.push({
          child_id: child.id, child_name: child.name, school_year: child.school_year,
          day_of_week: d + 1, time_slot: EXTRA_SLOT, discipline: EXTRA_DISCIPLINE_PRESCHOOL,
          discipline_label: DISCIPLINE_LABELS[EXTRA_DISCIPLINE_PRESCHOOL], is_friday_world: false, sort_order: 4, extra: true,
        });
      }
      skeleton.push({
        child_id: child.id, child_name: child.name, school_year: child.school_year,
        day_of_week: 5, time_slot: "09:30-12:00", discipline: "world_visit",
        discipline_label: "Ver Mundo", is_friday_world: true, sort_order: 0,
      });
    }
  }
  return skeleton;
}

// ─── Construção do prompt ──────────────────────────────────────────────────────

function buildPrompt(
  children: Child[],
  skeleton: SkeletonItem[],
  childInterests: Record<string, string[]>,
  fridayActivity: string,
  weeklyReadingTheme: string,
  nexseedByYear: Record<string, Record<string, string[]>>,
  gcProgressByChild: Record<string, Record<string, string[]>>,
  gcAllByChild: Record<string, Record<string, string[]>>,
  weeklyContent: Record<string, Record<string, string>> = {},
  familyMethodologies: FamilyMethodology[] = [],
): string {
  const hasPrimary = children.some((c) => !c.school_year.toLowerCase().startsWith("pré"));
  const hasPreSchool = children.some((c) => c.school_year.toLowerCase().startsWith("pré"));
  const multiLevel = hasPrimary && hasPreSchool;

  const methodologySection = buildMethodologyContext(familyMethodologies, "atividades");
  // P-18: quantos episódios de leitura há nesta semana (depende dos dias de estudo)
  const episodes = skeleton.reduce((m, s) => Math.max(m, s.episode ?? 0), 0);
  const hasOutingThisWeek = skeleton.some((s) => s.is_friday_world);

  const childrenSection = children.map((c) => {
    const interests = (childInterests[c.id] || []).join(", ") || "livre";
    return `- **${c.name}** (${c.school_year}) | Interesses: ${interests} | Estilo: ${c.learning_preferences ?? "misto"} | Ritmo: ${c.learning_pace ?? "moderado"}`;
  }).join("\n");

  // Conteúdos GC activos (a aprender / em progresso) por criança — TRIANGULAÇÃO PRINCIPAL
  const gcLines = children.map((c) => {
    const disc = gcProgressByChild[c.id];
    if (!disc || Object.keys(disc).length === 0) return null;
    return `### ${c.name} (${c.school_year})\n${Object.entries(disc).map(([d, contents]) =>
      `  **${GC_DISCIPLINE_LABELS[d] ?? d}:**\n${contents.map((ct) => `    - ${ct}`).join("\n")}`
    ).join("\n")}`;
  }).filter(Boolean);
  const gcSection = gcLines.length > 0
    ? `\n## CONTEÚDOS GC EM FOCO (a aprender / em progresso — NÃO incluir já dominados)\nSão os conteúdos desta semana (do plano anual ou marcados pelo educador). As atividades devem trabalhar estes conteúdos de forma criativa, ligando-os aos interesses da criança.\nLinhas com [já domina]: servem só para saberes o nível da criança nessa disciplina. NÃO as voltes a ensinar; parte delas para ir um degrau acima.\nLinhas com [retomar]: não chegaram a ser dadas na semana anterior; trata-as como conteúdo desta semana, sem as tratar como atraso.\nLinhas com [rever]: a família marcou que precisa de mais. Cada uma é UMA revisão curta (cerca de 10 minutos), com um formato diferente do habitual (jogo, desafio oral, material concreto, desenho), nunca a lição inteira outra vez. O título dessa atividade começa por "Rever · " (ex.: "Rever · Dezenas e unidades com feijões"). Não juntes mais nenhuma revisão além destas.\nLinhas com [manual «…»]: a família segue esse manual. As atividades dessa disciplina acompanham a unidade e as páginas indicadas (refere-as na descrição, ex.: "Manual, pp. 24–27") com uma forma prática de as introduzir ou consolidar. NUNCA inventes nem reproduzas o texto ou os exercícios do manual. Se a linha disser «Lição seguinte», a família segue o livro pela ordem e tu não sabes qual é a lição: a atividade dessa disciplina chama-se "Lição seguinte do manual" e a descrição diz só como acompanhar (ler o enunciado em conjunto, fazer a lição, mostrar ao adulto), sem inventar o conteúdo. Linhas «Lição seguinte · <título>» são as lições previstas para a semana, pela ordem do índice: distribui-as pelos dias dessa disciplina, uma ou mais por dia, e usa o título só como contexto, sem inventar o conteúdo:\n${gcLines.join("\n\n")}\n`
    : "";

  // Contexto GC completo por criança (todos os não dominados) — para orientação geral
  const gcAllLines = children.map((c) => {
    const disc = gcAllByChild[c.id];
    if (!disc || Object.keys(disc).length === 0) return null;
    return `### ${c.name} (${c.school_year})\n${Object.entries(disc).map(([d, contents]) =>
      `  **${GC_DISCIPLINE_LABELS[d] ?? d}:** ${contents.length} conteúdos por explorar`
    ).join("\n")}`;
  }).filter(Boolean);
  const gcAllSection = gcAllLines.length > 0
    ? `\n## CURRÍCULO NACIONAL GC — CONTEÚDOS AINDA POR DOMINAR\n${gcAllLines.join("\n\n")}\n`
    : "";

  // Currículo NexSeed (objetivos próprios da família)
  const nexseedLines = children.map((c) => {
    const yr = nexseedByYear[c.school_year];
    if (!yr || Object.keys(yr).length === 0) return null;
    return `### ${c.name} (${c.school_year})\n${Object.entries(yr).map(([disc, objs]) =>
      `  **${DISCIPLINE_LABELS[disc] ?? disc}:**\n${objs.map((o) => `    - ${o}`).join("\n")}`
    ).join("\n")}`;
  }).filter(Boolean);
  const nexseedSection = nexseedLines.length > 0
    ? `\n## CURRÍCULO NEXSEED (metodologia própria da família — prioridade máxima)\n${nexseedLines.join("\n\n")}\n`
    : "";

  // P-10: com várias crianças, cada bloco leva o modo (calculado por nós, não pela IA)
  const modes = blockModes(skeleton);
  const hasModes = modes.some(Boolean);
  // P-06: formato de cada bloco atribuído pela app, a rodar ao longo da semana
  const formats = assignFormats(skeleton, modes.map((m) => m === "juntos"));
  const skeletonSection = skeleton.map((item, idx) => {
    const day = DAY_LABELS[item.day_of_week - 1];
    const ep = item.episode ? ` [Ep.${item.episode}/${episodes} — história contínua sobre o tema de leitura]` : "";
    const mode = modes[idx] ? ` | MODO: ${MODE_LABEL[modes[idx]!]}` : "";
    const format = formats[idx] ? ` | FORMATO: ${formats[idx]}` : "";
    // P-27: duração pela idade; a tarde é opcional
    const optional = isOptionalSlot(item, essentialRoutine, essentialCore);
    // P-04: com tempo próprio, os minutos de cada atividade vêm da escolha da família
    const minutes = item.is_friday_world || item.episode ? "" : optional ? " | SE HOUVER TEMPO" : ` | ~${activityMinutes(item.school_year, essentialMinutes.get(item.child_id) ?? null)} min`;
    // T-26: cada bloco leva um id e a chave da disciplina; a resposta junta-se por eles
    return `${idx + 1}. [${slotId(idx)}] ${item.child_name} | ${day} | ${item.time_slot} | ${item.discipline_label} (${item.discipline})${ep}${mode}${format}${minutes}`;
  }).join("\n");

  const familyWeekSection = hasModes
    ? `\n## SEMANA EM FAMÍLIA ⚡ (um adulto, várias crianças)
Há um só adulto para todas as crianças. Cada atividade tem um MODO e tens de o respeitar:
- **EM CONJUNTO**: as crianças fazem a MESMA atividade, à mesma hora. Usa exatamente o MESMO título para todas. Na descrição de cada criança, diz o que ELA faz nessa atividade, ao nível da sua idade e dos seus conteúdos (a mais velha pode ler, registar ou explicar; a mais nova observa, conta, desenha ou ajuda).
- **COM O ADULTO**: é aqui que o adulto ensina. Usa este bloco para introduzir o conteúdo novo ou o passo mais difícil.
- **SOZINHO**: a criança tem de conseguir fazer a atividade do princípio ao fim SEM ajuda, enquanto o adulto está com outra criança. Só prática de algo já introduzido, instruções que ela percebe sozinha, nada de conteúdo novo, nada que precise de supervisão (sem cozinha, tesouras afiadas, saídas). Para o pré-escolar: exploração livre e segura, ao lado do adulto.
Não escrevas o modo no título nem na descrição: a app acrescenta-o.\n`
    : "";

  // Conteúdos específicos que o educador quer trabalhar esta semana por disciplina
  const WEEKLY_CONTENT_DISC_LABELS: Record<string, string> = {
    language: "Português", math: "Matemática", world: "Estudo do Meio",
    english: "Inglês", expression: "Expressão Artística", project: "Projeto",
    // P-49: pré-escolar (OCEPE). O horário usa as chaves do irmão; diz-se onde entra cada área.
    personal_social: "Formação Pessoal e Social (pré-escolar: ao longo da semana, nas rotinas e nas atividades)",
    ec_oral: "Expressão e Comunicação · Linguagem Oral e Abordagem à Escrita (pré-escolar: nas atividades de linguagem e de leitura)",
    ec_math: "Expressão e Comunicação · Matemática (pré-escolar: nas atividades de matemática)",
    ec_arts: "Expressão e Comunicação · Educação Artística (pré-escolar: nas atividades de expressão)",
    ec_physical: "Expressão e Comunicação · Educação Física (pré-escolar: no movimento e nas saídas)",
    expression_communication: "Expressão e Comunicação (pré-escolar: nas atividades de linguagem, matemática e expressão)",
    world_knowledge: "Conhecimento do Mundo (pré-escolar: nas atividades de explorar o mundo)",
  };
  const weeklyContentLines = children.map((c) => {
    const content = weeklyContent[c.id];
    if (!content || Object.keys(content).length === 0) return null;
    const lines = Object.entries(content)
      .filter(([, v]) => v.trim())
      .map(([disc, v]) => `  - ${WEEKLY_CONTENT_DISC_LABELS[disc] ?? disc}: "${v.trim()}"`)
      .join("\n");
    if (!lines) return null;
    return `### ${c.name} (${c.school_year})\n${lines}`;
  }).filter(Boolean);
  const weeklyContentSection = weeklyContentLines.length > 0
    ? `\n## CONTEÚDOS A ENSINAR ESTA SEMANA ⚠️ PRIORIDADE MÁXIMA\nO educador especificou o que quer trabalhar. TODAS as atividades das disciplinas listadas DEVEM ensinar diretamente estes conteúdos. Os interesses apenas tematizam (ex: se conteúdo é "adição até 20" e interesse é "dinossauros" → conta dinossauros em somas).\n${weeklyContentLines.join("\n\n")}\n`
    : "";

  // P-31: a Ver Mundo pode ser em qualquer dia, de manhã, à tarde ou o dia todo, e mais de uma vez
  const DAY_NAMES = ["", "segunda", "terça", "quarta", "quinta", "sexta"];
  const vmDays = [...new Set(skeleton.filter((s) => s.is_friday_world).map((s) => s.day_of_week))].sort();
  const vmWhen = vmDays.map((d) => {
    const slot = skeleton.find((s) => s.is_friday_world && s.day_of_week === d)!.time_slot;
    const part = slot.slice(0, 5) >= "14:00" ? "à tarde" : skeleton.some((s) => s.day_of_week === d && !s.is_friday_world && s.discipline === "world_visit") || !skeleton.some((s) => s.day_of_week === d && !s.is_friday_world) ? "o dia todo" : "de manhã";
    return `${DAY_NAMES[d]} (${part})`;
  }).join(", ");
  const fridayBase = fridayActivity
    ? `Ver Mundo planeada pela família: "${fridayActivity}"${vmDays.length > 1 ? " (usa-a numa das saídas e sugere as outras)" : ""}`
    : "Ver Mundo: exploração livre, sugere algo concreto e local";
  // P-11: com várias crianças, o "Ver Mundo" é uma saída da família, não uma por criança
  const fridayNote = !hasOutingThisWeek
    ? "Esta família não inclui a saída \"Ver Mundo\" nesta semana. Não proponhas saídas nem visitas: todas as atividades são de estudo em casa."
    : `Esta semana há Ver Mundo à ${vmWhen}. ${vmDays.length > 1 ? "Cada saída é diferente das outras. " : ""}${fridayBase}${children.length > 1
      ? `\n**Cada "Ver Mundo" é UMA só saída para a família toda:** todas as crianças vão ao MESMO sítio, à mesma hora, com o MESMO título. Na descrição de cada criança, adapta o que ela faz lá à sua idade.`
      : ""}`;

  const readingBase = episodes === 0
    ? "Nesta semana não há blocos de leitura: não escrevas episódios."
    : weeklyReadingTheme
    ? `Tema semanal para Leitura e Portefólio: **"${weeklyReadingTheme}"** — os ${episodes} episódios (Ep.1 a Ep.${episodes}) devem ser capítulos sequenciais sobre este tema.`
    : `Leitura: usa o fio condutor da semana como tema da mini-série de ${episodes} episódios.`;
  const readingNote = hasModes
    ? `${readingBase}\n**UMA só história para a família:** no mesmo episódio, todas as crianças têm o MESMO título e o MESMO "episode_text", escrito para a mais nova conseguir acompanhar quando lido em voz alta. A "comprehension_question" é diferente para cada criança, adequada à sua idade.`
    : readingBase;

  const multiLevelNote = multiLevel
    ? `\n## FAMÍLIA MULTI-NÍVEL ⚡
Os horários do pré-escolar estão alinhados com o ensino primário: à mesma hora, os irmãos trabalham a mesma disciplina com conteúdos diferentes.
Na **descrição** das atividades do pré-escolar menciona (1 frase) como o adulto pode aproveitar a atividade do irmão mais velho como ponto de partida.`
    : "";

  // P-16: pré-escolar com linha condutora. As OCEPE não são um programa: dão
  // três áreas, e o tema da semana atravessa-as.
  const principal = [...familyMethodologies].sort((a, b) => a.priority - b.priority)[0]?.methodology?.slug;
  const preschoolSection = hasPreSchool
    ? `\n## PRÉ-ESCOLAR: UMA LINHA CONDUTORA
No pré-escolar não há programa a cumprir. O fio condutor da semana${hasPrimary ? " (o mesmo dos irmãos)" : ""} atravessa as três áreas das Orientações Curriculares:
- **Formação Pessoal e Social** (autonomia, cuidar de si e dos outros, regras do dia a dia);
- **Expressão e Comunicação** (linguagem oral e primeiras descobertas da escrita, matemática com objetos, artes, música, movimento);
- **Conhecimento do Mundo** (observar, perguntar, experimentar).
Ao longo da semana, cada área aparece pelo menos duas vezes, sempre a brincar e a mexer.
${preschoolGuidance(principal)}\n`
    : "";

  return `${methodologySection}És um especialista em educação e homeschooling português. Gera ${skeleton.length} atividades para um plano semanal NexSeed.

## CRIANÇAS
${childrenSection}
${AI_NAME_RULE}${multiLevelNote}${preschoolSection}${familyWeekSection}${weeklyContentSection}${nexseedSection}${gcSection}${gcAllSection}
## FIO CONDUTOR DA SEMANA
Antes de escreveres as atividades, escolhe UM tema ou pergunta para a semana, tirado dos conteúdos desta semana (de preferência de Estudo do Meio; ex.: "Como é que as plantas bebem?"). Esse fio condutor liga as disciplinas${children.length > 1 ? " e é o mesmo para todas as crianças" : ""}: a matemática conta, mede ou compara coisas do tema; o português lê e escreve sobre ele; a expressão representa-o. Não o forces onde não cabe (ex.: uma unidade de manual segue o manual).

## VER MUNDO (SAÍDAS)
${fridayNote}

## LEITURA E PORTEFÓLIO
${readingNote}

## ATIVIDADES A PREENCHER
${skeletonSection}

## REGRAS DE TRIANGULAÇÃO
1. **Prioridade**: Conteúdos desta semana (se existirem) → NexSeed → Conteúdos GC em foco → Conteúdos GC por dominar → interesses.
2. Os **interesses** são tempero, nunca o objetivo: usa-os em NO MÁXIMO uma em cada três atividades de cada criança (ex.: objetivo "contagem até 10" + interesse "dinossauros" → contar dinossauros por tipo). As restantes seguem o fio condutor da semana ou o dia a dia da casa.
3. **Conteúdos dominados** NÃO devem voltar a aparecer nas atividades.
4. **Leitura Ep.X/${episodes}**: cria ${episodes} episódios de uma história CONTÍNUA sobre o tema indicado. Cada episódio é CURTO e CONCRETO: 1 ou 2 parágrafos, no máximo 120 palavras no total, com personagens com nome, um lugar concreto e uma coisa que acontece (nada de resumos ou títulos soltos). Devolve a "description" como JSON string com este formato exacto (sem quebras de linha): {"episode_text":"[1-2 parágrafos curtos em português de Portugal, adequados à idade, continuação do episódio anterior]","comprehension_question":"[1 pergunta sobre o que aconteceu neste episódio]","discussion_prompt":"[1 pergunta aberta para pais e criança explorarem juntos]"}.
5. **Ver Mundo** (nos dias e horas do esqueleto): usa a atividade planeada ou sugere algo concreto ao ar livre, que caiba nessa parte do dia.
6. **Registo da Visita** (só nos dias de Ver Mundo o dia todo, 14:00-14:30): atividade criativa de recriação/registo do que foi vivido na manhã.
7. **Encerramento Reflexivo** (só nos dias de Ver Mundo o dia todo, 14:45-15:15): partilha emocional e síntese do dia.
8. **Pré-escolar**: atividades lúdicas, sensoriais e muito curtas (os minutos indicados, cerca de 10), sem escrita formal.
9. Títulos específicos e criativos, escritos para a própria criança ler no mapa da semana: começam por um verbo de ação e não usam termos do programa (ex.: "Contar golos com dezenas", não "Numeração: dezenas"). NUNCA genéricos. Máx. 8 palavras.
10. Descrições CURTAS: "Objetivo: …", depois máx. 2 frases diretas com passos concretos (ver regra 19), e no fim o "Para explicar: …" (regra 14).
11. **Materiais sem preparação**: máx. 4 itens que já existem em qualquer casa (papel, lápis, tesoura, cola, objetos da cozinha, coisas apanhadas na rua, os livros e manuais da criança). NUNCA peças fichas, cartões, tabuleiros, jogos ou imagens para imprimir, recortar ou fabricar antes da atividade. Se a atividade precisa de cartões ou de um registo, é a criança que os faz, como parte da atividade.
12. **FORMATO**: quando a atividade tem FORMATO indicado, usa esse formato (ex.: "manipulação de objetos" → a criança mexe em objetos; "conversa e narração oral" → não há escrita). Nunca transformes todas as atividades de uma disciplina no mesmo tipo de tarefa (ex.: "encontra as personagens principais" todos os dias).
13. **TEXTO INLINE — leitura+compreensão** (Português e Estudo do Meio): quando o formato é "leitura e compreensão", NUNCA escrevas "Lê um texto sobre X" nem deixes o educador à procura de um livro. Em vez disso:
    - No \`title\`: "Leitura: [tema em 4 palavras max]"
    - Na \`description\`: escreve um texto narrativo ou informativo curto (1 parágrafo, 4-6 frases simples, vocabulário adequado à idade da criança, em português de Portugal), seguido do separador " | " e de "Pergunta: [1 pergunta de compreensão concreta]".
    - Exemplo para 1º ano: "A Marta foi à quinta com o avô e viu muitos animais. O cavalo comia feno e a cabra saltava nas pedras. No fim, o avô ordenhou a vaca e Marta provou leite fresquinho. | Pergunta: Que animal comia feno?"
    - Exemplo para 3º ano: "Os polvos são animais marinhos com oito tentáculos e um cérebro surpreendente. Conseguem mudar de cor em menos de um segundo para se camuflar dos predadores. Alguns polvos usam conchas como casas portáteis. | Pergunta: Para que serve a mudança de cor no polvo?"
    - Neste caso a \`description\` pode ter mais de 2 frases — ignora a regra 10 apenas para este formato.
14. ${EXPLAIN_RULE}${hasModes ? " Nas atividades SOZINHO(A), o \"Para explicar\" é o que o adulto diz em 1 frase antes de a criança começar." : ""}
14b. ${GOAL_RULE}
15. **DIFICULDADE AO NÍVEL DA CRIANÇA**: parte sempre do passo mais simples do conteúdo e sobe um degrau de cada vez ao longo da semana. Com ritmo "Calmo" ou no 1.º ano, no máximo um passo novo por atividade e instruções de uma frase. Pré-escolar: sem leitura nem escrita formal.
16. **PORTEFÓLIO** (campo \`portfolio\`): para cada criança, escolhe 3 a 4 atividades da semana que deixam uma boa evidência para o portefólio (um texto, um desenho, uma construção, o registo de uma experiência ou de uma saída), de disciplinas DIFERENTES. Nessas, escreve em \`portfolio\` o que guardar, em 12 palavras no máximo (ex.: "Foto da maquete e a legenda escrita pela criança"). Em todas as outras atividades e nos episódios de leitura, \`portfolio\` fica "".

17. **DURAÇÃO (plano essencial)**: cada atividade tem de caber nos minutos indicados (~N min), que seguem o tempo de atenção da idade. É melhor uma atividade curta, prática e bem feita do que uma longa que fica a meio: um só objetivo, poucos passos, materiais à mão. As atividades marcadas SE HOUVER TEMPO são extras: curtas (10 a 15 minutos), leves e que se possam saltar sem perder o fio da semana.

19. ${SIMPLICITY_RULE}

18. **TEMA DA SEMANA** (campo \`theme\`): no PRIMEIRO objeto, escreve o fio condutor que escolheste, em 8 palavras no máximo (ex.: "Como é que as plantas bebem?"). Nos restantes, \`theme\` fica "".

## RESPOSTA
Devolve APENAS um JSON array com exatamente ${skeleton.length} objetos, um por atividade da lista, pela mesma ordem. Cada objeto leva em "slot" o id entre parênteses retos dessa atividade (ex.: "B1") e em "discipline" a chave entre parênteses dessa atividade (ex.: "math"). Não acrescentes objetos só com o tema: o tema vai no campo "theme" do primeiro.
[{"slot":"B1","discipline":"language","title":"...","description":"...","materials":["...","..."],"portfolio":"","theme":""}]`;
}

// ─── Chamada ao Gemini (via edge function autenticada) ──────────────────────────
// A chave Gemini vive apenas como secret do servidor. O prompt é construído aqui
// e enviado à edge function `generate-weekly-plan`, que faz o relay para o Gemini.

// Structured output: garante que a resposta é um array de atividades bem formado.
const PLAN_RESPONSE_SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      slot: { type: "STRING" },
      discipline: { type: "STRING" },
      title: { type: "STRING" },
      description: { type: "STRING" },
      materials: { type: "ARRAY", items: { type: "STRING" } },
      portfolio: { type: "STRING" },
      theme: { type: "STRING" },
    },
    required: ["slot", "discipline", "title", "description", "materials"],
    propertyOrdering: ["slot", "discipline", "title", "description", "materials", "portfolio", "theme"],
  },
};

/** P-36: a mesma regra de simplicidade no plano e na regeneração. */
// P-39 e P-45 (3 dez): a mãe precisa de saber para que serve a atividade e o
// que tem de ensinar. Uma comparação sozinha ("o g é escorregadio como uma
// gota") não ensina nada: primeiro a regra, com exemplos reais.
export const GOAL_RULE = `**OBJETIVO PRIMEIRO (P-39)**: a descrição começa por "Objetivo:" e o que a criança aprende ou pratica, em 6 a 12 palavras (ex.: "Objetivo: distinguir quando o g soa como j."). Só depois vêm os passos.`;
export const EXPLAIN_RULE = `**O QUE O ADULTO ENSINA (P-45)**: em TODAS as atividades (menos os episódios de leitura e a leitura com texto), a descrição acaba com uma frase que começa por "Para explicar:" e ENSINA ao adulto o conteúdo desta atividade: a regra ou o conceito concreto, dito como se diz a uma criança desta idade, com 2 ou 3 exemplos reais (palavras, números, objetos de casa). Máx. 2 frases. Uma comparação com o dia a dia só pode vir DEPOIS da regra, nunca em vez dela. Bom: "Para explicar: antes de e e i, o g soa como j (gelado, girafa); antes de a, o e u, soa como em gato (gato, gota, agulha). O j soa sempre igual (janela, jogo)." Mau (não ensina nada): "Para explicar: o som do g e do j pode ser escorregadio, como uma gota de água."`;

const SIMPLICITY_RULE = `**SIMPLICIDADE (P-36)**: as crianças são pequenas e a mãe tem pouco tempo. Cada atividade é UMA ação simples que a criança percebe numa frase e começa logo, sem preparação: no máximo 3 passos curtos, nunca uma cadeia de etapas (construir → etiquetar → escrever uma história é demais). As fichas do manual e do caderno já são o trabalho principal; as atividades da NexSeed são pequenas, práticas e intuitivas, para introduzir ou praticar de forma leve, e acabam dentro dos minutos indicados contando com arrumar. Teste antes de escreveres: "uma criança desta idade faz isto em N minutos, com um adulto cansado ao lado?" Se não, corta para metade. Exemplo a evitar: "constrói um cenário com peças, cola post-its com tipos de palavras em cada zona e escreve uma história com uma palavra de cada tipo por frase". Melhor: "Diz três palavras de ação sobre o teu brinquedo preferido e faz cada uma com o corpo."`;

// ─── Regeneração de UMA atividade do plano (FASE 3.2.1) ────────────────────────

const SINGLE_ACTIVITY_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    description: { type: "STRING" },
    materials: { type: "ARRAY", items: { type: "STRING" } },
  },
  required: ["title", "description", "materials"],
};

export async function regenerateActivity(
  child: Child,
  item: GeneratedPlanItem,
  interests: string[],
  familyMethodologies: FamilyMethodology[] = [],
): Promise<Pick<GeneratedPlanItem, "title" | "description" | "materials">> {
  const disciplineLabel = DISCIPLINE_LABELS[item.discipline] ?? item.discipline;
  const interestsStr = interests.join(", ") || "livre";
  const methodologySection = buildMethodologyContext(familyMethodologies, "atividades");
  // P-10: a atividade nova mantém o modo do bloco (em conjunto / com o adulto / sozinho)
  const { text: withoutHint, hint: oldHint } = splitPortfolio(item.description);
  const { mode, text: currentText } = splitMode(withoutHint);
  const modeRule =
    mode === "sozinho" ? "\n5. A criança faz esta atividade SOZINHA enquanto o adulto está com outra criança: só prática de algo já introduzido, instruções que ela percebe sem ajuda, nada que precise de supervisão."
    : mode === "adulto" ? "\n5. Esta atividade é feita COM O ADULTO: pode introduzir conteúdo novo."
    : mode === "juntos" ? "\n5. Esta atividade é feita EM CONJUNTO com os irmãos, de idades diferentes: tem de funcionar para várias idades ao mesmo tempo. Descreve o que esta criança faz."
    : "";

  const prompt = `${methodologySection}És um especialista em educação e homeschooling português. Substitui UMA atividade de um plano semanal NexSeed por uma alternativa DIFERENTE.

## CRIANÇA
- ${aiLabel(child.name, 0)} (${child.school_year}) | Interesses: ${interestsStr} | Estilo: ${child.learning_preferences ?? "misto"} | Ritmo: ${child.learning_pace ?? "moderado"}

## ATIVIDADE A SUBSTITUIR
- ${DAY_LABELS[item.day_of_week - 1]} | ${item.time_slot} | ${disciplineLabel}
- Título atual: "${item.title}"
- Descrição atual: "${currentText}"

## REGRAS
1. Mantém a disciplina (${disciplineLabel}); muda o FORMATO da atividade — se era jogo propõe escrita, observação, experiência, construção… nunca uma variação da mesma.
1b. Duração: cabe em cerca de ${activityMinutes(child.school_year, childDailyMinutes(child))} minutos, contando com arrumar. ${SIMPLICITY_RULE}
2. Usa os interesses apenas para tematizar, nunca como objetivo.
3. Título específico e criativo, máx. 8 palavras. Descrição CURTA: "Objetivo: …", depois máx. 2 frases diretas com passos concretos, e no fim "Para explicar: …". Materiais: máx. 4 itens que já existem em casa; nada para imprimir, recortar ou fabricar antes.
3b. ${GOAL_RULE}
3c. ${EXPLAIN_RULE}
4. Se optares por leitura+compreensão (Português/Estudo do Meio): escreve o próprio texto na descrição (1 parágrafo, 4-6 frases adequadas à idade, português de Portugal), seguido de " | Pergunta: [1 pergunta de compreensão concreta]" — só neste formato podes ignorar o limite de 2 frases.${modeRule}

${AI_NAME_RULE}
## RESPOSTA
Devolve APENAS um objeto JSON: {"title":"...","description":"...","materials":["...","..."]}`;

  // P-37: as falhas do Gemini (limite, serviço ocupado) chegam já explicadas
  // por callGemini, que espera e tenta outra vez quando vale a pena.
  let lastError = "erro desconhecido";
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await callGemini({ prompt, responseSchema: SINGLE_ACTIVITY_SCHEMA, temperature: 1.0 });

    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed.title === "string" && typeof parsed.description === "string") {
        const names = [child.name];
        return {
          title: restoreNames(parsed.title, names),
          // Se era uma sugestão de portefólio, a atividade nova também é (com a dica genérica da disciplina)
          description: withPortfolio(
            withMode(restoreNames(parsed.description, names), mode),
            oldHint ? DEFAULT_HINTS[item.discipline] ?? "Guardar o trabalho ou tirar uma foto" : "",
          ),
          materials: Array.isArray(parsed.materials)
            ? parsed.materials.map((m: string) => restoreNames(String(m), names))
            : [],
        };
      }
      lastError = "resposta sem os campos esperados";
    } catch {
      lastError = "JSON inválido";
    }
  }
  throw new Error(`A atividade nova veio incompleta (${lastError}). Tentem outra vez.`);
}

let lastWeekTheme = "";
/** Fio condutor da última geração (vazio se a IA não o devolveu). */
export function getLastWeekTheme(): string {
  return lastWeekTheme;
}

export async function generateWithGemini(
  children: Child[],
  childInterests: Record<string, string[]>,
  fridayActivity: string,
  weeklyReadingTheme = "",
  nexseedByYear: Record<string, Record<string, string[]>> = {},
  gcProgressByChild: Record<string, Record<string, string[]>> = {},
  gcAllByChild: Record<string, Record<string, string[]>> = {},
  weeklyContent: Record<string, Record<string, string>> = {},
  familyMethodologies: FamilyMethodology[] = [],
  /** P-18: a semana da família; null = semana de sempre */
  routine: WeekRoutine | null = null,
  /** I-58: segunda-feira da semana, para o servidor contar a geração do plano */
  weekStart: string | null = null,
): Promise<GeneratedPlanItem[]> {
  // O modelo recebe pseudónimos em vez de nomes (P-03). Os ids mantêm-se.
  const aiChildren = withAiLabels(children);
  const realNames = children.map((c) => c.name);
  const skeleton = buildSkeleton(aiChildren, routine, weekStart);
  if (skeleton.length === 0) throw new Error("A vossa semana não tem dias de estudo. Ajustem em \"A nossa semana\".");
  // P-54: nas disciplinas com manual, cada bloco segue o tema do índice dessa semana, pela ordem
  const manualTopics = assignManualTopics(skeleton, gcProgressByChild);
  const topicLines = topicPromptLines(manualTopics, slotId);
  const prompt = buildPrompt(aiChildren, skeleton, childInterests, fridayActivity, weeklyReadingTheme, nexseedByYear, gcProgressByChild, gcAllByChild, weeklyContent, familyMethodologies)
    + (topicLines.length ? `\n\n## TEMA DO MANUAL EM CADA BLOCO (P-54)\nNestes blocos a família segue o manual. A atividade nasce desse tema, pela ordem do índice, e o título diz o tema por palavras simples. Quando há páginas, a ficha ou o exercício do manual é a página indicada e a descrição diz "página N" (ex.: "No manual, página 34."). NUNCA inventes nem copies o texto ou os exercícios do manual; a atividade é uma forma prática e curta de introduzir ou praticar o tema:\n${topicLines.join("\n")}\n` : "");

  // Até 2 tentativas para respostas mal formadas; os limites do Gemini tratam-se em callGemini.
  let aiContent: AiActivity[] | null = null;
  let lastError = "erro desconhecido";

  for (let attempt = 0; attempt < 2; attempt++) {
    // Só a 1.ª tentativa conta como geração do plano (a 2.ª é por resposta mal formada)
    const meta = attempt === 0 && weekStart ? { purpose: "plano" as const, week_start: weekStart } : {};
    const raw: string = (await callGemini({ prompt, responseSchema: PLAN_RESPONSE_SCHEMA, ...meta })) || "[]";
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) { aiContent = parsed; break; }
      lastError = "a resposta não é um array";
    } catch {
      lastError = `JSON inválido: ${raw.slice(0, 120)}`;
    }
  }

  if (!aiContent) {
    throw new Error(`Falha ao gerar o plano: ${lastError}`);
  }

  // T-26: junta pelo id do bloco (nunca pela posição); o que falta ou veio
  // trocado pede-se outra vez, só esses blocos
  const first = joinBySlot(skeleton, aiContent);
  const report = first.report;
  let joined = first.joined;
  let pedidasDeNovo = 0;
  if (report.em_falta > 0) {
    const missing = joined.map((j, i) => (j ? null : slotId(i))).filter((id): id is string => !!id);
    pedidasDeNovo = missing.length;
    try {
      const raw = (await callGemini({
        prompt: `${prompt}\n\n## SÓ ESTAS ATIVIDADES\nDevolve APENAS as atividades com estes ids (${missing.length}), cada uma com o seu "slot" e a sua "discipline": ${missing.join(", ")}.`,
        responseSchema: PLAN_RESPONSE_SCHEMA,
      })) || "[]";
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) joined = fillMissing(skeleton, joined, parsed).joined;
    } catch {
      // sem a 2.ª resposta, esses blocos ficam com o nome da disciplina (como antes)
    }
  }
  // P-54: confirmar que cada bloco com manual segue o seu tema; os que fugiram pedem-se outra vez, só esses
  const fora = offTopicSlots(joined, manualTopics);
  let foraNoFim = fora.length;
  if (fora.length > 0) {
    const ids = fora.map(slotId);
    try {
      const raw = (await callGemini({
        prompt: `${prompt}\n\n## SÓ ESTAS ATIVIDADES, NO TEMA DO MANUAL\nAs atividades destes blocos fugiram ao tema do manual. Devolve APENAS estas (${ids.length}), cada uma com o seu "slot" e a sua "discipline", a trabalhar exatamente o tema (e a página) indicados para esse bloco: ${ids.join(", ")}.`,
        responseSchema: PLAN_RESPONSE_SCHEMA,
      })) || "[]";
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const blank = joined.map((j, i) => (fora.includes(i) ? null : j));
        const again = fillMissing(skeleton, blank, parsed).joined;
        joined = joined.map((j, i) => {
          if (!fora.includes(i) || !again[i]) return j;
          // fica a nova se seguir o tema; se nenhuma seguir, fica a nova na mesma (foi pedida com o tema)
          return again[i];
        });
        foraNoFim = fora.filter((i) => joined[i] && !followsTopic(joined[i]!, manualTopics.get(i)!)).length;
      }
    } catch {
      // sem a 2.ª resposta, ficam as primeiras
    }
  }
  lastJoinReport = { ...report, pedidas_de_novo: pedidasDeNovo, em_falta_no_fim: joined.filter((j) => !j).length,
    manual_blocos: manualTopics.size, manual_fora_do_tema: fora.length, manual_fora_no_fim: foraNoFim };
  if (joinHasIssues(report) || fora.length > 0) {
    // Só contagens: nada de nomes, títulos ou textos
    console.warn("[T-26] resposta da IA corrigida ao juntar ao horário", lastJoinReport);
  }

  const text = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
  // R-10: 3 a 4 sugestões de portefólio por criança (as da IA, completadas pela app)
  // Tema da semana escolhido pela IA (fica acessível a quem chamou, sem mudar o tipo devolvido)
  lastWeekTheme = restoreNames(text(aiContent.find((c) => text(c?.theme).trim())?.theme), realNames).trim().slice(0, 90);
  const hints = joined.map((a) => restoreNames(text(a?.portfolio), realNames));
  return markOptional(applyPortfolioHints(applyFamilyWeek(unifyFamilyOuting(skeleton.map((s, idx) => {
    const a = joined[idx];
    return {
      child_id: s.child_id,
      day_of_week: s.day_of_week,
      time_slot: s.time_slot,
      discipline: s.discipline,
      title: restoreNames(text(a?.title).trim() || s.discipline_label, realNames),
      description: restoreNames(text(a?.description), realNames),
      materials: (Array.isArray(a?.materials) ? a!.materials as unknown[] : []).map((m) => restoreNames(String(m), realNames)),
      is_friday_world: s.is_friday_world,
      sort_order: s.sort_order,
    };
  }))), hints), routine, essentialCore);
}

export type PlanJoinReport = JoinReport & {
  pedidas_de_novo: number; em_falta_no_fim: number;
  /** P-54: blocos com tema do manual, quantos fugiram ao tema e quantos continuavam fora depois de repetir */
  manual_blocos?: number; manual_fora_do_tema?: number; manual_fora_no_fim?: number;
};
let lastJoinReport: PlanJoinReport | null = null;
/** T-26: como correu a junção da última geração (só contagens). */
export function getLastJoinReport(): PlanJoinReport | null {
  return lastJoinReport;
}

/**
 * Garante que cada saída "Ver Mundo" é a mesma para todas as crianças
 * (backlog P-11; P-31: em qualquer dia): em cada dia, o título (o destino)
 * passa a ser o da primeira criança; a descrição de cada uma mantém-se.
 */
export function unifyFamilyOuting<T extends { day_of_week: number; is_friday_world: boolean; title: string }>(
  items: T[],
): T[] {
  const sharedByDay = new Map<number, string>();
  for (const i of items) if (i.is_friday_world && !sharedByDay.has(i.day_of_week)) sharedByDay.set(i.day_of_week, i.title);
  return items.map((i) => (i.is_friday_world ? { ...i, title: sharedByDay.get(i.day_of_week)! } : i));
}
