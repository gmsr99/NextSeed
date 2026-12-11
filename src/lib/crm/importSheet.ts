// I-56 · Importação do Sheet "NexSeed | Afiliados e parceiros" exportado em CSV.
// Colunas: Nome | Segmento | Tipo | País | Canal principal | Ligação pública |
// Público | Alcance aproximado | Produto | Encaixe (1-3) | Prioridade | Estado |
// Notas | Fonte. O cabeçalho lê-se por nome (sem acentos nem maiúsculas).
// Os rótulos passam a chaves; "—" e vazio contam como vazio; Segmento e Fonte
// vão para as notas; "Não contactar" fica em nao_contactar com marca_financeira;
// Público é texto livre (vai para as notas se não bater com as chaves). A BD
// volta a validar tudo (crm_import_preview / crm_import_commit).

export interface ImportRow {
  nome: string;
  tipo: string | null;
  pais: string | null;
  canal: string | null;
  ligacao: string | null;
  publico: string[];
  alcance: string | null;
  produto: string | null;
  encaixe: string | null;
  prioridade: string | null;
  notas: string | null;
  nao_contactar?: boolean;
  marca_financeira?: boolean;
}
export interface ParsedRow { row: ImportRow; changes: string[] }
export interface ParsedFile { rows: ParsedRow[]; warnings: string[]; missing: string[]; encoding: "utf-8" | "windows-1252" }

/** minúsculas, sem acentos, só letras e números separados por "_" */
export function norm(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

const EMPTY = new Set(["", "—", "–", "-", "n/a", "na"]);
function clean(v: string | undefined): string | null {
  const t = (v ?? "").trim();
  return EMPTY.has(t.toLowerCase()) ? null : t;
}

type Field = keyof ImportRow | "segmento" | "estado" | "fonte";
const HEADERS: Record<string, Field> = {
  nome: "nome", segmento: "segmento", tipo: "tipo", pais: "pais", canal_principal: "canal", canal: "canal",
  ligacao_publica: "ligacao", ligacao: "ligacao", publico: "publico", alcance_aproximado: "alcance", alcance: "alcance",
  produto: "produto", encaixe_1_3: "encaixe", encaixe: "encaixe", prioridade: "prioridade", estado: "estado", notas: "notas", fonte: "fonte",
};

const TYPES: Record<string, string> = {
  comunidade_ensino_domestico: "comunidade_ensino_domestico", comunidade_de_ensino_domestico: "comunidade_ensino_domestico", comunidade: "comunidade_ensino_domestico",
  grupo_online: "grupo_online", grupo: "grupo_online",
  criadora_conteudo: "criadora_conteudo", criadora_de_conteudo: "criadora_conteudo", criador_de_conteudo: "criadora_conteudo", criadora_de_conteudos: "criadora_conteudo",
  associacao: "associacao",
  escola_projeto_educativo: "escola_projeto_educativo", escola_ou_projeto_educativo: "escola_projeto_educativo", escola: "escola_projeto_educativo", projeto_educativo: "escola_projeto_educativo",
  literacia_financeira: "literacia_financeira",
  media_podcast: "media_podcast", media_ou_podcast: "media_podcast", media: "media_podcast", podcast: "media_podcast",
  parceiro_institucional: "parceiro_institucional", institucional: "parceiro_institucional",
  marca: "marca", pessoa: "pessoa",
};
const COUNTRIES: Record<string, string> = { pt: "PT", portugal: "PT", br: "BR", brasil: "BR", brazil: "BR" };
const CHANNELS: Record<string, string> = {
  instagram: "instagram", facebook: "facebook", whatsapp: "whatsapp", youtube: "youtube", site: "site", website: "site", blog: "site",
  email: "email", e_mail: "email", presencial: "presencial", evento: "presencial",
};
const PRODUCTS: Record<string, string> = { nexseed: "nexseed", financinhas: "financinhas", ambos: "ambos", os_dois: "ambos", as_duas: "ambos" };
const AUDIENCE: Record<string, string> = {
  ensino_domestico: "ensino_domestico", homeschooling: "ensino_domestico", afterschooling: "afterschooling",
  financinhas: "financinhas", literacia_financeira: "financinhas",
};

function mapped(kind: string, raw: string | null, dict: Record<string, string>, changes: string[]): string | null {
  if (raw == null) return null;
  const key = dict[norm(raw)];
  if (key) {
    if (key !== raw) changes.push(`${kind} "${raw}" → ${key}`);
    return key;
  }
  return raw; // a BD recusa e diz o valor e os aceites
}

/** "12 000", "12.000", "12k", "1,2 mil", "~5000" → "12000"; senão devolve o original (a BD recusa) */
export function parseReach(raw: string | null): string | null {
  if (raw == null) return null;
  let t = raw.toLowerCase().replace(/[~≈+]/g, "").trim();
  t = t.replace(/(\d)[\s.](?=\d{3}(\D|$))/g, "$1");
  const m = /^(\d+(?:,\d+)?)\s*(k|mil|m|milhoes|milhões)?$/.exec(t);
  if (!m) return raw;
  let n = Number(m[1].replace(",", "."));
  if (m[2] === "k" || m[2] === "mil") n *= 1000;
  else if (m[2]) n *= 1_000_000;
  return String(Math.round(n));
}

/** Lê o CSV (vírgulas, ponto e vírgula ou tabulação; aspas; quebras de linha dentro de aspas). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const count = (ch: string) => firstLine.split(ch).length - 1;
  const sep = count(";") > count(",") ? ";" : count("\t") > count(",") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"' && cell === "") q = true; // aspas só no início da célula abrem texto entre aspas
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

/** UTF-8 (com ou sem BOM) ou, se não for, Windows-1252 (Excel). */
export function decodeBytes(bytes: Uint8Array): { text: string; encoding: "utf-8" | "windows-1252" } {
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), encoding: "utf-8" };
  } catch {
    return { text: new TextDecoder("windows-1252").decode(bytes), encoding: "windows-1252" };
  }
}

