import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// Eliminação de conta RGPD-completa (FASE 4.5).
// - Dono da família: apaga ficheiros do Storage (fotos de atividades da família
//   + screenshots de feedback de todos os membros) e depois os utilizadores
//   auth (membros e dono). O FK families.user_id → auth.users ON DELETE CASCADE
//   arrasta a família e, em cascata, todos os dados (children, plans, activities…).
// - Membro convidado: apaga apenas os seus screenshots e o seu utilizador auth
//   (a linha em family_members cai em cascata); os dados da família ficam.
// - Fórum (I-47, migração 049): não precisa de código aqui. Ao apagar o utilizador,
//   o perfil do Fórum cai em cascata, as respostas da pessoa também, e as conversas
//   que abriu ficam sem texto e sem autor (ou saem, se ninguém mais respondeu).
// verify_jwt=true — só utilizadores autenticados chegam aqui.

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

type Admin = ReturnType<typeof createClient>;

async function listAllFiles(admin: Admin, bucket: string, prefix: string): Promise<string[]> {
  const files: string[] = [];
  const stack = [prefix];
  while (stack.length) {
    const cur = stack.pop()!;
    const { data } = await admin.storage.from(bucket).list(cur, { limit: 1000 });
    for (const entry of data ?? []) {
      const path = cur ? `${cur}/${entry.name}` : entry.name;
      // Ficheiros têm `id`; entradas de "pasta" (prefixos) não
      if (entry.id) files.push(path);
      else stack.push(path);
    }
  }
  return files;
}

async function removePrefix(admin: Admin, bucket: string, prefix: string) {
  const files = await listAllFiles(admin, bucket, prefix);
  if (files.length) await admin.storage.from(bucket).remove(files);
}

// O deleteUser não lança exceção quando falha: devolve { error }. Sem esta
// verificação, a função respondia "ok" sem ter apagado nada (25 nov).
async function deleteUserOrThrow(admin: Admin, uid: string) {
  const { error } = await admin.auth.admin.deleteUser(uid);
  if (error) throw new Error(error.message ?? String(error));
}

// I-04: cancela já (sem esperar pelo fim do período) as subscrições pagas da
// família no Stripe. Sem chave do Stripe ou sem subscrições, não faz nada.
// Uma falha aqui pára o apagamento: não se apaga a conta a quem continuaria a pagar.
async function cancelStripeSubscriptions(admin: Admin, familyId: string) {
  const { data: subs, error } = await admin
    .from("subscriptions")
    .select("stripe_subscription_id, status")
    .eq("family_id", familyId)
    .in("status", ["active", "trialing", "past_due", "unpaid", "incomplete", "paused"]);
  if (error || !subs?.length) return; // sem a migração 050 ou sem subscrições
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("subscrição ativa sem chave do Stripe");
  for (const s of subs as { stripe_subscription_id: string }[]) {
    const res = await fetch(`https://api.stripe.com/v1/subscriptions/${encodeURIComponent(s.stripe_subscription_id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok && res.status !== 404) throw new Error("cancelar subscrição no Stripe");
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;

  // Cliente com o JWT do utilizador — identifica quem pede
  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: userErr } = await userClient.auth.getUser();
  if (userErr || !user) return json({ error: "Sessão inválida" }, 401);

  // Cliente service role — operações administrativas
  const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  try {
    const { data: family } = await admin
      .from("families")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (family) {
      // ── Dono: eliminação total da família ──────────────────────────────
      const { data: members } = await admin
        .from("family_members")
        .select("user_id")
        .eq("family_id", family.id);
      const memberIds: string[] = (members ?? [])
        .map((m: { user_id: string }) => m.user_id)
        .filter((id: string) => id !== user.id);

      // I-04: parar a cobrança antes de apagar (as linhas de faturação, do
      // programa de arranque e da agenda caem em cascata com a família)
      await cancelStripeSubscriptions(admin, family.id);

      // Storage primeiro (depois de apagar os users deixava de haver referência)
      await removePrefix(admin, "activity-photos", family.id);
      for (const uid of [...memberIds, user.id]) {
        await removePrefix(admin, "feedback-screenshots", uid);
      }

      // Membros primeiro, dono no fim — a família cai em cascata com o dono
      for (const uid of memberIds) {
        await deleteUserOrThrow(admin, uid);
      }
      await deleteUserOrThrow(admin, user.id);
      return json({ ok: true, scope: "family" }, 200);
    }

    // ── Membro convidado: apaga só a própria conta ────────────────────────
    await removePrefix(admin, "feedback-screenshots", user.id);
    await deleteUserOrThrow(admin, user.id);
    return json({ ok: true, scope: "member" }, 200);
  } catch (e) {
    console.error("delete-family-account:", (e as Error)?.message ?? e);
    return json({ error: "A conta não foi eliminada por um erro do nosso lado. Escreve-nos para geral@nexseed.pt e tratamos disso." }, 500);
  }
});
