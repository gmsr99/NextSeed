// "Para ti" · tipos do conteúdo (I-54). Guia de escrita: docs/conteudos/para-ti-guia.md

/** "rascunho": só a equipa vê, com a etiqueta "Rascunho". "revisto": todas as famílias. */
export type Estado = "rascunho" | "revisto";

export type PalavraTipo = "truque" | "repara" | "lembra" | "ideia" | "reconhecer";

/** As únicas etiquetas da Caixa de ferramentas. */
export const ETIQUETAS = ["comunicação", "conflitos", "tempo", "autonomia", "emoções", "limites", "comunidade"] as const;
export type Etiqueta = (typeof ETIQUETAS)[number];

export interface Palavra {
  id: string;
  estado: Estado;
  /** Segunda-feira em que sai (AAAA-MM-DD) */
  semana: string;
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

/**
 * Modelo fixo de uma leitura (tipo "leitura", por omissão): título, a ideia
 * (2–3 frases), porque ajuda (2–3 frases), a ferramenta (até 3 passos),
 * experimenta esta semana (uma ação), se hoje não correu assim, a frase para
 * levar, inspiração (autor e obra) e etiquetas. O teste falha se faltar algum.
 * "apoio" é a página "Quando é demais": sinais e contactos, não conta para o "N de M".
 */
export interface Leitura {
  id: string;
  estado: Estado;
  tipo?: "leitura" | "apoio";
  titulo: string;
  etiquetas: Etiqueta[];
  ideia: string;
  porque: string;
  ferramenta?: string[];
  experimenta?: string;
  seNao: { titulo?: string; texto: string };
  frase: string;
  inspiracao?: string;
  /** Só na leitura de apoio (Quando é demais) */
  sinais?: string[];
  apoio?: Apoio[];
  /** Nota final, em letra pequena (só na leitura de apoio) */
  nota?: string;
  /** false: não conta para o "N de M lidas" (página de apoio, não tarefa) */
  conta?: boolean;
}

export interface Percurso {
  id: string;
  estado: Estado;
  titulo: string;
  /** A tensão, numa frase (a descrição do percurso) */
  tensao: string;
  leituras: Leitura[];
}
