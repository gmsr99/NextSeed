// Validação do pedido do email do plano (P-42, T-19). Sem dependências do
// Deno, para poder ser testada no vitest.

export const ATTACHMENT_KINDS = ["horario", "guia", "mapa", "folha", "financinhas", "leitura"] as const;
export type AttachmentKind = (typeof ATTACHMENT_KINDS)[number];

export const KIND_LABEL: Record<AttachmentKind, string> = {
  horario: "Horário da semana: a ordem dos blocos de cada dia",
  guia: "Guia de Atividades: o objetivo, como se faz e o que explicar",
  mapa: "Mapa da semana: uma página por criança, para marcar o que fez",
  folha: "Folha da semana: tudo numa página, para pôr no frigorífico",
  financinhas: "Financinhas: a aula da semana, o quiz e as atividades",
  leitura: "Guia de Leitura: os episódios e as perguntas",
};

/** Base64 de "%PDF": todos os anexos têm de ser PDF. */
const PDF_MAGIC_B64 = "JVBER";
/** Limite do Resend: 40 MB no total, já em base64. Ficamos abaixo. */
export const MAX_TOTAL_B64 = 30 * 1024 * 1024;
const FILENAME_RE = /^nexseed-[a-z0-9-]{1,60}\.pdf$/;
const B64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

export interface Attachment {
  kind: AttachmentKind;
  filename: string;
  content: string;
}

export type Parsed = { ok: true; weekLabel: string; attachments: Attachment[] } | { ok: false; error: string };

/**
 * Aceita o formato novo ({ weekLabel, attachments: [{kind, filename, content}] })
 * e o antigo (scheduleB64, guideB64…), que a app publicada ainda envia.
 * `to` e `familyId` do pedido são sempre ignorados: vêm do login.
 */
export function parseRequest(body: unknown): Parsed {
  if (!body || typeof body !== "object") return { ok: false, error: "Pedido inválido." };
  const b = body as Record<string, unknown>;
  const weekLabel = typeof b.weekLabel === "string" ? b.weekLabel.trim().slice(0, 80) : "";
  if (!weekLabel) return { ok: false, error: "Falta a semana." };

  let raw: { kind: unknown; filename: unknown; content: unknown }[] = [];
  if (Array.isArray(b.attachments)) {
    raw = b.attachments as typeof raw;
  } else {
    const legacy: [AttachmentKind, string, string][] = [
      ["horario", "scheduleB64", "scheduleName"], ["guia", "guideB64", "guideName"],
      ["leitura", "readingGuideB64", "readingGuideName"], ["mapa", "mapB64", "mapName"],
    ];
    for (const [kind, c, f] of legacy) if (b[c]) raw.push({ kind, content: b[c], filename: b[f] });
  }
  if (raw.length === 0 || raw.length > ATTACHMENT_KINDS.length) return { ok: false, error: "Anexos em falta ou a mais." };

  const seen = new Set<string>();
  const attachments: Attachment[] = [];
  let total = 0;
  for (const a of raw) {
    if (!ATTACHMENT_KINDS.includes(a.kind as AttachmentKind) || seen.has(a.kind as string)) return { ok: false, error: "Anexo desconhecido ou repetido." };
    if (typeof a.filename !== "string" || !FILENAME_RE.test(a.filename)) return { ok: false, error: "Nome de anexo inválido." };
    if (typeof a.content !== "string" || !a.content.startsWith(PDF_MAGIC_B64) || !B64_RE.test(a.content.slice(-64))) {
      return { ok: false, error: "Os anexos têm de ser PDF." };
    }
    total += a.content.length;
    if (total > MAX_TOTAL_B64) return { ok: false, error: "Os anexos são demasiado grandes." };
    seen.add(a.kind as string);
    attachments.push({ kind: a.kind as AttachmentKind, filename: a.filename, content: a.content });
  }
  return { ok: true, weekLabel, attachments };
}

/** Escapa texto para HTML (nome da família e semana entram no email). */
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
