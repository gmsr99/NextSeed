// R-19 · Quem abre os "Documentos para a escola" (noite 10, 16 dez 2026).
// A mesma regra dos Relatórios: feature "relatorios" (plano Família). Com a
// faturação desligada, todas as famílias entram. A equipa entra sempre.
import { resolveEntitlements } from "@/hooks/useEntitlements";
import type { PlanId } from "@/lib/billing/plans";

export const SCHOOL_DOCS_FEATURE = "relatorios" as const;

export function canUseSchoolDocs(input: { isTeam: boolean; billingEnabled: boolean; plan: PlanId | null }): boolean {
  if (input.isTeam) return true;
  return resolveEntitlements({ billingEnabled: input.billingEnabled, plan: input.plan }).has(SCHOOL_DOCS_FEATURE);
}
