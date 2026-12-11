import { describe, expect, it } from "vitest";
import { FALLBACK_MODELS, GEMINI_MODEL, failureStatus, runGeminiChain, type GeminiCall } from "../../../supabase/functions/_shared/geminiChain";

// T-30 · ordem das tentativas ao Gemini, sem rede.
const fake = (answers: Record<string, number[]>) => {
  const calls: string[] = [];
  const configs: Record<string, unknown>[] = [];
  const call: GeminiCall = async (key, model, config) => {
    calls.push(`${key}/${model}`);
    configs.push(config);
    const q = answers[`${key}/${model}`] ?? answers[model] ?? [200];
    const status = q.length > 1 ? q.shift()! : q[0];
    return new Response(status === 200 ? '{"ok":true}' : "{}", { status });
  };
  return { call, calls, configs };
};
const base = { config: { temperature: 0.8, thinkingConfig: { thinkingBudget: 0 } }, sleep: async () => {} };

describe("runGeminiChain", () => {
  it("Flash responde: uma só chamada", async () => {
    const f = fake({});
    const r = await runGeminiChain({ ...base, key1: "k1", key2: "k2", call: f.call });
    expect(r.model).toBe(GEMINI_MODEL);
    expect(f.calls).toEqual([`k1/${GEMINI_MODEL}`]);
  });

  it("Flash ocupado uma vez: tenta outra vez depois de esperar e chega", async () => {
    const f = fake({ [`k1/${GEMINI_MODEL}`]: [503, 200] });
    const r = await runGeminiChain({ ...base, key1: "k1", key2: "k2", call: f.call });
    expect(r.res.status).toBe(200);
    expect(f.calls).toEqual([`k1/${GEMINI_MODEL}`, `k1/${GEMINI_MODEL}`]);
  });

  it("caso de 11 dez: Flash ocupado nas duas chaves e o 1.º recurso não existe → passa ao seguinte", async () => {
    const f = fake({ [GEMINI_MODEL]: [503], [FALLBACK_MODELS[0]]: [404], [FALLBACK_MODELS[1]]: [200] });
    const r = await runGeminiChain({ ...base, key1: "k1", key2: "k2", call: f.call });
    expect(r.res.status).toBe(200);
    expect(r.model).toBe(FALLBACK_MODELS[1]);
    // o modelo que não existe não se tenta com a chave 2
    expect(f.calls).toEqual([
      `k1/${GEMINI_MODEL}`, `k1/${GEMINI_MODEL}`, `k2/${GEMINI_MODEL}`,
      `k1/${FALLBACK_MODELS[0]}`, `k1/${FALLBACK_MODELS[1]}`,
    ]);
  });

  it("os modelos de recurso vão sem thinkingConfig; o Flash leva-o", async () => {
    const f = fake({ [GEMINI_MODEL]: [429] });
    await runGeminiChain({ ...base, key1: "k1", call: f.call });
    expect(f.configs[0]).toHaveProperty("thinkingConfig");
    expect(f.configs.at(-1)).not.toHaveProperty("thinkingConfig");
    expect(f.configs.at(-1)).toHaveProperty("temperature", 0.8);
  });

  it("erro do pedido no Flash (400) não passa aos recursos", async () => {
    const f = fake({ [GEMINI_MODEL]: [400] });
    const r = await runGeminiChain({ ...base, key1: "k1", key2: "k2", call: f.call });
    expect(r.res.status).toBe(400);
    expect(f.calls).toHaveLength(1);
  });

  it("tudo ocupado ou inexistente: devolve 'ocupado' (503) à app, não um erro genérico", async () => {
    const f = fake({ [GEMINI_MODEL]: [503], [FALLBACK_MODELS[0]]: [404], [FALLBACK_MODELS[1]]: [404], [FALLBACK_MODELS[2]]: [404] });
    const r = await runGeminiChain({ ...base, key1: "k1", call: f.call });
    expect(r.res.status).toBe(404);
    expect(failureStatus(r.res.status, r.tried)).toBe(503);
    expect(failureStatus(400, [`${GEMINI_MODEL}:400`])).toBe(400);
  });
});
