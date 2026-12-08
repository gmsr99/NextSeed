// I-04 · Mostra o conteúdo só a quem tem a funcionalidade no plano. Com a
// faturação desligada (hoje), não faz nada: mostra sempre o conteúdo.
// Nunca esconde dados já guardados nem a exportação: usar só à volta de
// ações novas (gerar, criar), não de registos.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useEntitlements } from "@/hooks/useEntitlements";
import { FEATURE_LABEL, type Feature } from "@/lib/billing/plans";

export default function FeatureGate({ feature, children, fallback }: {
  feature: Feature;
  children: ReactNode;
  /** O que mostrar a quem não tem; por omissão, uma nota curta com o caminho para /planos */
  fallback?: ReactNode;
}) {
  const ent = useEntitlements();
  if (!ent.billingEnabled || ent.loading || ent.has(feature)) return <>{children}</>;
  if (fallback !== undefined) return <>{fallback}</>;
  return (
    <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
      {FEATURE_LABEL[feature]} faz parte do plano Família.{" "}
      <Link to="/planos" className="font-medium text-primary underline-offset-4 hover:underline">Ver os planos</Link>
    </div>
  );
}
