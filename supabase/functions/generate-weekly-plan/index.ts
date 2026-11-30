import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Proxy autenticado para a API Gemini.
// O cliente (src/lib/geminiPlanner.ts e CreativeEngine.tsx) constrói o prompt e
// envia-o aqui; a chave Gemini vive APENAS como secret do servidor (GEMINI_API_KEY).
// verify_jwt=true garante que só utilizadores autenticados NexSeed podem invocar.
//
// Suporta `responseSchema` (structured output do Gemini) e `temperature` opcionais
// no corpo, para o chamador garantir o formato exato da resposta.

const GEMINI_MODEL = "gemini-2.5-flash";
// P-37 (30 nov): quando o Flash recusa por limite (429) ou está ocupado (503),
// tenta o Flash-Lite, que tem quota própria. Melhor uma atividade um pouco mais
// simples do que a família ficar sem conseguir regenerar.
const FALLBACK_MODEL = "gemini-2.5-flash-lite";
const MAX_PROMPT_CHARS = 80_000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// deno-lint-ignore no-explicit-any
async function callGemini(apiKey: string, prompt: string, generationConfig: Record<string, any>, model = GEMINI_MODEL) {
  return await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig,
      }),
    },
  );
}

function extractText(data: unknown): string {
  const parts = (data as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] })
    ?.candidates?.[0]?.content?.parts ?? [];
  const responsePart = parts.filter((p) => !p.thought).pop();
  return responsePart?.text ?? "[]";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  let body: { prompt?: unknown; responseSchema?: unknown; temperature?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Corpo inválido (JSON esperado)" }, 400);
  }

  const { prompt, responseSchema, temperature } = body;

  if (typeof prompt !== "string" || prompt.trim().length < 20) {
    return json({ error: "Campo 'prompt' em falta ou demasiado curto" }, 400);
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return json({ error: "Prompt demasiado longo" }, 413);
  }

  const key1 = Deno.env.get("GEMINI_API_KEY");
  const key2 = Deno.env.get("GEMINI_API_KEY_2");
  if (!key1) return json({ error: "GEMINI_API_KEY não configurada no servidor" }, 500);

  // deno-lint-ignore no-explicit-any
  const generationConfig: Record<string, any> = {
    responseMimeType: "application/json",
    temperature: typeof temperature === "number" ? temperature : 0.85,
    maxOutputTokens: 32768,
    // O "thinking" do 2.5 Flash está ON por defeito e adicionava ~50-60s de
    // latência (geração demorava ~75s → timeouts/UX partida). Desligado.
    thinkingConfig: { thinkingBudget: 0 },
  };
  if (responseSchema && typeof responseSchema === "object") {
    generationConfig.responseSchema = responseSchema;
  }

  try {
    const busy = (r: Response) => r.status === 429 || r.status === 503;
    // Ordem: Flash (chave 1, chave 2), depois Flash-Lite (chave 1, chave 2)
    const tries: [string, string][] = [[key1, GEMINI_MODEL]];
    if (key2) tries.push([key2, GEMINI_MODEL]);
    tries.push([key1, FALLBACK_MODEL]);
    if (key2) tries.push([key2, FALLBACK_MODEL]);
    let res = await callGemini(key1, prompt, generationConfig);
    for (const [key, model] of tries.slice(1)) {
      if (!busy(res)) break;
      await res.body?.cancel();
      res = await callGemini(key, prompt, generationConfig, model);
    }
    if (!res.ok) {
      const raw = await res.text();
      // O Gemini diz quanto esperar ("retryDelay": "37s") quando o limite é por minuto
      const retry = Number(raw.match(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/)?.[1] ?? NaN);
      const code = res.status === 429 ? "quota" : res.status === 503 || res.status >= 500 ? "busy" : "other";
      const status = code === "quota" ? 429 : code === "busy" ? 503 : 502;
      return json({
        error: `Gemini ${res.status}`, code, detail: raw.slice(0, 300),
        ...(Number.isFinite(retry) ? { retryAfter: retry } : {}),
      }, status);
    }
    const data = await res.json();
    return json({ text: extractText(data) }, 200);
  } catch (e) {
    return json({ error: `Falha ao contactar o Gemini: ${String((e as Error)?.message ?? e)}` }, 500);
  }
});
