import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { FALLBACK_MODELS, GEMINI_MODEL, failureStatus, runGeminiChain } from "../_shared/geminiChain.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { withCors } from "../_shared/cors.ts";

// Proxy autenticado para a API Gemini.
// O cliente (src/lib/geminiPlanner.ts e CreativeEngine.tsx) constrói o prompt e
// envia-o aqui; a chave Gemini vive APENAS como secret do servidor (GEMINI_API_KEY).
// verify_jwt=true garante que só utilizadores autenticados NexSeed podem invocar.
//
// Suporta `responseSchema` (structured output do Gemini) e `temperature` opcionais
// no corpo, para o chamador garantir o formato exato da resposta.

// Modelo e recurso (P-37, T-30): supabase/functions/_shared/geminiChain.ts
// Relatório de segurança de 17 dez (M1): o maior prompt medido é o do plano
// com 2 crianças, manuais e temas do manual (P-54): 43 124 caracteres (o caso
// extremo, o ano inteiro "em progresso", dá 48 771; a Financinhas no máximo
// 7 722). Limite = 43 124 + 30%, arredondado para cima.
const MAX_PROMPT_CHARS = 57_000;
// T-18 (3 dez): pedidos à IA por família e por dia (plano, regenerações e
// Financinhas). Protege a quota do Gemini de todas as famílias. 40 por omissão
// (M1, 17 dez): chega para gerar e ajustar o plano e as aulas de uma semana.
const DAILY_LIMIT = Number(Deno.env.get("AI_DAILY_LIMIT") ?? 40);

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

async function callGemini(apiKey: string, prompt: string, generationConfig: Record<string, unknown>, model = GEMINI_MODEL) {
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

Deno.serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  let body: { prompt?: unknown; responseSchema?: unknown; temperature?: unknown; purpose?: unknown; week_start?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Corpo inválido (JSON esperado)" }, 400);
  }

  const { prompt, responseSchema, temperature, purpose, week_start } = body;
  // I-58: uma geração do plano (para a semana de experiência). Valida-se aqui.
  const isPlan = purpose === "plano";
  if (isPlan && (typeof week_start !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(week_start))) {
    return json({ error: "Pedido inválido.", code: "other" }, 400);
  }

  if (typeof prompt !== "string" || prompt.trim().length < 20) {
    return json({ error: "Campo 'prompt' em falta ou demasiado curto" }, 400);
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return json({ error: "Prompt demasiado longo" }, 413);
  }

  const key1 = Deno.env.get("GEMINI_API_KEY");
  const key2 = Deno.env.get("GEMINI_API_KEY_2");
  if (!key1) {
    console.error("GEMINI_API_KEY em falta");
    return json({ error: "O assistente não está disponível neste momento.", code: "other" }, 500);
  }

  // A família vem do login (JWT), nunca do pedido
  const auth = req.headers.get("Authorization") ?? "";
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: quota, error: quotaErr } = await userClient.rpc("ai_quota_take", { p_limit: DAILY_LIMIT });
  if (quotaErr) {
    // Sem sessão (chave pública) a função de quota é recusada: não passa
    if (quotaErr.code === "42501") return json({ error: "Sessão em falta.", code: "session" }, 401);
    // Qualquer outro erro da quota (incluindo a função não existir) não passa:
    // a 044 está aplicada (relatório de segurança de 17 dez, B2)
    console.error("quota:", quotaErr.code);
    return json({ error: "Não foi possível confirmar a conta. Tentem outra vez.", code: "other" }, 503);
  } else if (quota && quota.ok === false) {
    if (quota.reason === "sem_familia") return json({ error: "Sem família associada a esta conta.", code: "other" }, 403);
    return json({
      error: "Chegaram ao limite de pedidos ao assistente por hoje. Amanhã volta a estar disponível.",
      code: "daily_limit",
    }, 429);
  }

  // I-58: semana de experiência. Conta cada geração do plano; só trava com a
  // faturação ligada (outra semana sem o Família, ou o teto de gerações).
  // Sem a migração 056, segue como antes.
  if (isPlan) {
    const { data: trial, error: trialErr } = await userClient.rpc("trial_take", { p_week: week_start });
    if (!trialErr && trial && trial.ok === false) {
      if (trial.reason === "limite") {
        return json({ error: "Já geraram este plano muitas vezes nesta semana de experiência. Podem continuar a ajustá-lo à mão, atividade a atividade.", code: "trial_limit" }, 429);
      }
      if (trial.reason === "familia") {
        return json({ error: "O plano de outra semana faz parte do plano Família.", code: "familia" }, 402);
      }
      if (trial.reason === "semana") return json({ error: "Pedido inválido.", code: "other" }, 400);
    } else if (trialErr && trialErr.code !== "PGRST202" && trialErr.code !== "42883") {
      console.error("experiência:", trialErr.code);
    }
  }

  const generationConfig: Record<string, unknown> = {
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

  // T-30: diagnóstico pequeno (só com login e dentro da quota diária): que
  // modelos respondem agora com a chave 1. Não usa o texto do pedido.
  if (purpose === "diagnostico") {
    const out: Record<string, number> = {};
    for (const m of [GEMINI_MODEL, ...FALLBACK_MODELS]) {
      const r = await callGemini(key1, 'Responde só com o JSON {"ok": true}', { responseMimeType: "application/json" }, m);
      out[m] = r.status;
      await r.body?.cancel();
    }
    return json({ modelos: out }, 200);
  }

  try {
    const { res, model: used, tried } = await runGeminiChain({
      key1, key2, config: generationConfig,
      call: (key, model, config) => callGemini(key, prompt, config, model),
      log: (m) => console.warn(m),
    });
    if (!res.ok) {
      const raw = await res.text();
      // O Gemini diz quanto esperar ("retryDelay": "37s") quando o limite é por minuto
      const retry = Number(raw.match(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/)?.[1] ?? NaN);
      const st = failureStatus(res.status, tried);
      const code = st === 429 ? "quota" : st === 503 || st >= 500 ? "busy" : "other";
      const status = code === "quota" ? 429 : code === "busy" ? 503 : 502;
      // Só o estado, o nosso código e os modelos tentados: nunca o texto (B1)
      console.error("Gemini", res.status, code, tried.join(" "));
      return json({
        error: `Gemini ${res.status}`, code,
        ...(Number.isFinite(retry) ? { retryAfter: retry } : {}),
      }, status);
    }
    const data = await res.json();
    return json({ text: extractText(data), model: used }, 200);
  } catch (e) {
    console.error("Falha ao contactar o Gemini:", String((e as Error)?.message ?? e));
    return json({ error: "Não foi possível contactar o assistente. Tentem outra vez daqui a pouco.", code: "busy" }, 503);
  }
}));
