// R-19 · Documentos para a escola: relatório do período e projeto educativo.
// Tipos partilhados pela página, pelo compositor de rascunhos e pelos PDFs.
//
// Nada disto vai para a IA. A ficha e os rascunhos ficam no navegador da
// família (localStorage) ou, com a migração 063, na conta (school_documents,
// só a família lê). Das fotos guardam-se só os caminhos.

/** Ficha que a família preenche uma vez por criança. */
export interface SchoolSheet {
  studentFullName: string;
  agrupamento: string;
  escola: string;
  turma: string;
  professorTutor: string;
  responsavelNome: string;
  /** Ex.: "Encarregada de Educação e responsável educativa" */
  responsavelPapel: string;
  localidade: string;
  /** Frase de fecho opcional, escrita pela família */
  fraseFinal: string;
}

export const EMPTY_SHEET: SchoolSheet = {
  studentFullName: "",
  agrupamento: "",
  escola: "",
  turma: "",
  professorTutor: "",
  responsavelNome: "",
  responsavelPapel: "Encarregado(a) de Educação e responsável educativo(a)",
  localidade: "",
  fraseFinal: "",
};

/** Áreas do relatório, pela ordem em que aparecem. */
export const REPORT_AREAS = [
  { key: "portugues", label: "Português" },
  { key: "matematica", label: "Matemática" },
  { key: "estudo_do_meio", label: "Estudo do Meio" },
  { key: "ingles", label: "Inglês" },
  { key: "expressoes", label: "Expressões Artísticas e Físicas" },
  { key: "cidadania", label: "Cidadania e Desenvolvimento" },
] as const;

export type AreaKey = (typeof REPORT_AREAS)[number]["key"];

/** Secções de texto livre do relatório (além das áreas). */
export const REPORT_TEXT_SECTIONS = [
  { key: "introducao", label: "Introdução" },
  { key: "projetos", label: "Projetos e aprendizagem na vida real" },
  { key: "socializacao", label: "Socialização e vida em comunidade" },
  { key: "metodologias", label: "Metodologias e rotina" },
  { key: "avaliacao", label: "Avaliação global" },
  { key: "proximos", label: "Dificuldades e próximos passos" },
  { key: "conclusao", label: "Conclusão" },
] as const;

export type ReportTextKey = (typeof REPORT_TEXT_SECTIONS)[number]["key"];

export interface AreaEvidence {
  /** Aprendizagens Essenciais trabalhadas no período (texto do currículo) */
  aprendizagens: { text: string; consolidated: boolean }[];
  /** Linhas sobre os manuais ("Manual X: unidades …") */
  manuais: string[];
}

export interface PhotoCandidate {
  /** Identificador estável: o caminho da foto no bucket privado (fase b); "<atividade>:<índice>" se não houver caminho */
  id: string;
  /** Identificador antigo (fase a), para passar as escolhas já feitas a caminho */
  legacyId?: string;
  url: string;
  caption: string;
  date: string;
  area: AreaKey | "projetos";
}

export interface ReportDraft {
  periodLabel: string;
  startDate: string;
  endDate: string;
  texts: Record<ReportTextKey, string>;
  areas: Record<AreaKey, string>;
  /** Áreas que a família decidiu deixar de fora (ex.: Inglês no 1.º ano) */
  hiddenAreas: AreaKey[];
  includePhotos: boolean;
  selectedPhotos: string[];
  coverPhoto: string | null;
  /** Mostrar a lista de Aprendizagens Essenciais por área */
  showEvidence: boolean;
}

export const PROJECT_SECTIONS = [
  { key: "enquadramento", label: "Enquadramento" },
  { key: "perfil", label: "Perfil do aluno e forma de aprender" },
  { key: "objetivosGerais", label: "Objetivos gerais" },
  { key: "objetivosEspecificos", label: "Objetivos para este ano letivo" },
  { key: "curriculo", label: "Organização do currículo" },
  { key: "projetos", label: "Projetos e atividades regulares" },
  { key: "cidadania", label: "Cidadania e Desenvolvimento" },
  { key: "metodologias", label: "Metodologias" },
  { key: "tempoEspaco", label: "Organização do tempo e do espaço" },
  { key: "recursos", label: "Recursos educativos" },
  { key: "avaliacao", label: "Avaliação das aprendizagens" },
  { key: "articulacao", label: "Articulação com a escola" },
] as const;

export type ProjectKey = (typeof PROJECT_SECTIONS)[number]["key"];

export interface ProjectDraft {
  anoLetivo: string;
  texts: Record<ProjectKey, string>;
  /** Linhas da tabela do currículo: disciplina → como se trabalha */
  curriculo: { disciplina: string; como: string }[];
}

/** Dimensões de Cidadania e Desenvolvimento (Aprendizagens Essenciais, 2025). */
export const CIDADANIA_DIMENSOES = [
  "Direitos Humanos",
  "Democracia e Instituições Políticas",
  "Desenvolvimento Sustentável",
  "Literacia Financeira e Empreendedorismo",
  "Pluralismo e Diversidade Cultural",
  "Media",
  "Saúde",
  "Risco e Segurança Rodoviária",
];
