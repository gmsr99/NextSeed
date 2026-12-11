import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { withCors } from "../_shared/cors.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";
import { validateCoverageItems } from "../_shared/coverageInput.ts";

// T-32: rajadas por pessoa (em memória) e quota diária de IA por família (BD)
const limiter = createRateLimiter(6, 60_000);
const DAILY_LIMIT = Number(Deno.env.get("AI_DAILY_LIMIT") ?? 300);

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY")!;
const GEMINI_MODEL = "gemini-2.5-flash";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface PortfolioItem {
  id: string;
  type: "activity" | "project";
  title: string;
  description: string | null;
  discipline: string | null;   // só atividades
  child_id: string | null;
  school_year: string;         // resolvido pelo cliente com base no child
}

interface CurriculumObjective {
  id: string;
  school_year: string;
  discipline_key: string;
  discipline_name: string;
  objective: string;
}

interface GeminiMatch {
  item_id: string;
  item_type: "activity" | "project";
  matches: { curriculum_id: string; confidence: number }[];
}

// ─── Gemini ───────────────────────────────────────────────────────────────────

async function matchWithGemini(
  items: PortfolioItem[],
  objectives: CurriculumObjective[]
): Promise<GeminiMatch[]> {
  const prompt = `És um assistente pedagógico do projeto NexSeed — ensino doméstico em Portugal.

Vais receber uma lista de ATIVIDADES/PROJETOS registados por uma família e uma lista de OBJETIVOS do Currículo NexSeed.
Para cada atividade/projeto, identifica quais objetivos foram trabalhados, com um valor de confiança de 0.0 a 1.0.

Regras:
- Só inclui matches com confiança >= 0.4
- Cada atividade/projeto pode ter 0 a 5 matches
- Baseia-te no título, descrição e disciplina para inferir o match
- Considera o ano escolar: só faz match com objetivos do mesmo ano

ATIVIDADES/PROJETOS:
${JSON.stringify(items.map((i) => ({
  id: i.id,
  type: i.type,
  title: i.title,
  description: i.description,
  discipline: i.discipline,
  school_year: i.school_year,
})), null, 2)}

OBJETIVOS DO CURRÍCULO NEXSEED:
${JSON.stringify(objectives.map((o) => ({
  id: o.id,
  school_year: o.school_year,
  discipline_key: o.discipline_key,
  objective: o.objective,
})), null, 2)}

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

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
      }),
    }
  );

  if (!res.ok) throw new Error(`Gemini error: ${res.status} ${await res.text()}`);

  const json = await res.json();
  const raw = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  return JSON.parse(raw) as GeminiMatch[];
}

// ─── Handler ──────────────────────────────────────────────────────────────────

serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    // B-10: a família vem do login, nunca do corpo do pedido. Este cliente usa o
    // JWT de quem chama, por isso a RLS só lhe mostra os dados da sua família.
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );

    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) return json({ error: "Sessão inválida" }, 401);

    if (!limiter.take(user.id)) return json({ error: "Muitos pedidos seguidos. Tentem daqui a um minuto." }, 429);

    const { data: family_id, error: famErr } = await userClient.rpc("my_family_id");
    if (famErr || !family_id) return json({ error: "Família não encontrada" }, 403);

    // O corpo pode ainda trazer family_id (versões antigas da app): é ignorado.
    let body: unknown;
    try { body = await req.json(); } catch { return json({ error: "Pedido inválido" }, 400); }
    const requested = validateCoverageItems((body as { items?: unknown })?.items) as PortfolioItem[] | null;
    if (!requested) return json({ error: "Pedido inválido" }, 400);

    // Conta na mesma quota diária de IA do plano (044)
    const { data: quota, error: quotaErr } = await userClient.rpc("ai_quota_take", { p_limit: DAILY_LIMIT });
    if (quotaErr && quotaErr.code !== "PGRST202" && quotaErr.code !== "42883") return json({ error: "Tentem outra vez daqui a pouco." }, 503);
    if (quota && (quota as { ok?: boolean }).ok === false) return json({ error: "Chegaram ao limite de pedidos à IA de hoje." }, 429);

    // Só itens que pertencem a esta família (visíveis com o JWT de quem chama)
    const askedActivities = requested.filter((i) => i.type === "activity").map((i) => i.id);
    const askedProjects   = requested.filter((i) => i.type === "project").map((i) => i.id);
    const [acts, projs] = await Promise.all([
      askedActivities.length
        ? userClient.from("activities").select("id").in("id", askedActivities)
        : Promise.resolve({ data: [], error: null }),
      askedProjects.length
        ? userClient.from("projects").select("id").in("id", askedProjects)
        : Promise.resolve({ data: [], error: null }),
    ]);
    if (acts.error) throw acts.error;
    if (projs.error) throw projs.error;
    const allowed = new Set([...(acts.data ?? []), ...(projs.data ?? [])].map((r: { id: string }) => r.id));
    const items = requested.filter((i) => allowed.has(i.id));
    if (!items.length) return json({ matched: 0, links: [] });

    // 1. Buscar objetivos NexSeed para os anos escolares presentes
    const schoolYears = [...new Set(items.map((i) => i.school_year).filter(Boolean))];

    const { data: objectives, error: objErr } = await supabase
      .from("nexseed_curriculum")
      .select("id, school_year, discipline_key, discipline_name, objective")
      .in("school_year", schoolYears)
      .eq("is_active", true);

    if (objErr) throw objErr;
    if (!objectives?.length) {
      return new Response(JSON.stringify({ matched: 0, links: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Apagar cobertura anterior dos itens enviados (re-análise limpa)
    const activityIds = items.filter((i) => i.type === "activity").map((i) => i.id);
    const projectIds  = items.filter((i) => i.type === "project").map((i) => i.id);

    if (activityIds.length) {
      await supabase.from("curriculum_coverage")
        .delete()
        .eq("family_id", family_id)
        .in("activity_id", activityIds);
    }
    if (projectIds.length) {
      await supabase.from("curriculum_coverage")
        .delete()
        .eq("family_id", family_id)
        .in("project_id", projectIds);
    }

    // 3. Gemini faz o match
    const validObjectives = new Set((objectives as CurriculumObjective[]).map((o) => o.id));
    const matches = (await matchWithGemini(items, objectives as CurriculumObjective[]))
      // A resposta do modelo só pode ligar itens e objetivos que lhe foram enviados
      .filter((m) => allowed.has(m.item_id))
      .map((m) => ({ ...m, matches: (m.matches ?? []).filter((x) => validObjectives.has(x.curriculum_id)) }));

    // 4. Guardar na BD
    const rows = matches.flatMap((m) =>
      m.matches.map((match) => ({
        family_id,
        activity_id: m.item_type === "activity" ? m.item_id : null,
        project_id:  m.item_type === "project"  ? m.item_id : null,
        curriculum_id: match.curriculum_id,
        confidence: match.confidence,
        source: "ai" as const,
      }))
    );

    if (rows.length) {
      const { error: insErr } = await supabase.from("curriculum_coverage").insert(rows);
      if (insErr) throw insErr;
    }

    return new Response(JSON.stringify({ matched: rows.length, links: rows }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    // Erro genérico para fora; no registo só o código, sem dados
    console.error("analyze-curriculum-coverage:", (err as { code?: string })?.code ?? "erro");
    return new Response(JSON.stringify({ error: "Não foi possível analisar agora. Tentem outra vez daqui a pouco." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}));
