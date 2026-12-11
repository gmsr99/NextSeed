import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { EXPORT_TABLES } from "../_shared/exportTables.ts";
import { withCors } from "../_shared/cors.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";

// T-32: limite de pedidos por pessoa (em memória de cada instância)
const limiter = createRateLimiter(3, 60_000);

// Export de dados RGPD (FASE 4.5) — devolve um JSON com todos os dados da
// família. Usa o JWT do próprio utilizador, por isso a RLS garante que só
// saem dados a que ele tem acesso. verify_jwt=true.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Método não permitido" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
  );

  const { data: { user }, error: userErr } = await userClient.auth.getUser();
  if (userErr || !user) {
    return new Response(JSON.stringify({ error: "Sessão inválida" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // T-32: filtro sempre explícito pela família ou pela pessoa (a equipa lê
  // algumas tabelas de todas as famílias). Best-effort por tabela.
  if (!limiter.take(user.id)) {
    return new Response(JSON.stringify({ error: "Muitos pedidos seguidos. Tentem daqui a um minuto." }), {
      status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const { data: myFamily } = await userClient.rpc("my_family_id");
  const data: Record<string, unknown[]> = {};
  for (const t of EXPORT_TABLES) {
    let q = userClient.from(t.table).select(t.select ?? "*");
    if (t.filter.kind === "family") {
      if (!myFamily) { data[t.table] = []; continue; }
      q = q.eq(t.table === "families" ? "id" : "family_id", myFamily);
    } else if (t.filter.kind === "user") {
      q = q.eq(t.filter.column ?? "user_id", user.id);
    }
    const { data: rows, error } = await q;
    data[t.table] = error ? [] : (rows ?? []);
  }

  const payload = {
    app: "NexSeed",
    exported_at: new Date().toISOString(),
    requested_by: user.email ?? user.id,
    data,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}));
