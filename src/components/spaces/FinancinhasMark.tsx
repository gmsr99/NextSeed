// Marca da Financinhas: um mealheiro com uma moeda por cima. Desenho próprio,
// a traço branco num círculo verde-azulado, no estilo do logótipo NexSeed.
// Coordenadas numa grelha de 32.
import { useId } from "react";

const PIG = "M8.3 17.6c0-3.4 3.1-5.6 7.2-5.6 1.3 0 2.5.2 3.5.7l1.6-1.3.3 2.4c.8.7 1.3 1.6 1.5 2.5h1.4v3h-1.6c-.5 1-1.3 1.8-2.3 2.4v2h-2.4v-1.2h-3.6v1.2H11.5v-1.9c-2-1-3.2-2.5-3.2-4.2z";
const TAIL = "M8.4 16.2c-1.3 0-2-.8-1.6-1.7";

/** O emblema: círculo em degradê verde-azulado com o mealheiro e a moeda a branco. */
export function FinancinhasBadge({ size = 32, className }: { size?: number; className?: string }) {
  // Um degradê por emblema: se houver vários na página e o primeiro estiver
  // escondido (ex.: menu do telemóvel), os outros não perdem a cor.
  const gid = `fin-badge-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14A9A5" />
          <stop offset="1" stopColor="#0C8A87" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="16" fill={`url(#${gid})`} />
      <g transform="translate(16 17.4) scale(1.12) translate(-15.6 -17.2)">
        <g fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={PIG} />
          <path d={TAIL} />
          <circle cx="15" cy="9.2" r="2.4" />
        </g>
        <circle cx="19.5" cy="15.5" r="0.9" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

/** O emblema no lugar de um ícone (menus, títulos): o tamanho vem das classes (ex.: "h-4 w-4"). */
export function FinancinhasIcon({ className }: { className?: string }) {
  return <FinancinhasBadge className={className} />;
}
