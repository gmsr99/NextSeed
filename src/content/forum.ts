// I-47 · Fórum da comunidade: espaços, regras e textos fixos.
// Spec: docs/specs/I-47_forum.md. Voz NexSeed (doc 06): clara, calma, nunca pelo medo.

export type ForumSpaceId = "apresentacoes" | "estudo" | "lei-e-escola" | "dia-a-dia" | "perto";

export interface ForumSpace {
  id: ForumSpaceId;
  emoji: string;
  label: string;
  /** Uma linha: para que serve o espaço */
  hint: string;
  /** Exemplo de título, usado como placeholder ao abrir conversa */
  example: string;
}

export const FORUM_SPACES: ForumSpace[] = [
  { id: "apresentacoes", emoji: "👋", label: "Apresentações", hint: "Quem somos, de onde somos, como começámos.", example: "Olá! Somos do Oeste, com dois filhos (5 e 8)" },
  { id: "estudo", emoji: "📚", label: "Organizar o estudo", hint: "Plano, manuais, metodologias, materiais e a própria NexSeed.", example: "Como dividem o manual de Matemática pelo ano?" },
  { id: "lei-e-escola", emoji: "⚖️", label: "Lei e escola", hint: "Matrícula, protocolo, professor-tutor, portefólio, provas.", example: "A vossa escola aceita o portefólio em digital?" },
  { id: "dia-a-dia", emoji: "🌱", label: "Dia a dia", hint: "Rotinas, cansaço, irmãos, socialização, dias que correm mal.", example: "Como fazem quando o mais novo não deixa o mais velho trabalhar?" },
  { id: "perto", emoji: "📍", label: "Perto de nós", hint: "Combinar encontros, boleias e trocas com quem está perto.", example: "Alguém em Leiria para uma saída à mata?" },
];

export const SPACE_BY_ID = new Map(FORUM_SPACES.map((s) => [s.id, s]));

export function isSpaceId(v: string | null | undefined): v is ForumSpaceId {
  return !!v && SPACE_BY_ID.has(v as ForumSpaceId);
}

export type ForumRegionId = "norte" | "centro" | "lisboa" | "alentejo" | "algarve" | "acores" | "madeira";

export const FORUM_REGIONS: { id: ForumRegionId; label: string }[] = [
  { id: "norte", label: "Norte" },
  { id: "centro", label: "Centro" },
  { id: "lisboa", label: "Área Metropolitana de Lisboa" },
  { id: "alentejo", label: "Alentejo" },
  { id: "algarve", label: "Algarve" },
  { id: "acores", label: "Açores" },
  { id: "madeira", label: "Madeira" },
];
export const REGION_LABEL = new Map(FORUM_REGIONS.map((r) => [r.id, r.label]));

/** Região de cada distrito (aproximação às NUTS II, por distrito; para filtrar e propor a região). */
export const DISTRICT_REGION: Record<string, ForumRegionId> = {
  "Viana do Castelo": "norte", Braga: "norte", Porto: "norte", "Vila Real": "norte", "Bragança": "norte",
  Aveiro: "centro", Viseu: "centro", Guarda: "centro", Coimbra: "centro", "Castelo Branco": "centro", Leiria: "centro", "Santarém": "centro",
  Lisboa: "lisboa", "Setúbal": "lisboa",
  Portalegre: "alentejo", "Évora": "alentejo", Beja: "alentejo",
  Faro: "algarve", "Açores": "acores", Madeira: "madeira",
};

/** As cinco regras, mostradas na primeira entrada e sempre à mão. */
export const FORUM_RULES: { title: string; text: string }[] = [
  { title: "De adultos para adultos", text: "Falamos com o respeito com que falaríamos frente a frente." },
  { title: "As crianças não têm nome aqui", text: "Falamos delas pela idade (\"a minha de 7\"). Sem fotografias, escola nem morada." },
  { title: "Todos os caminhos são bem-vindos", text: "Ensino doméstico, escola, comunidade: partilhamos o que funciona connosco, sem julgar quem faz diferente." },
  { title: "Sem publicidade", text: "Recomendar um recurso pode, e se for teu, diz que é teu." },
  { title: "Experiências, não pareceres", text: "Para decisões legais ou de saúde, falem com um profissional." },
];

export type ReportReason = "crianca" | "respeito" | "publicidade" | "outro";

export const REPORT_REASONS: { id: ReportReason; label: string; hint?: string }[] = [
  { id: "crianca", label: "Tem dados de uma criança", hint: "Nome, fotografia, escola ou morada. A mensagem esconde-se logo, até a equipa ver." },
  { id: "respeito", label: "Falta de respeito" },
  { id: "publicidade", label: "Publicidade" },
  { id: "outro", label: "Outro motivo" },
];
export const REPORT_REASON_LABEL = new Map<string, string>([
  ...REPORT_REASONS.map((r) => [r.id, r.label] as [string, string]),
  ["revisao", "Pedido de revisão (o autor editou)"],
]);

/** Aviso fixo no espaço Lei e escola. */
export const LEGAL_NOTE =
  "Aqui partilhamos experiências. Para o vosso caso concreto, confirmem com a escola ou com um jurista.";

export const FORUM_LIMITS = { title: 100, body: 3000, name: 40, about: 200, reportNote: 300 } as const;
