// I-47 fase B · Aviso do nome da criança no Fórum. Corre só no browser, com
// os nomes que a app já tem da própria família; nada é enviado. Funções puras
// (testadas em src/lib/__tests__/childNameGuard.test.ts).

export interface ChildForGuard {
  name: string;
  birth_date: string | null;
}

export const CHILD_NAME_WARNING = "Escreveste o nome de uma criança. Queres trocar pela idade?";

/** Minúsculas e sem acentos, para comparar "Inês" com "ines". */
export const normalizeName = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-PT");

/** Primeiro nome (o que se escreve no dia a dia). Nomes com menos de 3 letras não se procuram. */
function firstName(name: string): string | null {
  const f = name.trim().split(/\s+/)[0] ?? "";
  return [...f].length >= 3 ? f : null;
}

export function ageOn(birth: string | null, today: Date): number | null {
  if (!birth || !/^\d{4}-\d{2}-\d{2}/.test(birth)) return null;
  const [y, m, d] = birth.slice(0, 10).split("-").map(Number);
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age--;
  return age >= 0 && age < 30 ? age : null;
}

/** Como a criança passa a aparecer: "a criança de 7 anos" (ou "a criança" sem data). */
export const ageLabel = (age: number | null) => (age === null ? "a criança" : age === 1 ? "a criança de 1 ano" : `a criança de ${age} anos`);

const WORD = /[\p{L}\p{M}'’-]+/gu;

/** Que crianças da família aparecem pelo nome no texto (palavra inteira, sem ligar a acentos nem maiúsculas). */
export function findChildNames(text: string, children: ChildForGuard[]): ChildForGuard[] {
  if (!text) return [];
  const words = new Set((text.match(WORD) ?? []).map(normalizeName));
  return children.filter((c) => {
    const f = firstName(c.name);
    return !!f && words.has(normalizeName(f));
  });
}

/** Troca cada nome encontrado pela idade. Só mexe em palavras inteiras. */
export function replaceChildNames(text: string, children: ChildForGuard[], today: Date): string {
  const map = new Map<string, string>();
  for (const c of children) {
    const f = firstName(c.name);
    if (f) map.set(normalizeName(f), ageLabel(ageOn(c.birth_date, today)));
  }
  const swapped = text.replace(WORD, (w) => map.get(normalizeName(w)) ?? w);
  // "A Inês" → "A criança de 7 anos" (o artigo de antes junta-se, sem ficar "A a criança")
  return swapped.replace(/(^|[^\p{L}])([AaOo]) a criança/gu, (_m, pre: string, art: string) =>
    `${pre}${art === art.toUpperCase() ? "A" : "a"} criança`);
}
