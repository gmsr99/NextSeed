// Missões do Mundo · passos de mestria (I-29, versão completa; D-027 e D-028).
// Spec: docs/specs/I-29_mestria.md
//
// Cada missão tem, por criança, um passo: 1 Com ajuda · 2 Com uma dica ·
// 3 Sozinho · 4 Ensino alguém. O passo só sobe quando o adulto toca em
// "Vi isto", um de cada vez, e nunca desce (a base de dados garante o mesmo,
// migração 061). Concluir uma missão não sobe o passo: só a põe no 1 se ainda
// não tinha começado. As missões já concluídas antes começam no 1, sem
// observações inventadas.
//
// Daqui saem: a próxima missão sugerida (ao chegar ao Sozinho), o jardim das
// qualidades (uma planta por missão no 3 ou no 4) e o título do caminho (pelas
// missões no 3 ou mais, nunca por contagem de cliques). Sem números, pontos,
// "faltam N", sequências nem comparação entre irmãos.
import { missions as CATALOG, type AgeGroup, type Mission, type MissionBenefit } from "@/lib/worldMissionsContent";
import { PATH_STEPS, type PathStep } from "@/lib/missionPath";

export type MasteryLevel = 0 | 1 | 2 | 3 | 4;

export interface MasteryStep {
  level: 1 | 2 | 3 | 4;
  label: string;
  /** Frase do botão "Vi isto" para chegar a este passo. */
  seen: string;
  icon: string;
}

export const MASTERY_STEPS: MasteryStep[] = [
  { level: 1, label: "Com ajuda", seen: "fazer isto com ajuda", icon: "🤲" },
  { level: 2, label: "Com uma dica", seen: "fazer isto só com uma dica", icon: "💡" },
  { level: 3, label: "Sozinho", seen: "fazer isto sozinho", icon: "⭐" },
  { level: 4, label: "Ensino alguém", seen: "ensinar isto a alguém", icon: "🌳" },
];

export const SOZINHO = 3;
export const MAX_LEVEL = 4;

/** As 8 qualidades do jardim, pela ordem do catálogo. */
export const QUALITIES: MissionBenefit[] = [
  "responsabilidade", "autonomia", "cooperação", "cuidado",
  "resiliência", "organização", "liderança", "criatividade",
];

const AGE_ORDER: AgeGroup[] = ["4-6", "7-10", "10+"];

/** A qualidade da missão: a primeira do catálogo (onde nasce a planta). */
export function missionQuality(m: Mission): MissionBenefit {
  return m.benefits[0];
}

export function stepInfo(level: MasteryLevel): MasteryStep | null {
  return MASTERY_STEPS.find((s) => s.level === level) ?? null;
}

/** Passo atual: o guardado; senão 1 se a missão já foi concluída; senão 0 (por começar). */
export function currentLevel(saved: number | undefined, completed: boolean): MasteryLevel {
  if (saved && saved >= 1 && saved <= MAX_LEVEL) return saved as MasteryLevel;
  return completed ? 1 : 0;
}

/** O passo que "Vi isto" regista: sempre o seguinte, um só; null no último. */
export function nextObservation(level: MasteryLevel): MasteryLevel | null {
  return level >= MAX_LEVEL ? null : ((level + 1) as MasteryLevel);
}

/** Concluir uma missão não sobe o passo (só começa no 1 quem estava no 0). */
export function levelAfterCompleting(level: MasteryLevel): MasteryLevel {
  return level === 0 ? 1 : level;
}

/** Mapa missão → passo de uma criança, juntando o guardado e o concluído. */
export function levelsFor(
  saved: { mission_id: string; level: number }[],
  completedIds: Iterable<string>,
): Map<string, MasteryLevel> {
  const out = new Map<string, MasteryLevel>();
  for (const id of completedIds) if (id) out.set(id, 1);
  for (const s of saved) out.set(s.mission_id, currentLevel(s.level, out.has(s.mission_id)));
  return out;
}

/**
 * Ao chegar ao Sozinho: a próxima missão da mesma qualidade, na faixa etária
 * igual ou seguinte do catálogo, que ainda não esteja no Sozinho. Primeiro a
 * mesma faixa, depois as que têm a qualidade como principal, depois a ordem
 * do catálogo. Null se não houver.
 */
export function suggestNext(
  mission: Mission,
  levels: Map<string, MasteryLevel>,
  catalog: Mission[] = CATALOG,
): Mission | null {
  const q = missionQuality(mission);
  const age = AGE_ORDER.indexOf(mission.ageGroup);
  const candidates = catalog
    .map((m, i) => ({ m, i, a: AGE_ORDER.indexOf(m.ageGroup) }))
    .filter(({ m, a }) =>
      m.id !== mission.id && m.benefits.includes(q) && (a === age || a === age + 1) && (levels.get(m.id) ?? 0) < SOZINHO);
  candidates.sort((x, y) =>
    (x.a - y.a) || (Number(missionQuality(y.m) === q) - Number(missionQuality(x.m) === q)) || (x.i - y.i));
  return candidates[0]?.m ?? null;
}

