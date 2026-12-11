// Financinhas · I-23: propor sinais "o que observar" a partir de uma nota livre
// do adulto (por exemplo, um registo escrito noutra app que use a Financinhas).
//
// Regras (FIN_11 B6, regra de ouro dos níveis):
// - Só PROPÕE. Nunca confirma: o adulto aceita ou recusa cada proposta.
// - Sem IA: só palavras em comum entre a nota e o sinal (ou a competência),
//   ou o código da competência escrito na nota (ex.: "AD3").
// - Só sinais por confirmar da mesma criança.
// Núcleo separável (D-030): não conhece planos, disciplinas nem escolas.
import { skillByCode } from "./catalog";

export interface NoteSignal {
  id: string;
  child_id: string;
  skill_code: string;
  description: string;
  status: string;
}

export interface SignalProposal<S extends NoteSignal = NoteSignal> {
  signal: S;
  /** Palavras da nota que coincidem (para mostrar ao adulto porquê). */
  porque: string[];
}

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Palavras sem significado próprio (artigos, preposições, verbos comuns...) e
// palavras de dinheiro tão gerais que aparecem em qualquer registo de contas.
const STOP = new Set(`
a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela pelos pelas para com sem sob
que se e ou mas nem como quando onde porque porquê já não sim mais menos muito muita muitos muitas pouco
foi era ser estar esta este isto isso aquilo esse essa sua seu suas seus ele ela eles elas lhe lhes nos
ter tem tinha teve fez faz fazer hoje ontem amanhã dia dias vez vezes depois antes ainda também só sozinho
sozinha coisa coisas aquele aquela sobre entre até cada outro outra outros outras qual quais quem
quis quer queria pode podia vamos fomos estava estavam
dinheiro euro euros moeda moedas conta contas contar contou numero numeros
`.split(/\s+/).filter(Boolean).map((w) => normalize(w)));

/** Raízes das palavras com significado (5 primeiras letras; palavras com 4 ou mais letras). */
export function stems(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const raw of text.split(/[^\p{L}\p{N}]+/u)) {
    const w = normalize(raw);
    if (w.length < 4 || STOP.has(w) || /^\d+$/.test(w)) continue;
    const stem = w.slice(0, 5);
    if (!out.has(stem)) out.set(stem, raw.toLowerCase());
  }
  return out;
}

/**
 * Sinais por confirmar que a nota parece descrever. Ordem: mais palavras em
 * comum primeiro. `min` é o número mínimo de raízes em comum (por omissão 2).
 */
export function proposeSignalsForNote<S extends NoteSignal>(
  note: string,
  childId: string,
  signals: S[],
  opts: { min?: number; max?: number } = {},
): SignalProposal<S>[] {
  const min = opts.min ?? 2;
  const max = opts.max ?? 3;
  const text = note.trim();
  if (!text) return [];
  const noteStems = stems(text);
  const codes = new Set((text.match(/\b[A-Z]{2}\d?\b/g) ?? []));
  const out: (SignalProposal<S> & { score: number })[] = [];
  for (const s of signals) {
    if (s.status !== "pendente" || s.child_id !== childId) continue;
    const skill = skillByCode(s.skill_code);
    const signalStems = stems([s.description, skill?.name ?? "", skill?.observable ?? ""].join(" "));
    const porque: string[] = [];
    for (const [stem, word] of noteStems) if (signalStems.has(stem)) porque.push(word);
    const byCode = codes.has(s.skill_code);
    if (byCode || porque.length >= min) out.push({ signal: s, porque, score: porque.length + (byCode ? 10 : 0) });
  }
  return out
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ signal, porque }) => ({ signal, porque }));
}
