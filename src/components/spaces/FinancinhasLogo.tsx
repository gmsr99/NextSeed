// Logótipo da Financinhas: uma moeda com um rebento, nas cores do kit.
import { FIN_BRAND } from "@/lib/financinhas/brand";

export default function FinancinhasLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Financinhas">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="17" r="12" fill={FIN_BRAND.orange} />
        <circle cx="16" cy="17" r="9" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="2 2.2" />
        <path d="M16 21v-6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <path d="M16 15c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5z" fill={FIN_BRAND.teal} />
        <path d="M16 16c0-2.6-1.8-3.8-4.4-3.8 0 2.6 1.8 3.8 4.4 3.8z" fill={FIN_BRAND.purple} />
      </svg>
      {!compact && (
        <span className="font-heading text-xl font-bold tracking-tight" style={{ color: FIN_BRAND.ink }}>
          Finan<span style={{ color: FIN_BRAND.teal }}>cinhas</span>
        </span>
      )}
    </span>
  );
}
