// P-05 · MEDIÇÃO TEMPORÁRIA (noite 5, 11 dez 2026). Apagar depois de medir.
//
// Mede a análise de cobertura (analyze-curriculum-coverage) com e sem o
// "thinking" do Gemini 2.5 Flash, com o MESMO pedido, sobre atividades
// FICTÍCIAS (nunca dados de famílias). Não grava nada na base de dados.
// Só a conta de demonstração a pode chamar (verify_jwt + email do login).
import { createClient } from "jsr:@supabase/supabase-js@2";

const DEMO = "teste.automatico@nexseed.pt";
const MODEL = "gemini-2.5-flash";

// Atividades fictícias, como as registaria uma família (2.º ano)
const ITEMS = [
  ["Ditado de palavras com ch e x", "Ditado de 10 palavras; corrigimos juntos as trocas entre ch e x.", "portuguese"],
  ["Leitura de 'O Principezinho', cap. 2", "Leu em voz alta duas páginas e recontou o que aconteceu.", "portuguese"],
  ["Escrevemos uma carta à avó", "Carta com saudação, três frases e despedida, sobre o fim de semana.", "portuguese"],
  ["Contas de somar com transporte", "Somas de dois algarismos com transporte usando o ábaco.", "math"],
  ["Tabuada do 2 e do 5 a cantar", "Cantou a tabuada e fez um jogo de cartas com os resultados.", "math"],
  ["Medir a mesa com palmos e com a régua", "Comparou medidas com palmos e em centímetros.", "math"],
  ["Mercado de brincar com moedas", "Pagou e deu trocos com moedas de 1, 2 e 5 euros.", "math"],
  ["Ciclo da água num frasco", "Montámos um frasco com água quente e gelo e vimos a condensação.", "science"],
  ["Plantar feijões no algodão", "Registou o crescimento durante uma semana com desenhos.", "science"],
  ["Visita ao quartel dos bombeiros", "Conversa sobre profissões e segurança em casa.", "world"],
  ["Pintura com aguarelas: o outono", "Misturou cores quentes e falou das folhas que caem.", "expression"],
  ["Jogo da macaca no quintal", "Saltar ao pé-coxinho e contar as casas.", "expression"],
].map(([title, description, discipline], i) => ({
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, type: "activity", title, description, discipline, school_year: "2º ano",
}));

function prompt(objectives: { id: string; school_year: string; discipline_key: string; objective: string }[]) {
  // Igual ao de analyze-curriculum-coverage (matchWithGemini)
  return `És um assistente pedagógico do projeto NexSeed — ensino doméstico em Portugal.

Vais receber uma lista de ATIVIDADES/PROJETOS registados por uma família e uma lista de OBJETIVOS do Currículo NexSeed.
Para cada atividade/projeto, identifica quais objetivos foram trabalhados, com um valor de confiança de 0.0 a 1.0.

Regras:
- Só inclui matches com confiança >= 0.4
- Cada atividade/projeto pode ter 0 a 5 matches
- Baseia-te no título, descrição e disciplina para inferir o match
- Considera o ano escolar: só faz match com objetivos do mesmo ano

ATIVIDADES/PROJETOS:
${JSON.stringify(ITEMS, null, 2)}

OBJETIVOS DO CURRÍCULO NEXSEED:
${JSON.stringify(objectives.map((o) => ({ id: o.id, school_year: o.school_year, discipline_key: o.discipline_key, objective: o.objective })), null, 2)}

Responde APENAS com JSON válido, sem markdown, neste formato exato:
[
  {
    "item_id": "<id da atividade/projeto>",
    "item_type": "activity" | "project",
    "matches": [
      { "curriculum_id": "<id do objetivo>", "confidence": 0.85 }
    ]
  }
]`;
}

Deno.serve(async (req) => {
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user || user.email !== DEMO) return json({ error: "não" }, 403);

  const { mode } = await req.json().catch(() => ({})) as { mode?: string };
  if (mode !== "com" && mode !== "sem") return json({ error: "mode: com | sem" }, 400);

  const { data: objectives, error } = await userClient.from("nexseed_curriculum")
    .select("id, school_year, discipline_key, objective").eq("school_year", "2º ano").eq("is_active", true);
  if (error) return json({ error: error.message }, 500);

  // "com" = o que a função faz hoje (thinking ligado por omissão); "sem" = thinkingBudget 0
  const generationConfig: Record<string, unknown> = { temperature: 0.1, responseMimeType: "application/json" };
  if (mode === "sem") generationConfig.thinkingConfig = { thinkingBudget: 0 };

  const t0 = Date.now();
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${Deno.env.get("GEMINI_API_KEY")}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt(objectives ?? []) }] }], generationConfig }),
  });
  const ms = Date.now() - t0;
  if (!r.ok) return json({ mode, ms, status: r.status });
  const data = await r.json();
  const parts = (data.candidates?.[0]?.content?.parts ?? []) as { text?: string; thought?: boolean }[];
  const text = parts.filter((p) => !p.thought).pop()?.text ?? "[]";
  let matches: unknown = null;
  let parseOk = true;
  try { matches = JSON.parse(text); } catch { parseOk = false; }
  return json({ mode, ms, status: 200, usage: data.usageMetadata ?? null, parseOk, matches, objectives: (objectives ?? []).map((o) => ({ id: o.id, d: o.discipline_key, o: o.objective })) });
});
