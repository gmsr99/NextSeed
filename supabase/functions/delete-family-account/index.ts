import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { deleteAccount, GENERIC_ERROR_MESSAGE, StripeCancelError, STRIPE_ERROR_MESSAGE } from "../_shared/accountDeletion.ts";
import { withCors } from "../_shared/cors.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";

// T-32: limite de pedidos por pessoa (em memória de cada instância)
const limiter = createRateLimiter(3, 60_000);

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

type Admin = SupabaseClient;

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

Deno.serve(withCors(async (req) => {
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

  if (!limiter.take(user.id)) return json({ error: "Muitos pedidos seguidos. Tentem daqui a um minuto." }, 429);

  // Cliente service role — operações administrativas
  const admin: Admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  try {
    const result = await deleteAccount(user.id, {
      async ownedFamilyId(uid) {
        const { data } = await admin.from("families").select("id").eq("user_id", uid).maybeSingle();
        return (data?.id as string | undefined) ?? null;
      },
      async memberIds(familyId) {
        const { data } = await admin.from("family_members").select("user_id").eq("family_id", familyId);
        return ((data ?? []) as { user_id: string }[]).map((m) => m.user_id);
      },
      async billableSubscriptions(familyId) {
        const { data, error } = await admin.from("subscriptions").select("stripe_subscription_id")
          .eq("family_id", familyId).in("status", ["active", "trialing", "past_due", "unpaid", "incomplete", "paused"]);
        if (error) return null; // sem a migração 050
        return ((data ?? []) as { stripe_subscription_id: string }[]).map((s) => s.stripe_subscription_id);
      },
      stripeKey: Deno.env.get("STRIPE_SECRET_KEY") ?? null,
      fetch,
      removeStorage: (bucket, prefix) => removePrefix(admin, bucket, prefix),
      deleteUser: (uid) => deleteUserOrThrow(admin, uid),
    });
    return json({ ok: true, scope: result.scope }, 200);
  } catch (e) {
    if (e instanceof StripeCancelError) {
      console.error("delete-family-account: stripe");
      return json({ error: STRIPE_ERROR_MESSAGE }, 502);
    }
    console.error("delete-family-account: erro");
    return json({ error: GENERIC_ERROR_MESSAGE }, 500);
  }
}));