export interface GardenPlant { mission: Mission; level: 3 | 4 }
export interface GardenBed { quality: MissionBenefit; plants: GardenPlant[] }

/** O jardim: as 8 qualidades, cada uma com as plantas das missões no 3 ou no 4. Sem números. */
export function garden(levels: Map<string, MasteryLevel>, catalog: Mission[] = CATALOG): GardenBed[] {
  return QUALITIES.map((quality) => ({
    quality,
    plants: catalog
      .filter((m) => missionQuality(m) === quality && (levels.get(m.id) ?? 0) >= SOZINHO)
      .map((m) => ({ mission: m, level: (levels.get(m.id) === 4 ? 4 : 3) as 3 | 4 })),
  }));
}

/** Quantas missões a criança já faz sozinha (uso interno: nunca se mostra o número). */
function masteredCount(levels: Map<string, MasteryLevel>): number {
  let n = 0;
  for (const l of levels.values()) if (l >= SOZINHO) n++;
  return n;
}

/** Título do caminho pela mestria observada (missões no 3 ou mais). */
export function titleByMastery(levels: Map<string, MasteryLevel>): PathStep {
  const n = masteredCount(levels);
  let current = PATH_STEPS[0];
  for (const s of PATH_STEPS) if (n >= s.minMissions) current = s;
  return current;
}

export function nextTitleByMastery(levels: Map<string, MasteryLevel>): PathStep | null {
  const n = masteredCount(levels);
  return PATH_STEPS.find((s) => s.minMissions > n) ?? null;
}

/** Se registar `level` em `missionId` faz chegar a um título novo, devolve-o. */
export function titleAfterObserving(
  levels: Map<string, MasteryLevel>,
  missionId: string,
  level: MasteryLevel,
): PathStep | null {
  const after = new Map(levels);
  after.set(missionId, level);
  const a = titleByMastery(levels);
  const b = titleByMastery(after);
  return a.id !== b.id ? b : null;
}

// ─── I-67 · "Foi engano" (migração 062) ─────────────────────────────────────
// Só o último registo de cada missão, com 7 dias ou menos, da própria família.
// A base de dados volta a verificar tudo (mission_mastery_undo_last).

export const UNDO_DAYS = 7;

export interface UndoCandidate { id: string; family_id?: string | null; child_id: string; mission_id: string; level: number; observed_at: string }

/** O registo que ainda se pode apagar, numa missão de uma criança (ou null). */
export function undoableEvent<T extends UndoCandidate>(
  history: T[],
  opts: { familyId: string | null | undefined; now?: Date; currentLevel?: number },
): T | null {
  if (!opts.familyId || history.length === 0) return null;
  // Cada "Vi isto" sobe exatamente um passo: o último é o de passo mais alto
  const last = history.reduce((a, b) => (b.level > a.level ? b : a));
  if (opts.currentLevel !== undefined && last.level !== opts.currentLevel) return null;
  if (last.family_id && last.family_id !== opts.familyId) return null;
  const now = (opts.now ?? new Date()).getTime();
  const age = now - new Date(last.observed_at).getTime();
  // Um registo "do futuro" (relógio do aparelho atrasado) conta como acabado de fazer
  if (age > UNDO_DAYS * 24 * 3600_000) return null;
  return last;
}

/** O passo depois de apagar o registo de um passo: o anterior, ou o 1 deduzido se a missão foi concluída. */
export function levelAfterUndo(eventLevel: number, completed: boolean): MasteryLevel {
  const prev = Math.max(0, Math.min(MAX_LEVEL, eventLevel - 1));
  return prev === 0 ? (completed ? 1 : 0) : (prev as MasteryLevel);
}

/** "O passo volta a …" na confirmação. */
export function undoTargetLabel(level: MasteryLevel): string {
  return level === 0 ? "ainda por começar" : `«${stepInfo(level)!.label}»`;
}

/** Momento de celebrar sugerido ao adulto: ao chegar ao Sozinho ou ao Ensino alguém. */
export function shouldCelebrate(level: MasteryLevel): boolean {
  return level >= SOZINHO;
}

export const CELEBRATE_PROMPT = "Lembras-te de quando precisavas de ajuda para isto?";

/** Título do Marco que o adulto pode guardar (sem a nota, que é só dele). */
export function milestoneTitle(mission: Mission, level: MasteryLevel): string {
  return level >= MAX_LEVEL
    ? `Missões do Mundo: "${mission.name}", já a ensinar alguém`
    : `Missões do Mundo: "${mission.name}", já sem ajuda`;
}