export function parseSheet(text: string, encoding: "utf-8" | "windows-1252" = "utf-8"): ParsedFile {
  const table = parseCsv(text);
  const warnings: string[] = [];
  if (encoding === "windows-1252") warnings.push("O ficheiro vinha em Windows-1252 (Excel): foi convertido para UTF-8.");
  if (!table.length) return { rows: [], warnings: ["O ficheiro está vazio."], missing: ["Nome"], encoding };
  const header: (Field | null)[] = table[0].map((h) => HEADERS[norm(h)] ?? null);
  const extra = table[0].filter((_, i) => header[i] == null).map((h) => h.trim()).filter(Boolean);
  if (extra.length) warnings.push(`Colunas ignoradas: ${extra.join(", ")}.`);
  if (!header.includes("nome")) return { rows: [], warnings, missing: ["Nome"], encoding };

  const rows: ParsedRow[] = [];
  for (const cells of table.slice(1)) {
    const get = (k: Field) => { const i = header.indexOf(k); return i < 0 ? null : clean(cells[i]); };
    const changes: string[] = [];
    const notes: string[] = [];
    const segmento = get("segmento");
    if (segmento) { notes.push(`Segmento: ${segmento}`); changes.push("Segmento vai para as notas"); }
    const fonte = get("fonte");
    if (fonte) { notes.push(`Fonte: ${fonte}`); changes.push("Fonte vai para as notas"); }

    const publicoRaw = get("publico");
    let publico: string[] = [];
    if (publicoRaw) {
      const parts = publicoRaw.split(/[,;/+]|\se\s/).map((p) => AUDIENCE[norm(p)] ?? null);
      if (parts.length && parts.every((p) => p !== null)) {
        publico = [...new Set(parts as string[])];
        changes.push(`Público "${publicoRaw}" → ${publico.join(", ")}`);
      } else {
        notes.push(`Público: ${publicoRaw}`);
        changes.push("Público é texto livre: vai para as notas");
      }
    }
    const estado = get("estado");
    const naoContactar = !!estado && norm(estado) === "nao_contactar";
    if (naoContactar) changes.push('Estado "Não contactar" → nao_contactar (marca financeira)');
    else if (estado) changes.push(`Estado "${estado}" ignorado (calculado pelas oportunidades)`);

    const alcanceRaw = get("alcance");
    const alcance = parseReach(alcanceRaw);
    if (alcanceRaw && alcance !== alcanceRaw) changes.push(`Alcance "${alcanceRaw}" → ${alcance}`);
    const prioridadeRaw = get("prioridade");
    const prioridade = prioridadeRaw ? prioridadeRaw.toUpperCase() : null;
    if (prioridadeRaw && prioridade !== prioridadeRaw) changes.push(`Prioridade "${prioridadeRaw}" → ${prioridade}`);
    const notas = get("notas");
    if (notas) notes.push(notas);

    const paisRaw = get("pais");
    let pais: string | null = null;
    if (paisRaw) {
      pais = COUNTRIES[norm(paisRaw)] ?? "outro";
      if (pais !== paisRaw) changes.push(`País "${paisRaw}" → ${pais}`);
    }

    const row: ImportRow = {
      nome: get("nome") ?? "",
      tipo: mapped("Tipo", get("tipo"), TYPES, changes),
      pais,
      canal: mapped("Canal", get("canal"), CHANNELS, changes),
      ligacao: get("ligacao"),
      publico,
      alcance,
      produto: mapped("Produto", get("produto"), PRODUCTS, changes),
      encaixe: get("encaixe"),
      prioridade,
      notas: notes.length ? notes.join("\n") : null,
      ...(naoContactar ? { nao_contactar: true, marca_financeira: true } : {}),
    };
    rows.push({ row, changes });
  }
  return { rows, warnings, missing: [], encoding };
}
