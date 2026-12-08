// I-04 · O que a família pode usar. HOJE deixa tudo aberto: enquanto
// app_config.billing_enabled = false (ou antes da migração 050), has() é
// sempre true e plan é "familia". Fonte da matriz: src/lib/billing/plans.ts.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { planHas, type Feature, type PlanId } from "@/lib/billing/plans";

export interface SubscriptionInfo {
  status: string;
  tier: number | null;
  interval: "month" | "year" | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  coupon: string | null;
}

export interface Entitlements {
  loading: boolean;
  /** A faturação está ligada (app_config.billing_enabled) */
  billingEnabled: boolean;
  plan: PlanId;
  subscription: SubscriptionInfo | null;
  /** Já há cliente no Stripe (para "Gerir pagamento") */
  hasCustomer: boolean;
  has: (feature: Feature) => boolean;
}

export function resolveEntitlements(input: { billingEnabled: boolean; plan: PlanId | null }): Pick<Entitlements, "plan" | "has"> {
  // Desligado: tudo aberto, para todos.
  if (!input.billingEnabled) return { plan: "familia", has: () => true };
  const plan = input.plan ?? "comunidade";
  return { plan, has: (f) => planHas(plan, f) };
}

export function useEntitlements(): Entitlements {
  const { family } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ["entitlements", family?.id],
    enabled: !!family,
    staleTime: 5 * 60_000,
    retry: false,
    queryFn: async () => {
      const { data: cfg, error } = await supabase.from("app_config" as never).select("billing_enabled").maybeSingle();
      // Sem a migração 050 (ou sem rede): como até aqui, tudo aberto
      if (error) return { billingEnabled: false, plan: null, subscription: null, hasCustomer: false };
      const billingEnabled = !!(cfg as { billing_enabled?: boolean } | null)?.billing_enabled;
      const [{ data: plan }, { data: sub }, { data: cus }] = await Promise.all([
        supabase.rpc("family_plan" as never),
        supabase.from("subscriptions" as never)
          .select("status, tier, interval, current_period_end, cancel_at_period_end, coupon")
          .eq("family_id", family!.id)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from("billing_customers" as never).select("family_id").eq("family_id", family!.id).maybeSingle(),
      ]);
      return {
        billingEnabled,
        plan: (plan as PlanId | null) ?? null,
        subscription: (sub as SubscriptionInfo | null) ?? null,
        hasCustomer: !!cus,
      };
    },
  });
  const resolved = resolveEntitlements({ billingEnabled: !!data?.billingEnabled, plan: data?.plan ?? null });
  return {
    loading: isLoading,
    billingEnabled: !!data?.billingEnabled,
    subscription: data?.subscription ?? null,
    hasCustomer: !!data?.hasCustomer,
    ...resolved,
  };
}

/** Quem vê os ecrãs de pagamento: com a faturação desligada, só a equipa. */
export const canSeeBilling = (billingEnabled: boolean, isTeam: boolean) => billingEnabled || isTeam;
