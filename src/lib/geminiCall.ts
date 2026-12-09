// Chamada ao Gemini através da edge function `generate-weekly-plan` (P-37, 30 nov).
//
// Antes, qualquer falha aparecia como "Edge Function returned a non-2xx status
// code" e a app tentava outra vez logo a seguir, o que gastava mais quota.
// Agora lê o motivo, espera quando o limite é por minuto e explica à família o
// que se passa em linguagem simples.
import { supabase } from "@/lib/supabase";

export type GeminiFailure = "quota" | "daily" | "busy" | "session" | "other" | "trial_limit" | "familia";

export class GeminiError extends Error {
  readonly kind: GeminiFailure;
  readonly detail: string;
  constructor(message: string, kind: GeminiFailure, detail = "") {
    super(message);
    this.name = "GeminiError";
    this.kind = kind;
    this.detail = detail;
  }
}

export const GEMINI_MESSAGES: Record<GeminiFailure, string> = {
  quota:
    "O assistente da NexSeed chegou ao limite de pedidos por agora. Esperem um ou dois minutos e tentem outra vez; o plano que já têm não se perde. Se continuar, o limite do dia acabou e volta a funcionar amanhã.",
  daily: "A vossa família chegou ao limite de pedidos ao assistente por hoje. Amanhã volta a estar disponível; o plano que já têm não se perde.",
  busy: "O assistente da NexSeed está com muita procura neste momento. Tentem outra vez daqui a pouco; o plano que já têm não se perde.",
  session: "A sessão expirou. Recarreguem a página e tentem outra vez.",
  other: "O assistente da NexSeed não respondeu como devia. Tentem outra vez.",
  // I-58: semana de experiência (só com a faturação ligada)
  trial_limit: "Já geraram este plano muitas vezes nesta semana de experiência. Podem continuar a ajustá-lo à mão, atividade a atividade; o plano que têm não se perde.",
  familia: "O plano de outra semana faz parte do plano Família. O plano da vossa semana de experiência continua aqui, para ver e exportar.",
};

interface Classified {
  kind: GeminiFailure;
  /** Segundos que o Gemini pede para esperar, quando o diz */
  retryAfter?: number;
  detail: string;
}

/** Lê o motivo de uma falha: estado HTTP, corpo da edge function e texto do Gemini. */
export function classifyFailure(status: number | undefined, body: unknown, fallback = ""): Classified {
  const b = (body && typeof body === "object" ? body : {}) as { error?: unknown; detail?: unknown; code?: unknown; retryAfter?: unknown };
  const text = `${String(b.error ?? "")} ${String(b.detail ?? "")} ${fallback}`.trim();
  const gemini = Number(text.match(/Gemini (\d{3})/)?.[1] ?? 0);
  const delay = Number(b.retryAfter ?? text.match(/retry in ([\d.]+)\s*s/i)?.[1] ?? text.match(/"retryDelay":\s*"(\d+)s"/)?.[1] ?? NaN);
  const retryAfter = Number.isFinite(delay) && delay > 0 ? delay : undefined;
  let kind: GeminiFailure = "other";
  if (b.code === "trial_limit") kind = "trial_limit";
  else if (b.code === "familia") kind = "familia";
  else if (b.code === "daily_limit") kind = "daily";
  else if (b.code === "quota" || status === 429 || gemini === 429 || /RESOURCE_EXHAUSTED|quota/i.test(text)) kind = "quota";
  else if (b.code === "busy" || status === 503 || gemini === 503 || gemini === 500 || /UNAVAILABLE|overloaded|Falha ao contactar/i.test(text)) kind = "busy";
  else if (status === 401) kind = "session";
  return { kind, retryAfter, detail: text.slice(0, 300) };
}

/** Quanto esperar antes da tentativa seguinte (null = não voltar a tentar). */
export function retryDelayMs(c: Classified, attempt: number): number | null {
  if (c.kind === "session" || c.kind === "daily" || c.kind === "trial_limit" || c.kind === "familia") return null;
  if (c.kind === "other") return attempt === 0 ? 1000 : null;
  // Limite por minuto ou serviço ocupado: espera curta, duas vezes no máximo.
  // Se o Gemini pede mais de 30 s, é quase sempre o limite do dia: não vale a pena esperar.
  if (attempt >= 2) return null;
  if (c.retryAfter !== undefined) return c.retryAfter > 30 ? null : Math.ceil(c.retryAfter * 1000) + 500;
  return attempt === 0 ? 5000 : 15000;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function readFailure(error: unknown): Promise<Classified> {
  const ctx = (error as { context?: unknown })?.context;
  const message = (error as Error)?.message ?? String(error);
  if (ctx && typeof (ctx as Response).status === "number") {
    const res = ctx as Response;
    let body: unknown = null;
    try {
      body = await res.clone().json();
    } catch {
      try { body = { detail: await res.clone().text() }; } catch { /* sem corpo */ }
    }
    return classifyFailure(res.status, body, message);
  }
  return classifyFailure(undefined, null, message);
}

/**
 * Pede ao Gemini (via edge function) e devolve o texto da resposta.
 * Lança GeminiError com uma mensagem pronta a mostrar à família.
 */
export async function callGemini(body: {
  prompt: string; responseSchema?: unknown; temperature?: number;
  /** I-58: "plano" conta como uma geração do plano (semana de experiência); week_start = segunda-feira */
  purpose?: "plano"; week_start?: string;
}): Promise<string> {
  let last: Classified = { kind: "other", detail: "" };
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await supabase.functions.invoke("generate-weekly-plan", { body });
    if (!error && !data?.error) return String(data?.text ?? "");
    last = error ? await readFailure(error) : classifyFailure(200, data);
    const wait = retryDelayMs(last, attempt);
    if (wait === null) break;
    await sleep(wait);
  }
  console.warn("Gemini falhou:", last.kind, last.detail);
  throw new GeminiError(GEMINI_MESSAGES[last.kind], last.kind, last.detail);
}
