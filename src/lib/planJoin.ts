// T-26 · Junção da resposta da IA aos blocos do horário.
//
// Antes, a atividade n da resposta ia para o bloco n do horário. Bastava a IA
// acrescentar um objeto (ex.: um só com o tema) ou saltar um para todas as
// atividades seguintes ficarem na disciplina ao lado (plano de 7 dez da conta
// de demonstração: tudo deslocado uma posição). Agora cada bloco tem um id
// ("B1", "B2", …) e a chave da disciplina; a IA devolve-os com cada atividade
// e a junção faz-se por eles, nunca pela posição.

export interface AiActivity {
  slot?: unknown;
  discipline?: unknown;
  title?: unknown;
  description?: unknown;
  materials?: unknown;
  portfolio?: unknown;
  theme?: unknown;
}

export interface JoinSlot {
  discipline: string;
}

/** Relatório da junção, só com contagens (sem nomes nem textos). */
export interface JoinReport {
  esperadas: number;
  recebidas: number;
  /** ids que não existem no horário */
  desconhecidas: number;
  /** o mesmo id mais de uma vez (fica a primeira) */
  repetidas: number;
  /** id certo, disciplina de outro bloco: não entra (pede-se outra vez) */
  disciplina_trocada: number;
  /** resposta sem ids: juntou-se pela posição (só com o número certo) */
  por_posicao: boolean;
  /** blocos sem atividade depois da junção */
  em_falta: number;
}

export const slotId = (idx: number) => `B${idx + 1}`;

const norm = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** O id que a IA escreveu, aceitando "B7", "b7", "[B7]" ou "7". */
function parseSlot(v: unknown): string | null {
  const m = norm(v).match(/^\[?\s*b?\s*(\d+)\s*\]?$/);
  return m ? `B${Number(m[1])}` : null;
}

/** Chaves de disciplina que a app conhece (do esqueleto); o resto não conta como troca. */
function disciplineMismatch(ai: unknown, expected: string, known: Set<string>): boolean {
  const d = norm(ai);
  if (!d || d === expected) return false;
  // "world" para um bloco "world_visit" (ou vice-versa) é a mesma saída
  if (d.replace(/_visit$/, "") === expected.replace(/_visit$/, "")) return false;
  return known.has(d);
}

/**
 * Junta as atividades da IA aos blocos pelo id. Devolve, para cada bloco, a
 * atividade (ou null) e o relatório. Sem ids em nenhuma atividade (resposta à
 * moda antiga), só se aceita a posição quando o número bate certo.
 */
export function joinBySlot<T extends AiActivity>(
  slots: JoinSlot[],
  ai: T[],
): { joined: (T | null)[]; report: JoinReport } {
  const list = (Array.isArray(ai) ? ai : []).filter((a): a is T => !!a && typeof a === "object");
  const known = new Set(slots.map((s) => s.discipline));
  const report: JoinReport = {
    esperadas: slots.length,
    recebidas: list.length,
    desconhecidas: 0,
    repetidas: 0,
    disciplina_trocada: 0,
    por_posicao: false,
    em_falta: 0,
  };
  const joined: (T | null)[] = slots.map(() => null);
  const withIds = list.filter((a) => parseSlot(a.slot));

  if (withIds.length === 0) {
    if (list.length === slots.length) {
      report.por_posicao = true;
      list.forEach((a, i) => {
        if (disciplineMismatch(a.discipline, slots[i].discipline, known)) report.disciplina_trocada++;
        else joined[i] = a;
      });
    }
  } else {
    const index = new Map(slots.map((_, i) => [slotId(i), i]));
    for (const a of list) {
      const id = parseSlot(a.slot);
      const i = id ? index.get(id) : undefined;
      if (i === undefined) { report.desconhecidas++; continue; }
      if (joined[i]) { report.repetidas++; continue; }
      if (disciplineMismatch(a.discipline, slots[i].discipline, known)) { report.disciplina_trocada++; continue; }
      joined[i] = a;
    }
  }
  report.em_falta = joined.filter((j) => !j).length;
  return { joined, report };
}

/** Junta a 2.ª resposta (só os blocos em falta) à 1.ª, sem tocar no que já estava certo. */
export function fillMissing<T extends AiActivity>(
  slots: JoinSlot[],
  first: (T | null)[],
  second: T[],
): { joined: (T | null)[]; report: JoinReport } {
  const missing = first.map((j, i) => (j ? -1 : i)).filter((i) => i >= 0);
  // Só se aceitam ids de blocos que estavam em falta
  const allowed = new Set(missing.map(slotId));
  const filtered = (Array.isArray(second) ? second : []).filter((a) => {
    const id = parseSlot(a?.slot);
    return id && allowed.has(id);
  });
  const { joined: again, report } = joinBySlot(slots, filtered);
  const joined = first.map((j, i) => j ?? again[i]);
  return { joined, report: { ...report, em_falta: joined.filter((j) => !j).length } };
}

export const joinHasIssues = (r: JoinReport) =>
  r.desconhecidas > 0 || r.repetidas > 0 || r.disciplina_trocada > 0 || r.em_falta > 0 || r.recebidas !== r.esperadas;
