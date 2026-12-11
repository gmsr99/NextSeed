import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { welcomeEmail, welcomeKind } from "../_shared/welcome.ts";
import { withCors } from "../_shared/cors.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";

// T-32: limite de pedidos por pessoa (em memória de cada instância)
const limiter = createRateLimiter(3, 60_000);

// Email de boas-vindas. I-45: sai depois de o adulto escolher o que usa
// (arranque), com o texto da NexSeed, da Financinhas ou das duas. O
// destinatário vem do JWT (não é falsificável) e a escolha lê-se da base de
// dados, não do pedido. Uma só vez por pessoa (user_metadata.welcome_sent_at).
// verify_jwt=true.

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "geral@nexseed.pt";
const SITE_URL = Deno.env.get("SITE_URL") ?? "https://nexseed.pt";
// Quem se registou antes desta versão já recebeu o email no registo
const SENT_AT_SIGNUP_BEFORE = "2026-12-05T11:52:36Z";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(withCors(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabaseUser = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user }, error: userErr } = await supabaseUser.auth.getUser();
    if (userErr || !user?.email) return json({ error: "Unauthorized" }, 401);

    if (!limiter.take(user.id)) return json({ error: "Muitos pedidos seguidos." }, 429);
    const meta = user.user_metadata ?? {};
    if (meta.welcome_sent_at) return json({ ok: true, skipped: "já enviado" });
    if (user.created_at && user.created_at < SENT_AT_SIGNUP_BEFORE) return json({ ok: true, skipped: "enviado no registo" });

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const [{ data: spacesRow }, { data: fam }] = await Promise.all([
      admin.from("user_spaces").select("spaces").eq("user_id", user.id).maybeSingle(),
      supabaseUser.from("families").select("name").limit(1).maybeSingle(),
    ]);
    const kind = welcomeKind(spacesRow?.spaces as string[] | null | undefined);
    const { subject, html } = welcomeEmail(kind, fam?.name ?? meta.family_name, SITE_URL);

    // Marca antes de enviar: se a marcação falhar, não sai email (para nunca sair repetido)
    const { error: markErr } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ...meta, welcome_sent_at: new Date().toISOString() },
    });
    if (markErr) throw markErr;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM_EMAIL, to: [user.email], subject, html }),
    });
    if (!res.ok) throw new Error(`Resend error: ${await res.text()}`);

    return json({ ok: true, kind });
  } catch (e) {
    console.error("send-welcome-email: erro");
    return json({ error: "Não foi possível enviar agora." }, 500);
  }
}));
