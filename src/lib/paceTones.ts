// Cores do ritmo do ano (P-14, DASH): Início e Rumo do ano (P-46).
import type { PaceState } from "./dashboard";

export const PACE_TONE: Record<PaceState, string> = {
  bom: "border-emerald-200 bg-emerald-50/70 text-emerald-900",
  folga: "border-amber-200 bg-amber-50/70 text-amber-900",
  ajuste: "border-rose-200 bg-rose-50/70 text-rose-900",
  a_ganhar: "border-border bg-card text-foreground",
  sem_marcas: "border-border bg-card text-foreground",
};

export const BAR_TONE: Record<PaceState, string> = {
  bom: "bg-emerald-500",
  folga: "bg-amber-500",
  ajuste: "bg-rose-500",
  a_ganhar: "bg-primary/60",
  sem_marcas: "bg-primary/60",
};
