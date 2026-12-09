// I-04 (noite 3) · Etiqueta discreta "Família" junto de uma funcionalidade
// paga. Só com a faturação ligada e só a quem ainda não a tem. Nunca na
// Comunidade, no Fórum nem na Agenda (são grátis para sempre).
import { useEntitlements } from "@/hooks/useEntitlements";
import { FEATURE_PLAN, type Feature } from "@/lib/billing/plans";
import { cn } from "@/lib/utils";

export default function FamiliaBadge({ feature, className }: { feature: Feature; className?: string }) {
  const ent = useEntitlements();
  if (!ent.billingEnabled || FEATURE_PLAN[feature] !== "familia" || ent.has(feature)) return null;
  return (
    <span className={cn("rounded-full border border-primary/40 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-primary", className)}>
      Família
    </span>
  );
}
