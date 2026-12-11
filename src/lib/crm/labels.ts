// I-56 · Rótulos do CRM em português (as chaves vivem na BD, migração 058).
export const ORG_TYPES = {
  comunidade_ensino_domestico: "Comunidade de ensino doméstico",
  grupo_online: "Grupo online",
  criadora_conteudo: "Criadora de conteúdo",
  associacao: "Associação",
  escola_projeto_educativo: "Escola ou projeto educativo",
  literacia_financeira: "Literacia financeira",
  media_podcast: "Media ou podcast",
  parceiro_institucional: "Parceiro institucional",
  marca: "Marca",
  pessoa: "Pessoa",
} as const;
export const COUNTRIES = { PT: "Portugal", BR: "Brasil", outro: "Outro" } as const;
export const CHANNELS = { instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp", youtube: "YouTube", site: "Site", email: "Email", presencial: "Presencial" } as const;
export const AUDIENCES = { ensino_domestico: "Ensino doméstico", afterschooling: "Afterschooling", financinhas: "Financinhas" } as const;
export const PRODUCTS = { nexseed: "NexSeed", financinhas: "Financinhas", ambos: "Ambos" } as const;
export const PHASES = {
  identificada: "Identificada", em_contacto: "Em contacto", em_conversa: "Em conversa", combinado: "Combinado",
  ativa: "Ativa", em_pausa: "Em pausa", nao_avancar: "Não avançar",
} as const;
export type Phase = keyof typeof PHASES;
export const PHASE_ORDER: Phase[] = ["identificada", "em_contacto", "em_conversa", "combinado", "ativa", "em_pausa", "nao_avancar"];
export const ORG_STATES = {
  por_contactar: "Por contactar", em_relacao: "Em relação", parceiro_ativo: "Parceiro ativo", ex_parceiro: "Ex-parceiro", nao_contactar: "Não contactar",
} as const;
export const ACTIVITY_TYPES = { mensagem: "Mensagem", email: "Email", chamada: "Chamada", reuniao: "Reunião", publicacao_deles: "Publicação deles", nota: "Nota" } as const;
export const RESULTS = {
  sem_resposta: "Sem resposta", devolvido: "Devolvido ou contacto errado", pessoa_saiu: "A pessoa saiu",
  interessada: "Interessada", pediu_info: "Pediu informação", reuniao_marcada: "Reunião marcada",
  combinamos: "Combinámos", publicou: "Publicou", agora_nao: "Agora não", sem_interesse: "Sem interesse",
  nao_contactar: "Não contactar",
} as const;
export type Result = keyof typeof RESULTS;
/** Campos extra que cada resultado pede no registo rápido */
export const RESULT_EXTRA: Partial<Record<Result, "data" | "combinado" | "motivo" | "voltar_em">> = {
  reuniao_marcada: "data", combinamos: "combinado", sem_interesse: "motivo", agora_nao: "voltar_em",
};

export function label(m: Record<string, string>, k: string | null | undefined): string {
  if (!k) return "—";
  return m[k] ?? k;
}

/** Data curta em português: "qui, 18 dez" */
export function shortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(`${iso.slice(0, 10)}T12:00:00`);
  return d.toLocaleDateString("pt-PT", { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
}

/** Mensagem de erro da BD (P0001) para mostrar tal qual; outras ficam genéricas */
export function crmError(e: unknown): string {
  const err = e as { code?: string; message?: string };
  if (err?.code === "P0001" && err.message) return err.message;
  return "Não foi possível guardar. Tentem outra vez.";
}
