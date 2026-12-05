// Email do plano da semana (P-42, T-19, 3 dez 2026).
// - A família e os destinatários vêm do login (JWT): o responsável e os
//   membros da família. O "to" e o "familyId" do pedido são ignorados.
// - Só para os adultos que usam a NexSeed (I-45): quem escolheu só a
//   Financinhas não recebe o plano.
// - Anexos: só PDF, de uma lista fechada de tipos, com limite de tamanho.
// - Limite de envios por família e por dia (migração 045, usage_take).
// verify_jwt=true.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { escapeHtml, KIND_LABEL, parseRequest } from "./lib.ts";
import { receivesNexseed, spacesByUser, type SpacesRow } from "../_shared/spaces.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "geral@nexseed.pt";
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL");
const ADMIN_EMAIL_2 = Deno.env.get("ADMIN_EMAIL_2");
const DAILY_SENDS = Number(Deno.env.get("EMAIL_DAILY_LIMIT") ?? 10);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Pedido inválido." }, 400);
  }
  const parsed = parseRequest(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);

  // Quem pede: a família vem do login
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: familyId, error: famErr } = await userClient.rpc("my_family_id");
  if (famErr?.code === "42501") return json({ error: "Sessão em falta." }, 401);
  if (famErr || !familyId) return json({ error: "Sem família associada a esta conta." }, 403);

  const { data: quota, error: quotaErr } = await userClient.rpc("usage_take", { p_kind: "email_plano", p_limit: DAILY_SENDS });
  if (!quotaErr && quota && quota.ok === false) {
    return json({ error: "Chegaram ao limite de envios do plano por hoje. Podem descarregar os PDF em Descarregar PDFs." }, 429);
  }
  if (quotaErr && quotaErr.code !== "PGRST202" && quotaErr.code !== "42883") {
    console.error("usage_take:", quotaErr.code);
    return json({ error: "Não foi possível enviar. Tentem outra vez daqui a pouco." }, 503);
  }

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const [{ data: family }, { data: members }, { data: spacesRows }] = await Promise.all([
    admin.from("families").select("*").eq("id", familyId).maybeSingle(),
    admin.from("family_members").select("user_id, email").eq("family_id", familyId).not("email", "is", null).limit(20),
    // Sem a migração 047 dá erro e data fica null: todos contam como NexSeed
    admin.from("user_spaces").select("user_id, spaces").eq("family_id", familyId),
  ]);
  if (!family) return json({ error: "Sem família associada a esta conta." }, 403);

  const famFin = (family as { financinhas_enabled?: boolean }).financinhas_enabled;
  const byUser = spacesByUser(spacesRows as SpacesRow[] | null);
  const recipients = new Set<string>();
  if (family.email && receivesNexseed(family.user_id, byUser, famFin)) recipients.add(family.email);
  for (const m of members ?? []) if (m.email && receivesNexseed(m.user_id, byUser, famFin)) recipients.add(m.email);
  if (recipients.size === 0) return json({ error: "Ninguém da família usa a NexSeed com email. Podem descarregar os PDF em Descarregar PDFs." }, 400);
  // Cópia oculta para a equipa: mantém-se (decisão do Elton, 3 dez 2026)
  const bcc = [ADMIN_EMAIL, ADMIN_EMAIL_2].filter((e): e is string => !!e && !recipients.has(e));

  const name = escapeHtml(family.name ?? "");
  const week = escapeHtml(parsed.weekLabel);
  const list = parsed.attachments.map((a) => `<li>${escapeHtml(KIND_LABEL[a.kind])}</li>`).join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [...recipients],
        ...(bcc.length ? { bcc } : {}),
        subject: `NexSeed — Plano da semana de ${parsed.weekLabel}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;">
            <h1 style="color:#2D4A2D;">NexSeed 🌱</h1>
            <p>Olá, <strong>${name}</strong>!</p>
            <p>O plano da semana de <strong>${week}</strong> está pronto. Em anexo, tudo o que se imprime:</p>
            <ul>${list}</ul>
            <p style="color:#6B7280;font-size:14px;">Bom trabalho esta semana! 🌿</p>
            <hr style="border:none;border-top:1px solid #E5E7EB;margin:24px 0;" />
            <p style="color:#9CA3AF;font-size:12px;">NexSeed · Plataforma de Homeschooling</p>
          </div>`,
        attachments: parsed.attachments.map((a) => ({ filename: a.filename, content: a.content })),
      }),
    });
    if (!res.ok) {
      console.error("Resend", res.status, (await res.text()).slice(0, 300));
      return json({ error: "O email não saiu. Tentem outra vez daqui a pouco; os PDF estão em Descarregar PDFs." }, 502);
    }
    await res.body?.cancel();
    return json({ ok: true, attachments: parsed.attachments.length });
  } catch (e) {
    console.error("Resend:", String((e as Error)?.message ?? e));
    return json({ error: "O email não saiu. Tentem outra vez daqui a pouco." }, 502);
  }
});
