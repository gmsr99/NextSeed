// T-30 · Ordem das tentativas ao Gemini (generate-weekly-plan). Puro: recebe a
// função que chama o modelo, para se poder testar sem rede.
//
// P-37 (30 nov): quando o Flash recusa por limite (429) ou está ocupado (503),
// tenta um modelo mais leve, que tem quota própria. Melhor uma atividade um
// pouco mais simples do que a família ficar sem conseguir regenerar.
// T-30 (11 dez): o "gemini-2.5-flash-lite" passou a responder 404 e o recurso
// deixou de funcionar (o 1.º plano saía com as atividades-base quando o Flash
// estava ocupado). Agora é uma lista: num modelo de recurso, 404 (não existe)
// ou 400 (recusa a configuração) passa ao seguinte. "-latest" são os nomes que
// a Google mantém atualizados.

export const GEMINI_MODEL = "gemini-2.5-flash";
export const FALLBACK_MODELS = ["gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-flash-latest"];

export type GeminiCall = (key: string, model: string, config: Record<string, unknown>) => Promise<Response>;

const busy = (r: Response) => r.status === 429 || r.status === 503;

/**
 * Flash (chave 1; se estiver ocupado, mais uma vez depois de `waitMs`; chave 2),
 * depois cada modelo de recurso (chave 1, chave 2). Os modelos de recurso vão
 * sem `thinkingConfig` (cada um com o seu valor por omissão).
 */
export async function runGeminiChain(opts: {
  key1: string;
  key2?: string | null;
  config: Record<string, unknown>;
  call: GeminiCall;
  waitMs?: number;
  sleep?: (ms: number) => Promise<void>;
  log?: (msg: string) => void;
}): Promise<{ res: Response; model: string; tried: string[] }> {
  const { key1, key2, config, call } = opts;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const { thinkingConfig: _ignored, ...fallbackConfig } = config;

  type Try = { key: string; model: string; fallback: boolean; wait?: number };
  const tries: Try[] = [{ key: key1, model: GEMINI_MODEL, fallback: false, wait: opts.waitMs ?? 1500 }];
  if (key2) tries.push({ key: key2, model: GEMINI_MODEL, fallback: false });
  for (const model of FALLBACK_MODELS) {
    tries.push({ key: key1, model, fallback: true });
    if (key2) tries.push({ key: key2, model, fallback: true });
  }

  let res = await call(key1, GEMINI_MODEL, config);
  let used = GEMINI_MODEL;
  let onFallback = false;
  const tried = [`${GEMINI_MODEL}:${res.status}`];
  const missing = new Set<string>();
  for (const t of tries) {
    const next = busy(res) || (onFallback && (res.status === 404 || res.status === 400));
    if (!next) break;
    if (onFallback && (res.status === 404 || res.status === 400)) missing.add(used);
    if (missing.has(t.model)) continue;
    opts.log?.(`Gemini ${res.status} em ${used} → ${t.model}`);
    await res.body?.cancel();
    if (t.wait) await sleep(t.wait);
    res = await call(t.key, t.model, t.fallback ? fallbackConfig : config);
    used = t.model;
    onFallback = t.fallback;
    tried.push(`${t.model}:${res.status}`);
  }
  return { res, model: used, tried };
}

/**
 * Estado a devolver à app quando tudo falhou. Se o Flash estava ocupado e o
 * último recurso só falhou por não existir (404/400), a família vê "ocupado,
 * tentem daqui a pouco" (503), não um erro genérico.
 */
export function failureStatus(status: number, tried: string[]): number {
  const wasBusy = tried.some((t) => /:(429|503)$/.test(t));
  return wasBusy && (status === 404 || status === 400) ? 503 : status;
}
