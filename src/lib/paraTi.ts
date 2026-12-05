// CUI-01 · "Para ti": regras puras (sem React nem Supabase), testadas em
// lib/__tests__/paraTi.test.ts.
import { PALAVRAS, PERCURSOS, type Leitura, type Palavra, type Percurso } from "@/content/paraTi";

// Enquanto o Elton não tiver revisto os textos na app, só a equipa vê o
// separador (mesmo padrão de Direitos e deveres). Depois da revisão, mudar
// para true e registar a data no backlog.
export const PARA_TI_REVISTO = false;

export function canSeeParaTi(isTeamAdmin: boolean): boolean {
  return PARA_TI_REVISTO || isTeamAdmin;
}

/** Segunda-feira de referência da rotação (início do ano letivo 2026/27). */
const ANCORA = new Date(2026, 8, 7);

/** Segunda-feira da semana de `date`, à meia-noite local. */
export function weekStartOf(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** Semanas inteiras entre duas segundas-feiras (dias de calendário, imune à hora de verão). */
function weeksBetween(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ua - ub) / (7 * 86_400_000));
}

/** Palavra da semana: roda pela lista, uma por semana, sempre igual para todas as famílias. */
export function palavraDaSemana(date: Date, lista: Palavra[] = PALAVRAS): Palavra {
  const n = weeksBetween(weekStartOf(date), ANCORA);
  const i = ((n % lista.length) + lista.length) % lista.length;
  return lista[i];
}

/** Chave da semana para guardar "já vi a palavra desta semana" no browser. */
export function chaveDaSemana(date: Date): string {
  const d = weekStartOf(date);
  const pad = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** localStorage: já viu (ou dispensou) a palavra desta semana; a linha do Início deixa de aparecer. */
export function palavraVistaKey(date: Date): string {
  return `nexseed:para-ti:palavra:${chaveDaSemana(date)}`;
}

export function findPercurso(id: string | undefined): Percurso | undefined {
  return PERCURSOS.find((p) => p.id === id);
}

export function findLeitura(id: string | undefined): { percurso: Percurso; leitura: Leitura; index: number } | undefined {
  for (const percurso of PERCURSOS) {
    const index = percurso.leituras.findIndex((l) => l.id === id);
    if (index >= 0) return { percurso, leitura: percurso.leituras[index], index };
  }
  return undefined;
}

export function leituraUrl(id: string): string {
  const f = findLeitura(id);
  return f ? `/para-ti/${f.percurso.id}/${f.leitura.id}` : "/para-ti";
}

/** "N de M lidas": só contam as leituras com conta !== false. */
export function progresso(percurso: Percurso, lidas: Set<string>): { lidas: number; total: number } {
  const contam = percurso.leituras.filter((l) => l.conta !== false);
  return { lidas: contam.filter((l) => lidas.has(l.id)).length, total: contam.length };
}

export function textoProgresso({ lidas, total }: { lidas: number; total: number }): string {
  if (lidas === 0) return "Ainda não começado";
  return `${Math.min(lidas, total)} de ${total} lidas`;
}
