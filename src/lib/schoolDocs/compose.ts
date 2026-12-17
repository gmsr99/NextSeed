// R-19 · Compõe os rascunhos do relatório do período e do projeto educativo a
// partir do que a família já registou na app. Funções puras (testáveis), sem
// IA: o texto é um ponto de partida que a família revê e reescreve.
//
// Registo do texto (aprendido no 1.º relatório real, dez 2026):
// - terceira pessoa ("O C1 concluiu…"), nunca "nós trabalhámos" nem tom de
//   conversa ("passa lá o dia"); nem formal de ofício, nem coloquial;
// - cada área: o que foi feito (manual, unidades) → o que se viu na vida real
//   (notas do portefólio) → caixa das Aprendizagens Essenciais;
// - atividades regulares fora de casa (desporto, música, ateliers) entram em
//   Expressões; grupos e encontros com outras crianças em Socialização;
// - as dificuldades dizem-se com serenidade e com o que se vai fazer a seguir;
// - o relatório é assinado na data de fim do período.
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import type { ManualEntry } from "@/lib/manualIndex";
import {
  REPORT_AREAS, type AreaEvidence, type AreaKey, type PhotoCandidate, type ProjectDraft, type ReportDraft,
  type ReportTextKey, type SchoolSheet, CIDADANIA_DIMENSOES,
} from "./types";

// ── Entradas (formas mínimas, para não depender das linhas completas da BD) ──

export interface ChildIn {
  name: string;
  birth_date: string | null;
  school_year: string;
  interests?: string[] | null;
  learning_preferences?: string | null;
  learning_pace?: string | null;
}
export interface ActivityIn {
  id: string;
  title: string;
  description: string | null;
  discipline: string | null;
  extra_disciplines?: string[] | null;
  activity_date: string;
  photos?: string[] | null;
}
export interface MilestoneIn { date: string; title: string; description: string | null; category: string }
export interface ContentIn { id: string; discipline: string; domain: string; content: string }
export interface ProgressIn { content_id: string; status: string; taught_on: string | null; updated_at: string }
export interface ManualIn { discipline: string; title: string; entries: ManualEntry[] }
export interface ExtraIn { name: string; type: string | null; location: string | null; day_of_week: number | null }

export interface ReportInput {
  child: ChildIn;
  activities: ActivityIn[];
  milestones: MilestoneIn[];
  contents: ContentIn[];
  progress: ProgressIn[];
  manuals: ManualIn[];
  extras: ExtraIn[];
  methodologies: string[];
  periodLabel: string;
  startDate: string;
  endDate: string;
}

// ── Utilitários ─────────────────────────────────────────────────────────────

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** "1º ano" → "1.º ano do 1.º Ciclo do Ensino Básico" */
export function schoolYearLong(year: string): string {
  const m = year.match(/(\d)/);
  if (!m) return year;
  const n = Number(m[1]);
  const ciclo = n <= 4 ? "1.º Ciclo" : n <= 6 ? "2.º Ciclo" : n <= 9 ? "3.º Ciclo" : "Ensino Secundário";
  return n <= 9 ? `${n}.º ano do ${ciclo} do Ensino Básico` : `${n}.º ano do ${ciclo}`;
}

/** "1º ano" → "1.º ano" */
export function schoolYearShort(year: string): string {
  const m = year.match(/(\d+)/);
  return m ? `${m[1]}.º ano` : year;
}

export function ageOn(birth: string | null, on: string): number | null {
  if (!birth) return null;
  const b = parseISO(birth);
  const d = parseISO(on);
  let age = d.getFullYear() - b.getFullYear();
  if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) age--;
  return age;
}

export function academicYearOf(date: string): string {
  const y = Number(date.slice(0, 4));
  const m = Number(date.slice(5, 7));
  const base = m >= 9 ? y : y - 1;
  return `${base}/${base + 1}`;
}

export function fmtDate(d: string): string {
  return format(parseISO(d.slice(0, 10)), "d 'de' MMMM", { locale: pt });
}

