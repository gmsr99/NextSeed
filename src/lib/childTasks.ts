// R-16 (3 dez): o mapa da criança sugere tarefas da casa pela idade, em vez de
// só linhas em branco. Lista fixa e revista (sem IA): tarefas que uma criança
// dessa idade faz sozinha ou quase, com um desenho simples para o pré-escolar
// (R-17). A família pode escrever as suas na linha livre.

export type TaskIcon = "toys" | "laundry" | "plant" | "napkin" | "bed" | "table" | "pet" | "shoes" | "fold" | "snack" | "trash" | "cook";

export interface ChildTask {
  label: string;
  icon: TaskIcon;
}

const BY_AGE: { maxAge: number; tasks: ChildTask[] }[] = [
  { maxAge: 4, tasks: [
    { label: "Arrumar os brinquedos", icon: "toys" },
    { label: "Pôr a roupa suja no cesto", icon: "laundry" },
    { label: "Regar as plantas", icon: "plant" },
  ] },
  { maxAge: 6, tasks: [
    { label: "Fazer a cama", icon: "bed" },
    { label: "Pôr a mesa", icon: "table" },
    { label: "Arrumar os sapatos", icon: "shoes" },
  ] },
  { maxAge: 8, tasks: [
    { label: "Fazer a cama", icon: "bed" },
    { label: "Pôr e levantar a mesa", icon: "table" },
    { label: "Dobrar a roupa", icon: "fold" },
  ] },
  { maxAge: 99, tasks: [
    { label: "Preparar o lanche", icon: "snack" },
    { label: "Levar o lixo", icon: "trash" },
    { label: "Ajudar a cozinhar", icon: "cook" },
  ] },
];

/** Idade em anos completos numa data (por omissão, hoje). */
export function ageOn(birthDate: string | null | undefined, on = new Date()): number | null {
  if (!birthDate) return null;
  const b = new Date(`${birthDate}T12:00:00`);
  if (Number.isNaN(b.getTime())) return null;
  let age = on.getFullYear() - b.getFullYear();
  const beforeBirthday = on.getMonth() < b.getMonth() || (on.getMonth() === b.getMonth() && on.getDate() < b.getDate());
  if (beforeBirthday) age--;
  return age;
}

/** Três tarefas sugeridas para a idade. Sem data de nascimento, as dos 5–6 anos. */
export function suggestedTasks(birthDate: string | null | undefined, on = new Date()): ChildTask[] {
  const age = ageOn(birthDate, on) ?? 5;
  return (BY_AGE.find((b) => age <= b.maxAge) ?? BY_AGE[BY_AGE.length - 1]).tasks;
}
