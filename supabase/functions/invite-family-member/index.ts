import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "geral@nexseed.pt";
const SITE_URL = Deno.env.get("SITE_URL") ?? "https://nexseed.pt";
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,}$/i;
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const MAX_INVITES_PER_DAY = 10;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    // Cliente com JWT do utilizador chamador
    const supabaseUser = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    // Cliente admin
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verificar utilizador autenticado
    const { data: { user }, error: userErr } = await supabaseUser.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    // Obter family_id e nome da família
    const { data: familyId } = await supabaseUser.rpc("my_family_id");
    if (!familyId) {
      return new Response(JSON.stringify({ error: "Família não encontrada" }), { status: 404, headers: corsHeaders });
    }

    // Rate limit: máximo de convites por família por dia (anti-abuso do envio de emails)
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    const { count: invitesToday } = await supabaseAdmin
      .from("family_invites")
      .select("id", { count: "exact", head: true })
      .eq("family_id", familyId)
      .gte("created_at", since.toISOString());
    if ((invitesToday ?? 0) >= MAX_INVITES_PER_DAY) {
      return new Response(
        JSON.stringify({ error: `Limite diário de convites atingido (${MAX_INVITES_PER_DAY}). Tenta novamente amanhã.` }),
        { status: 429, headers: corsHeaders }
      );
    }

    // T-19 (3 dez): só o responsável da conta convida
    const { data: familyData } = await supabaseUser
      .from("families")
      .select("name, user_id, email")
      .eq("id", familyId)
      .single();
    if (!familyData || familyData.user_id !== user.id) {
      return new Response(JSON.stringify({ error: "Só o responsável da conta pode convidar." }), { status: 403, headers: corsHeaders });
    }
    const familyName = escapeHtml(familyData.name ?? "a família");

    const body = await req.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return new Response(JSON.stringify({ error: "Email inválido" }), { status: 400, headers: corsHeaders });
    }
    if (email === (user.email ?? "").toLowerCase() || email === (familyData.email ?? "").toLowerCase()) {
      return new Response(JSON.stringify({ error: "Este email já é o da conta." }), { status: 400, headers: corsHeaders });
    }
    const { count: already } = await supabaseAdmin
      .from("family_members").select("id", { count: "exact", head: true })
      .eq("family_id", familyId).eq("email", email);
    if ((already ?? 0) > 0) {
      return new Response(JSON.stringify({ error: "Esta pessoa já faz parte da família." }), { status: 409, headers: corsHeaders });
    }

    // T-16/T-19: o convite fica registado ANTES de criar a conta (generateLink),
    // para o trigger da 043 não lhe dar uma família própria
    await supabaseAdmin.from("family_invites").upsert({
      family_id: familyId,
      email: email.toLowerCase(),
      invited_by: user.id,
      status: "pending",
    }, { onConflict: "family_id,email" });

    // Gera o link de convite sem enviar email (Supabase Admin)
    const { data: linkData, error: linkErr } = await supabaseAdmin.auth.admin.generateLink({
      type: "invite",
      email,
      options: {
        data: { family_id: familyId },
        redirectTo: `${SITE_URL}/accept-invite`,
      },
    });

    if (linkErr || !linkData?.properties?.action_link) {
      console.error("generateLink:", linkErr?.status, linkErr?.message);
      // Conta que já existe: o convite por link não serve; a pessoa entra e aceita na app
      const exists = /already|registered|exists/i.test(linkErr?.message ?? "");
      return new Response(
        JSON.stringify({ error: exists
          ? "Este email já tem conta na NexSeed. Para juntar contas, falem connosco."
          : "Não foi possível preparar o convite. Tentem outra vez daqui a pouco." }),
        { status: exists ? 409 : 400, headers: corsHeaders }
      );
    }

    const inviteLink = linkData.properties.action_link;

    // Envia email via Resend com template branded
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [email],
        subject: `Convite para juntar-te à família ${familyData.name ?? ""} no NexSeed`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h1 style="color:#2D4A2D;">NexSeed 🌱</h1>
            <p>Olá!</p>
            <p>Foste convidado(a) para te juntares à família <strong>${familyName}</strong> no NexSeed — a plataforma de homeschooling.</p>
            <p>Clica no botão abaixo para criar a tua conta e começar:</p>
            <div style="margin:32px 0;">
              <a href="${inviteLink}"
                style="background:#2D4A2D;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
                Aceitar convite
              </a>
            </div>
            <p style="color:#6B7280;font-size:13px;">
              Se não esperavas este convite, podes ignorar este email.
            </p>
            <hr style="border:none;border-top:1px solid #E5E7EB;margin:24px 0;" />
            <p style="color:#9CA3AF;font-size:12px;">NexSeed · Plataforma de Homeschooling</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      console.error("Resend", res.status, (await res.text()).slice(0, 300));
      return new Response(JSON.stringify({ error: "O email do convite não saiu. Tentem outra vez daqui a pouco." }), { status: 502, headers: corsHeaders });
    }


    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("invite-family-member:", String((e as Error)?.message ?? e));
    return new Response(JSON.stringify({ error: "Não foi possível enviar o convite. Tentem outra vez daqui a pouco." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