/** Legenda de foto: "Título, 4 de dezembro" (sem o ano, que já está na capa). */
export function photoCaption(title: string, date: string): string {
  return `${title.trim()}, ${format(parseISO(date), "d 'de' MMMM", { locale: pt })}`;
}

const EXPRESSIVE_TYPES = ["desporto", "musica", "música", "arte", "artes", "atelier", "danca", "dança", "teatro"];
export function isExpressiveExtra(e: ExtraIn): boolean {
  return EXPRESSIVE_TYPES.includes((e.type ?? "").toLowerCase());
}

export function fmtDateLong(d: string): string {
  return format(parseISO(d.slice(0, 10)), "d 'de' MMMM 'de' yyyy", { locale: pt });
}

function sentence(s: string): string {
  const t = s.trim().replace(/\s+/g, " ");
  if (!t) return "";
  const cap = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?…»"]$/.test(cap) ? cap : `${cap}.`;
}

function lowerFirst(s: string): string {
  const t = s.trim();
  // Mantém siglas e nomes próprios em maiúsculas (ex.: "EU", "Portugal")
  if (/^[A-ZÀ-Ý]{2,}/.test(t)) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}

export function joinList(items: string[]): string {
  const xs = items.filter(Boolean);
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`;
}

/** Marca de texto por preencher: entre parênteses retos. */
export const TODO_RE = /\[[^\]]+\]/;
export function hasTodo(s: string): boolean {
  return TODO_RE.test(s);
}

// ── Mapeamentos ─────────────────────────────────────────────────────────────

/** Disciplina de uma atividade (chaves do plano) → área do relatório. */
const ACTIVITY_TO_AREA: Record<string, AreaKey | "projetos"> = {
  language: "portugues",
  reading: "portugues",
  math: "matematica",
  world: "estudo_do_meio",
  world_visit: "projetos",
  english: "ingles",
  expression: "expressoes",
  project: "projetos",
  practical_life: "cidadania",
  financinhas: "cidadania",
};

/** Disciplina do currículo / manuais → área do relatório. */
const GC_TO_AREA: Record<string, AreaKey> = {
  portugues: "portugues",
  matematica: "matematica",
  estudo_do_meio: "estudo_do_meio",
  ingles: "ingles",
  artes_visuais: "expressoes",
  formacao_pessoal_social: "cidadania",
};

export function activityAreas(a: ActivityIn): (AreaKey | "projetos")[] {
  const keys = [a.discipline, ...(a.extra_disciplines ?? [])].filter(Boolean) as string[];
  const out = new Set<AreaKey | "projetos">();
  for (const k of keys) {
    const area = ACTIVITY_TO_AREA[k] ?? GC_TO_AREA[k];
    if (area) out.add(area);
  }
  return [...out];
}

function inRange(d: string | null | undefined, start: string, end: string): boolean {
  if (!d) return false;
  const day = d.slice(0, 10);
  return day >= start && day <= end;
}

// ── Provas por área (Aprendizagens Essenciais e manuais) ────────────────────

export function areaEvidence(input: Pick<ReportInput, "contents" | "progress" | "manuals" | "startDate" | "endDate">): Record<AreaKey, AreaEvidence> {
  const out = Object.fromEntries(REPORT_AREAS.map((a) => [a.key, { aprendizagens: [], manuais: [] }])) as unknown as Record<AreaKey, AreaEvidence>;
  const byId = new Map(input.contents.map((c) => [c.id, c]));
  const seen = new Set<string>();
  for (const p of input.progress) {
    if (p.status !== "em_progresso" && p.status !== "dominado") continue;
    if (!inRange(p.taught_on ?? p.updated_at, input.startDate, input.endDate)) continue;
    const c = byId.get(p.content_id);
    if (!c) continue;
    const area = GC_TO_AREA[c.discipline];
    if (!area) continue;
    const key = `${area}|${c.content.trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out[area].aprendizagens.push({ text: c.content.trim(), consolidated: p.status === "dominado" });
  }
  for (const m of input.manuals) {
    const area = GC_TO_AREA[m.discipline];
    if (!area) continue;
    const units = m.entries.filter((e) => !e.next);
    const done = units.filter((e) => e.done).map((e) => e.title);
    const current = units.find((e) => e.current || (e.from && !e.done));
    let line = `Manual «${m.title}»`;
    const parts: string[] = [];
    if (done.length > 0 && done.length <= 5) parts.push(`já trabalhado: ${joinList(done)}`);
    else if (done.length > 5) parts.push(`${done.length} de ${units.length} unidades já trabalhadas (a última: ${done[done.length - 1]})`);
    if (current) parts.push(`em curso: ${current.title}`);
    if (parts.length) line += `: ${parts.join("; ")}`;
    out[area].manuais.push(line);
  }
  return out;
}

