// I-04 · Quem pode usar as funções de pagamento. Partilhado por
// billing-checkout e billing-portal (Deno, com o cliente service role).
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** Mensagens genéricas, em português, sem detalhes internos. */
export const MSG = {
  session: "A sessão terminou. Entra outra vez, por favor.",
  forbidden: "Só o responsável da conta pode tratar do plano.",
  unavailable: "Os pagamentos ainda não estão disponíveis.",
  generic: "Não foi possível abrir o pagamento agora. Tenta daqui a pouco.",
  busy: "Muitos pedidos seguidos. Espera um minuto, por favor.",
};

export interface Caller {
  userId: string;
  email: string | null;
  familyId: string;
  isOwner: boolean;
  isTeam: boolean;
  billingEnabled: boolean;
}

/** A família e o papel vêm do login (JWT), nunca do corpo do pedido. */
export async function callerFromJwt(admin: SupabaseClient, userClient: SupabaseClient): Promise<Caller | null> {
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return null;
  const [{ data: owned }, { data: member }, { data: team }, { data: cfg }] = await Promise.all([
    admin.from("families").select("id").eq("user_id", user.id).maybeSingle(),
    admin.from("family_members").select("family_id").eq("user_id", user.id).maybeSingle(),
    admin.from("team_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    admin.from("app_config").select("billing_enabled").eq("id", true).maybeSingle(),
  ]);
  const familyId = owned?.id ?? member?.family_id ?? null;
  if (!familyId) return null;
  return {
    userId: user.id,
    email: user.email ?? null,
    familyId,
    isOwner: !!owned,
    isTeam: !!team,
    billingEnabled: !!cfg?.billing_enabled,
  };
}

/** Com a faturação desligada, só a equipa experimenta (em modo teste). */
export const mayUseBilling = (c: Caller) => c.isOwner && (c.billingEnabled || c.isTeam);

export function siteUrl(): string {
  return (Deno.env.get("SITE_URL") ?? "https://nexseed.pt").replace(/\/+$/, "");
}

/** Recusa chaves live enquanto a faturação não estiver ligada de propósito. */
export function stripeKey(): string | null {
  const key = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
  if (!key) return null;
  if (key.startsWith("sk_live_") && Deno.env.get("STRIPE_LIVE_OK") !== "sim") return null;
  return key;
}
