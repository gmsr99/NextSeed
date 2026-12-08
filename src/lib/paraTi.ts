// CUI-01 · "Para ti": regras puras (sem React nem Supabase), testadas em
// lib/__tests__/paraTi.test.ts.
import { PALAVRAS, PERCURSOS, type Estado, type Etiqueta, type Leitura, type Palavra, type Percurso } from "@/content/para-ti";

// Aberto a todas as famílias desde 5 dez 2026 (Elton, no chat: "Podes publicar").
// Para voltar a mostrar só à equipa (ex.: um percurso novo em revisão), pôr false.
export const PARA_TI_REVISTO = true;

export function canSeeParaTi(isTeamAdmin: boolean): boolean {
  return PARA_TI_REVISTO || isTeamAdmin;
}

/** As famílias só veem o revisto; a equipa vê também o rascunho (com a etiqueta). */
export const visivel = (x: { estado: Estado }, equipa = false) => x.estado === "revisto" || equipa;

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

const parseDia = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * Palavra da semana (I-54): a palavra cuja `semana` é esta segunda-feira. Sem
 * palavra revista marcada para a semana, repetem-se as revistas já publicadas,
 * pela ordem das semanas, a começar pela mais antiga (sem aviso). A equipa vê a
 * palavra em rascunho da semana, se houver. Igual para todas as famílias.
 */
export function palavraDaSemana(date: Date, lista: Palavra[] = PALAVRAS, equipa = false): Palavra {
  const seg = weekStartOf(date);
  const chave = chaveDaSemana(date);
  const marcada = lista.find((p) => p.semana === chave && visivel(p, equipa))
    ?? lista.find((p) => p.semana === chave && p.estado === "revisto");
  if (marcada) return marcada;
  const revistas = lista.filter((p) => p.estado === "revisto").sort((a, b) => a.semana.localeCompare(b.semana));
  const publicadas = revistas.filter((p) => p.semana <= chave);
  const pool = publicadas.length ? publicadas : revistas.length ? revistas : lista;
  const n = weeksBetween(seg, parseDia(pool[0].semana));
  return pool[((n % pool.length) + pool.length) % pool.length];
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

/** Percursos que esta pessoa vê, só com as leituras que vê. */
export function percursosVisiveis(equipa = false): Percurso[] {
  return PERCURSOS.filter((p) => visivel(p, equipa))
    .map((p) => ({ ...p, leituras: p.leituras.filter((l) => visivel(l, equipa)) }))
    .filter((p) => equipa || p.leituras.length > 0);
}

export function findPercurso(id: string | undefined, equipa = false): Percurso | undefined {
  return percursosVisiveis(equipa).find((p) => p.id === id);
}

export function findLeitura(id: string | undefined, equipa = false): { percurso: Percurso; leitura: Leitura; index: number } | undefined {
  for (const percurso of percursosVisiveis(equipa)) {
    const index = percurso.leituras.findIndex((l) => l.id === id);
    if (index >= 0) return { percurso, leitura: percurso.leituras[index], index };
  }
  return undefined;
}

export function leituraUrl(id: string, equipa = false): string {
  const f = findLeitura(id, equipa);
  return f ? `/para-ti/${f.percurso.id}/${f.leitura.id}` : "/para-ti";
}

/** Caixa de ferramentas: as leituras (não as páginas de apoio) de uma etiqueta, de todos os percursos. */
export function leiturasPorEtiqueta(etiqueta: Etiqueta, equipa = false): { percurso: Percurso; leitura: Leitura }[] {
  return percursosVisiveis(equipa).flatMap((percurso) =>
    percurso.leituras.filter((l) => l.tipo !== "apoio" && l.etiquetas.includes(etiqueta)).map((leitura) => ({ percurso, leitura })));
}

export const CAIXA_ID = "caixa-de-ferramentas";

/** "N de M lidas": só contam as leituras com conta !== false. */
export function progresso(percurso: Percurso, lidas: Set<string>): { lidas: number; total: number } {
  const contam = percurso.leituras.filter((l) => l.conta !== false);
  return { lidas: contam.filter((l) => lidas.has(l.id)).length, total: contam.length };
}

export function textoProgresso({ lidas, total }: { lidas: number; total: number }): string {
  if (lidas === 0) return "Ainda não começado";
  return `${Math.min(lidas, total)} de ${total} lidas`;
}
