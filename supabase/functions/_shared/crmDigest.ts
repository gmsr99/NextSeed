// I-56 · Boletim de segunda do CRM (crm-weekly-digest). Só monta o texto e o
// HTML a partir de dados já lidos; sem Deno nem rede (testado no vitest).
// Só para a equipa. Sem dados de famílias: as famílias trazidas são números.

export interface DigestTask { org: string; o_que: string; prazo: string }
export interface DigestOpp { org: string; fase: string; voltar_em?: string | null; atualizado_em?: string }
export interface DigestPartner { org: string; registos: number; ativacoes: number }
export interface DigestData {
  semana: string; // segunda-feira, AAAA-MM-DD
  semana_tarefas: DigestTask[];
  atrasadas: DigestTask[];
  pausas: DigestOpp[];
  arrefecer: DigestOpp[];
  parceiros: DigestPartner[];
  revisao?: number | null; // pessoas para rever (só na 1.ª semana do trimestre)
}

const MAX = 5;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("pt-PT", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(/\./g, "");

function block<T>(title: string, items: T[], line: (t: T) => string): string[] {
  if (!items.length) return [];
  const out = [title, ...items.slice(0, MAX).map((t) => `• ${line(t)}`)];
  if (items.length > MAX) out.push(`e mais ${items.length - MAX}`);
  return [...out, ""];
}

/** É a primeira segunda-feira de um trimestre (jan, abr, jul, out)? */
export function isFirstWeekOfQuarter(monday: string): boolean {
  const d = new Date(`${monday}T12:00:00Z`);
  return [0, 3, 6, 9].includes(d.getUTCMonth()) && d.getUTCDate() <= 7;
}

export function digestText(d: DigestData): string {
  const lines = [
    `Boletim do CRM · semana de ${day(d.semana)}`, "",
    ...block("Tarefas desta semana", d.semana_tarefas, (t) => `${t.org}: ${t.o_que} (${day(t.prazo)})`),
    ...block("Atrasadas", d.atrasadas, (t) => `${t.org}: ${t.o_que} (desde ${day(t.prazo)})`),
    ...block("Pausas que voltam", d.pausas, (o) => `${o.org} (${o.voltar_em ? day(o.voltar_em) : "esta semana"})`),
    ...block("A arrefecer", d.arrefecer, (o) => `${o.org} (${o.fase.replace("_", " ")})`),
    ...block("Famílias trazidas na última semana", d.parceiros, (p) => `${p.org}: ${p.registos} registos, ${p.ativacoes} ativações`),
  ];
  if (d.revisao) lines.push(`Revisão anual: ${d.revisao} pessoas sem contacto há 24 meses (Definições do CRM).`, "");
  if (lines.length === 2) lines.push("Nada para esta semana. 🌱", "");
  lines.push("Recebes isto porque és da equipa NexSeed.");
  return lines.join("\n");
}

export function digestHtml(d: DigestData, site = "https://nexseed.pt"): string {
  const body = digestText(d).split("\n").map((l) =>
    l === "" ? "<br>" : l.startsWith("• ") ? `<li>${esc(l.slice(2))}</li>` : l.startsWith("e mais") ? `<p style="color:#666">${esc(l)}</p>` : `<p><strong>${esc(l)}</strong></p>`,
  ).join("").replace(/(<li>.*?<\/li>)+/g, (m) => `<ul>${m}</ul>`);
  return `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5">${body}<p><a href="${site}/equipa/crm">Abrir o CRM</a></p></div>`;
}
