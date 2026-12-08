// I-55 · Ícones das cinco entradas (um só sítio).
import { CalendarCheck, Map, NotebookPen, Sun, Users, type LucideIcon } from "lucide-react";
import type { MainId } from "@/lib/navV2";

export const MAIN_ICON: Record<MainId, LucideIcon> = {
  hoje: Sun,
  semana: CalendarCheck,
  ano: Map,
  registo: NotebookPen,
  comunidade: Users,
};
