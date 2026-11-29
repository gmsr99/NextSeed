// Missões do Mundo · caminho de títulos (ponte até janeiro, I-29).
//
// Decisão do Elton (29 nov): a gamificação é importante para as crianças, e a
// D-027 acolhe-a quando as recompensas estão ligadas ao crescimento real.
// Até à versão completa (passos de mestria confirmados pelo adulto, janeiro),
// o título sobe com as missões DIFERENTES feitas e conversadas com o adulto
// (cada missão concluída passa pela reflexão "o que aprendi e como me senti").
// Repetir a mesma missão não sobe. Sem pontos, sem "faltam N", sem prémios,
// sem sequências de dias e sem comparação entre irmãos (D-028).

export interface PathStep {
  id: string;
  name: string;
  icon: string;
  description: string;
  /** Missões diferentes feitas para chegar a este título. */
  minMissions: number;
  color: string;
  textColor: string;
  borderColor: string;
}

export const PATH_STEPS: PathStep[] = [
  {
    id: "explorer", name: "Explorador do Espaço", icon: "🌱", minMissions: 0,
    description: "A descobrir o mundo à tua volta",
    color: "from-emerald-100 to-teal-100", textColor: "text-emerald-700", borderColor: "border-emerald-200",
  },
  {
    id: "guardian", name: "Guardião da Casa", icon: "🏡", minMissions: 2,
    description: "O teu espaço é o teu reflexo",
    color: "from-amber-100 to-yellow-100", textColor: "text-amber-700", borderColor: "border-amber-200",
  },
  {
    id: "caretaker", name: "Cuidador da Família", icon: "🤝", minMissions: 4,
    description: "O teu cuidado transforma quem te rodeia",
    color: "from-sky-100 to-blue-100", textColor: "text-sky-700", borderColor: "border-sky-200",
  },
  {
    id: "builder", name: "Construtor do Mundo", icon: "🌍", minMissions: 7,
    description: "Cada ação tua muda o mundo um pouco mais",
    color: "from-violet-100 to-purple-100", textColor: "text-violet-700", borderColor: "border-violet-200",
  },
];

/** Quantas missões diferentes já foram feitas (as repetições não contam). */
export function distinctMissions(completed: { missionId: string }[]): number {
  return new Set(completed.map((c) => c.missionId).filter(Boolean)).size;
}

export function stepFor(distinct: number): PathStep {
  let current = PATH_STEPS[0];
  for (const s of PATH_STEPS) if (distinct >= s.minMissions) current = s;
  return current;
}

export function nextStep(distinct: number): PathStep | null {
  return PATH_STEPS.find((s) => s.minMissions > distinct) ?? null;
}

/**
 * Se concluir `missionId` faz chegar a um título novo, devolve-o; senão null.
 * Uma missão já feita antes não muda o caminho.
 */
export function stepAfterCompleting(completed: { missionId: string }[], missionId: string): PathStep | null {
  const done = new Set(completed.map((c) => c.missionId).filter(Boolean));
  if (!missionId || done.has(missionId)) return null;
  const before = stepFor(done.size);
  const after = stepFor(done.size + 1);
  return after.id !== before.id ? after : null;
}
