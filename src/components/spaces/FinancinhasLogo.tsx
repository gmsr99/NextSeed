// Logótipo da Financinhas: o emblema (mealheiro com moeda) e o nome.
import { FIN_BRAND } from "@/lib/financinhas/brand";
import { FinancinhasBadge } from "./FinancinhasMark";

export default function FinancinhasLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Financinhas">
      <FinancinhasBadge size={32} className="shrink-0" />
      {!compact && (
        <span className="font-heading text-xl font-bold tracking-tight" style={{ color: FIN_BRAND.ink }}>
          Finan<span style={{ color: FIN_BRAND.teal }}>cinhas</span>
        </span>
      )}
    </span>
  );
}