// ── Fotografias candidatas ──────────────────────────────────────────────────

/**
 * R-19 fase b: o caminho da foto no bucket privado, a partir do endereço
 * assinado (…/activity-photos/<caminho>?token=…). É isto que se guarda na
 * conta, nunca a imagem nem o endereço. Null se não for uma foto do bucket.
 */
export function photoPath(url: string): string | null {
  const marker = "/activity-photos/";
  const i = url.indexOf(marker);
  if (i === -1) return null;
  const raw = url.slice(i + marker.length).split(/[?#]/)[0];
  try { return decodeURIComponent(raw) || null; } catch { return raw || null; }
}

/**
 * As escolhas antigas guardavam "<atividade>:<índice>". Passam a caminho,
 * para a conta só ter caminhos. Devolve null se não houver nada a mudar.
 */
export function upgradePhotoRefs<T extends { selectedPhotos: string[]; coverPhoto: string | null }>(draft: T, candidates: PhotoCandidate[]): T | null {
  const byLegacy = new Map(candidates.filter((c) => c.legacyId && c.legacyId !== c.id).map((c) => [c.legacyId!, c.id]));
  if (!byLegacy.size) return null;
  const up = (id: string) => byLegacy.get(id) ?? id;
  const selected = [...new Set(draft.selectedPhotos.map(up))];
  const cover = draft.coverPhoto ? up(draft.coverPhoto) : null;
  if (selected.join("|") === draft.selectedPhotos.join("|") && cover === draft.coverPhoto) return null;
  return { ...draft, selectedPhotos: selected, coverPhoto: cover };
}

export function photoCandidates(activities: ActivityIn[], start: string, end: string): PhotoCandidate[] {
  const out: PhotoCandidate[] = [];
  for (const a of activities) {
    if (!inRange(a.activity_date, start, end)) continue;
    const area = activityAreas(a)[0];
    if (!area) continue;
    (a.photos ?? []).forEach((url, i) => {
      const legacyId = `${a.id}:${i}`;
      out.push({ id: photoPath(url) ?? legacyId, legacyId, url, caption: photoCaption(a.title, a.activity_date), date: a.activity_date, area });
    });
  }
  return out.sort((x, y) => x.date.localeCompare(y.date));
}

// ── Rascunho do relatório ───────────────────────────────────────────────────

const MAX_NOTES_PER_AREA = 8;

function notesParagraphs(acts: ActivityIn[]): string[] {
  return acts
    .filter((a) => (a.description ?? "").trim().length > 0)
    .slice(0, MAX_NOTES_PER_AREA)
    .map((a) => `${sentence(a.title)} ${sentence(a.description ?? "")}`.trim());
}

function domainsOf(ev: AreaEvidence, contents: ContentIn[], area: AreaKey): string[] {
  // Usa o texto das aprendizagens para chegar aos domínios (mais legíveis numa frase)
  const texts = new Set(ev.aprendizagens.map((a) => a.text));
  const domains: string[] = [];
  for (const c of contents) {
    if (GC_TO_AREA[c.discipline] !== area || !texts.has(c.content.trim())) continue;
    const d = lowerFirst(c.domain);
    if (!domains.includes(d)) domains.push(d);
  }
  return domains.slice(0, 5);
}

export function composeReport(input: ReportInput, sheet: SchoolSheet): ReportDraft {
  const name = firstName(sheet.studentFullName || input.child.name);
  const ano = schoolYearShort(input.child.school_year);
  const acts = input.activities
    .filter((a) => inRange(a.activity_date, input.startDate, input.endDate))
    .sort((a, b) => a.activity_date.localeCompare(b.activity_date));
  const miles = input.milestones.filter((m) => inRange(m.date, input.startDate, input.endDate));
  const ev = areaEvidence(input);

  const byArea = (k: AreaKey | "projetos") => acts.filter((a) => activityAreas(a).includes(k));

  const areas = {} as Record<AreaKey, string>;
  for (const { key, label } of REPORT_AREAS) {
    const paras: string[] = [];
    const manual = input.manuals.find((m) => GC_TO_AREA[m.discipline] === key);
    const domains = domainsOf(ev[key], input.contents, key);
    let intro = `Em ${label}, ${name} trabalhou as Aprendizagens Essenciais do ${ano}`;
    intro += manual ? `, com o apoio do manual «${manual.title}».` : ".";
    if (domains.length) intro += ` O período incidiu sobretudo em ${joinList(domains)}.`;
    if (key === "cidadania") {
      intro = `Em Cidadania e Desenvolvimento, o trabalho deste período tocou as dimensões [escolhe: ${CIDADANIA_DIMENSOES.slice(0, 4).join(", ")}…], através de situações reais do dia a dia.`;
    }
    paras.push(intro);
    const notes = notesParagraphs(byArea(key));
    if (notes.length) paras.push(...notes);
    if (key === "expressoes") {
      const exp = input.extras.filter(isExpressiveExtra);
      if (exp.length) paras.push(`Fora de casa, ${name} frequenta regularmente ${joinList(exp.map((e) => (e.location ? `${e.name} (${e.location})` : e.name)))}. [Descreve o que faz em cada uma e o que se nota de evolução.]`);
    }
    paras.push(`[O que ${name} já faz com autonomia em ${label}, o que mais o(a) motivou e onde precisa de mais tempo. Escreve na terceira pessoa, em tom de relatório.]`);
    areas[key] = paras.join("\n\n");
  }

  const projActs = byArea("projetos");
  const projMiles = miles.filter((m) => m.category === "projeto" || m.category === "acontecimento");
  const projParas = [
    ...projActs.filter((a) => a.description).slice(0, MAX_NOTES_PER_AREA).map((a) => `${sentence(a.title)} (${fmtDate(a.activity_date)}). ${sentence(a.description ?? "")}`),
    ...projMiles.map((m) => `${sentence(m.title)} (${fmtDate(m.date)}). ${sentence(m.description ?? "")}`.trim()),
  ];
  const visits = projActs.filter((a) => !a.description).map((a) => a.title);
  if (visits.length) projParas.push(`Outras experiências do período: ${joinList(visits)}.`);

  const extrasNames = input.extras.filter((e) => !isExpressiveExtra(e)).map((e) => (e.location ? `${e.name} (${e.location})` : e.name));
  const socialMiles = miles.filter((m) => m.category === "social");
  const devMiles = miles.filter((m) => ["aprendizagem", "cognitivo", "linguagem", "motor", "geral"].includes(m.category));

  const inProgress = Object.entries(ev).flatMap(([, e]) => e.aprendizagens.filter((a) => !a.consolidated).map((a) => a.text));
  const areasCount = REPORT_AREAS.filter(({ key }) => byArea(key).length > 0).length;

  const texts: Record<ReportTextKey, string> = {
    introducao: [
      `O presente relatório descreve o percurso educativo de ${name} ao longo do ${input.periodLabel.toLowerCase()}, em regime de ensino doméstico, e acompanha o portefólio entregue à escola. Para cada área indicamos as Aprendizagens Essenciais do ${ano} que foram trabalhadas e as evidências que as sustentam.`,
      `O período organizou-se em torno de duas linhas: de manhã, o estudo estruturado com os manuais e cadernos de fichas; à tarde, projetos ligados aos interesses de ${name}, saídas e atividades com outras crianças. [Ajusta à vossa rotina e diz qual foi o fio condutor do período.]`,
    ].join("\n\n"),
    projetos: projParas.length
      ? projParas.join("\n\n")
      : `[Conta aqui os projetos, visitas e experiências reais deste período e o que ${name} aprendeu com eles.]`,
    socializacao: [
      extrasNames.length ? `${name} participa regularmente em ${joinList(extrasNames)}, onde convive com outras crianças e adultos.` : "",
      ...socialMiles.map((m) => `${sentence(m.title)} ${sentence(m.description ?? "")}`.trim()),
      `[Grupos de ensino doméstico, oficinas, bibliotecas, visitas: com quem ${name} conviveu, o que fizeram e que relações se criaram.]`,
    ].filter(Boolean).join("\n\n"),
    metodologias: [
      `O processo educativo articula o estudo estruturado com aprendizagens em contexto real${input.methodologies.length ? `, inspirado em ${joinList(input.methodologies)}` : ""}.`,
      input.manuals.length ? `Recursos principais: ${joinList(input.manuals.map((m) => `«${m.title}»`))}, livros, fichas adaptadas aos interesses de ${name}, jogos e projetos.` : "",
      `[Como é a rotina habitual? Por exemplo: manhã para aprendizagens formais, tarde para projetos e atividades práticas.]`,
    ].filter(Boolean).join("\n\n"),
    avaliacao: [
      `Neste período registámos ${acts.length} atividade${acts.length === 1 ? "" : "s"} no portefólio${areasCount ? `, em ${areasCount} área${areasCount === 1 ? "" : "s"} do currículo` : ""}.`,
      ...devMiles.map((m) => `${sentence(m.title)} ${sentence(m.description ?? "")}`.trim()),
      `[Visão global do período: como evoluiu ${name} em autonomia, curiosidade, responsabilidade e confiança. Destaca um ou dois aspetos concretos.]`,
    ].join("\n\n"),
    proximos: [
      inProgress.length ? `No próximo período vamos consolidar: ${joinList(inProgress.slice(0, 6).map(lowerFirst))}.` : "",
      `[Há alguma dificuldade a registar? Se não houver, escreve: "Não se registam dificuldades significativas neste período."]`,
    ].filter(Boolean).join("\n\n"),
    conclusao: `O percurso de ${name} ao longo deste período revela um desenvolvimento alinhado com as Aprendizagens Essenciais do ${ano}. [Termina com o que, para vocês, foi mais importante neste período.]`,
  };

  return {
    periodLabel: input.periodLabel,
    startDate: input.startDate,
    endDate: input.endDate,
    texts,
    areas,
    hiddenAreas: hideByDefault(input, byArea("ingles").length, ev.ingles),
    includePhotos: false,
    selectedPhotos: [],
    coverPhoto: null,
    showEvidence: true,
  };
}

/** Inglês só é disciplina a partir do 3.º ano: antes, sem registos, começa escondido. */
function hideByDefault(input: ReportInput, englishActs: number, ev: AreaEvidence): AreaKey[] {
  const n = Number(input.child.school_year.match(/\d/)?.[0] ?? 0);
  return n < 3 && englishActs === 0 && ev.aprendizagens.length === 0 && ev.manuais.length === 0 ? ["ingles"] : [];
}

// ── Rascunho do projeto educativo ───────────────────────────────────────────

export interface ProjectInput {
  child: ChildIn;
  manuals: ManualIn[];
  extras: ExtraIn[];
  methodologies: string[];
  anoLetivo: string;
}

const DAY_NAMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

export function curriculumRows(schoolYear: string, manuals: ManualIn[]): { disciplina: string; como: string }[] {
  const n = Number(schoolYear.match(/\d/)?.[0] ?? 0);
  const ano = schoolYearShort(schoolYear);
  const manualOf = (d: string) => manuals.filter((m) => m.discipline === d).map((m) => `manual «${m.title}»`);
  const base = (d: string, extra: string) => {
    const ms = manualOf(d);
    return `Aprendizagens Essenciais do ${ano}${ms.length ? `; ${joinList(ms)}` : ""}; ${extra}`;
  };
  const rows = [
    { disciplina: "Português", como: base("portugues", "leitura diária, escrita, oralidade e clube de leitura") },
    { disciplina: "Matemática", como: base("matematica", "materiais manipuláveis, cálculo mental e problemas do dia a dia") },
    { disciplina: "Estudo do Meio", como: base("estudo_do_meio", "projetos, visitas de estudo e experiências") },
    { disciplina: "Educação Artística", como: base("artes_visuais", "artes visuais, música, expressão dramática e dança") },
    { disciplina: "Educação Física", como: `Aprendizagens Essenciais do ${ano}; desporto regular e brincadeira ao ar livre` },
    { disciplina: "Cidadania e Desenvolvimento", como: "As oito dimensões das Aprendizagens Essenciais, trabalhadas em situações reais (ver secção própria)" },
  ];
  if (n >= 3) rows.splice(3, 0, { disciplina: "Inglês", como: base("ingles", "leituras, canções e conversação") });
  else rows.push({ disciplina: "Inglês (sensibilização)", como: "Contacto lúdico com a língua: canções, histórias e jogos" });
  return rows;
}

export function composeProject(input: ProjectInput, sheet: SchoolSheet): ProjectDraft {
  const name = firstName(sheet.studentFullName || input.child.name);
  const ano = schoolYearShort(input.child.school_year);
  const interests = (input.child.interests ?? []).filter(Boolean);
  const weekly = input.extras.map((e) => {
    const day = e.day_of_week != null ? DAY_NAMES[e.day_of_week] : null;
    return `${e.name}${day ? ` (${day})` : ""}`;
  });

  const texts: ProjectDraft["texts"] = {
    enquadramento: [
      `Este projeto educativo rege-se pelo regime de ensino doméstico previsto no Decreto-Lei n.º 70/2021, de 3 de agosto. O currículo organiza-se tendo como referência o Perfil dos Alunos à Saída da Escolaridade Obrigatória, as Aprendizagens Essenciais do ${ano} e as dimensões de Cidadania e Desenvolvimento.`,
      `${sheet.responsavelNome || "[Nome do responsável educativo]"}, enquanto responsável educativo(a), assegura o desenvolvimento do currículo, adequa as metodologias ao perfil de ${name} e acompanha a avaliação das aprendizagens, em articulação com a escola de matrícula e o professor-tutor.`,
    ].join("\n\n"),
    perfil: [
      interests.length ? `Interesses principais: ${joinList(interests.map(lowerFirst))}.` : `[Interesses principais de ${name}.]`,
      input.child.learning_preferences ? `Forma de aprender: ${sentence(input.child.learning_preferences)}` : `[Como aprende melhor: de forma prática, por projetos, a ler, a construir…]`,
      input.child.learning_pace ? `Ritmo: ${sentence(input.child.learning_pace)}` : "",
      `Pontos fortes a valorizar: [curiosidade, raciocínio, criatividade…]`,
      `Competências a desenvolver prioritariamente: [concentração, confiança, persistência, autonomia…]`,
    ].filter(Boolean).join("\n\n"),
    objetivosGerais: [
      "• Promover o desenvolvimento integral: cognitivo, motor, emocional e social.",
      "• Fomentar a autonomia, a curiosidade e o pensamento crítico.",
      `• Respeitar a identidade, o ritmo e os interesses de ${name}.`,
      "• Estimular a persistência, a organização e o sentido de responsabilidade.",
      "• Promover aprendizagens com significado, ligadas à vida real.",
    ].join("\n"),
    objetivosEspecificos: [
      `Académicos: cumprir as Aprendizagens Essenciais do ${ano}, com especial atenção à leitura, à escrita e ao raciocínio matemático. [Acrescenta um objetivo concreto deste ano.]`,
      "Pessoais e sociais: cooperar e trabalhar em grupo, exprimir emoções, respeitar os outros e partilhar.",
      `Expressivos e físicos: ${weekly.length ? `manter atividades regulares (${joinList(input.extras.map((e) => e.name))}) e ` : ""}desenvolver a expressão artística e o gosto pelo movimento.`,
    ].join("\n\n"),
    curriculo: `A tabela seguinte resume como cada componente do currículo é trabalhada ao longo do ano.`,
    projetos: [
      `Além do estudo orientado, o ano organiza-se em torno de projetos de longa duração, escolhidos a partir dos interesses de ${name}, que integram várias áreas do currículo. [Para cada projeto: nome, o que se vai fazer e que áreas e competências desenvolve.]`,
      weekly.length ? `Atividades regulares: ${joinList(weekly)}.` : `[Atividades regulares: desporto, música, biblioteca, grupo de ensino doméstico…]`,
    ].join("\n\n"),
    cidadania: [
      `Cidadania e Desenvolvimento é trabalhada de forma transversal, a partir de situações reais. Ao longo do ano, abordamos as oito dimensões das Aprendizagens Essenciais: ${joinList(CIDADANIA_DIMENSOES)}.`,
      "[Exemplos concretos: reciclagem em casa, gestão da semanada (literacia financeira), participação na comunidade, segurança na rua…]",
    ].join("\n\n"),
    metodologias: [
      `Estudo orientado com horário definido, aprendizagem por projetos, atividades práticas e experimentais e abordagem interdisciplinar dos conteúdos${input.methodologies.length ? `, com inspiração em ${joinList(input.methodologies)}` : ""}.`,
      "Tipos de atividade: leituras orientadas, escrita criativa, experiências científicas simples, visitas de estudo, trabalhos individuais e em grupo.",
    ].join("\n\n"),
    tempoEspaco: [
      "[Manhã (ex.: 9h às 12h30): estudo orientado com manuais e aplicação prática.]",
      `Tarde: projetos, atividades de socialização e desporto${weekly.length ? `. Atividades regulares: ${joinList(weekly)}` : ""}.`,
      "Espaços de aprendizagem: casa, natureza, bibliotecas, comunidade e visitas de estudo.",
    ].join("\n\n"),
    recursos: [
      `Materiais: ${input.manuals.length ? `${joinList(input.manuals.map((m) => `«${m.title}»`))}, ` : "manuais escolares, "}livros e literatura infantil, fichas de trabalho, materiais manipuláveis e plataformas digitais.`,
      "Humanos: o responsável educativo, professores das atividades artísticas e desportivas e a comunidade.",
    ].join("\n\n"),
    avaliacao: [
      "A avaliação é contínua, formativa e centrada no progresso individual.",
      "• Portefólio de aprendizagens, com evidências datadas do trabalho desenvolvido.",
      "• Registo do progresso em cada Aprendizagem Essencial (a aprender, em progresso, consolidado).",
      "• Trabalhos escritos e criativos, apresentações orais e projetos.",
      "• Autoavaliação orientada, adequada à idade.",
      "No final de cada período, entregamos à escola o portefólio e um relatório descritivo do percurso.",
    ].join("\n"),
    articulacao: `Este projeto é um documento orientador, flexível e ajustável ao desenvolvimento de ${name}. Manifestamos total disponibilidade para reuniões com o professor-tutor e para a partilha do portefólio, com a periodicidade que ${sheet.agrupamento || "o agrupamento"} considerar adequada.`,
  };

  return { anoLetivo: input.anoLetivo, texts, curriculo: curriculumRows(input.child.school_year, input.manuals) };
}
