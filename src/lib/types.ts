// Tipos da base de dados: gerados a partir da produção em database.types.ts
// (npm run db:types). Aqui ficam só os tipos da app.
import type { Database } from "./database.types";
export type { Json, Database } from "./database.types";
import type { Json } from "./database.types";

// As restrições CHECK da base de dados não vêm nos tipos gerados: os campos com
// valores fechados estreitam-se aqui.
/** Valor JSON para colunas jsonb NOT NULL (insert/update). */
export const asJson = (v: unknown) => v as NonNullable<Json>;

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"]

export type Activity = Tables<"activities">
export type Family = Tables<"families">
export type Child = Tables<"children">

// ─── Atividades Extracurriculares ─────────────────────────────────────────────
// Tipo canónico (linha completa da tabela)
export type ExtracurricularActivity = Tables<"extracurricular_activities">
export type NexseedCurriculum = Tables<"nexseed_curriculum">
export type CurriculumCoverage = Omit<Tables<"curriculum_coverage">, "source"> & { source: "ai" | "manual" }

export type CurriculumContent = Tables<"curriculum_contents">
export type ContentProgress = Omit<Tables<"child_content_progress">, "status"> & { status: "a_aprender" | "em_progresso" | "dominado" }
export type ContentProgressStatus = ContentProgress["status"]

export interface ExtracurricularItem {
  id: string;
  child_id: string | null;
  name: string;
  type: string | null;
  location: string | null;
  day_of_week: number | null; // 1=Seg … 7=Dom
  start_time: string | null;  // "HH:MM"
  end_time: string | null;    // "HH:MM"
  travel_time_minutes: number;
}

// ─── Metodologias ─────────────────────────────────────────────────────────────

export type MethodologyCategory =
  | 'pedagogias-classicas'
  | 'natureza-experiencia'
  | 'alta-autonomia'
  | 'aprendizagem-ativa'
  | 'contemporaneo';

export type MethodologyIntensity = 'muito-baixa' | 'baixa' | 'media' | 'alta';
export type MethodologyMaterialsCost = 'baixo' | 'medio' | 'alto';

export interface MethodologyPrinciple {
  id: string;
  methodology_id: string;
  title: string;
  description: string | null;
  sort_order: number;
}

export interface MethodologyCompatibility {
  methodology_a_id: string;
  methodology_b_id: string;
  compatibility: string; // 'excelente' | 'muito-boa' | 'boa' | 'limitada'
  notes: string | null;
}

export interface Methodology {
  id: string;
  slug: string;
  name: string;
  category: MethodologyCategory;
  short_description: string;
  philosophy_summary: string | null;
  intensity: MethodologyIntensity;
  materials_cost: MethodologyMaterialsCost;
  age_min: number;
  age_max: number;
  ai_generation_style: string | null;
  keywords: string[] | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  methodology_principles?: MethodologyPrinciple[];
}

// Priority 1 = Principal (plano gerado com pleno peso)
// Priority 2 = Secundária (peso parcial)
// Priority 3 = Complementar (referência)
// PK composta: (family_id, methodology_id) — sem coluna id
export interface FamilyMethodology {
  family_id: string;
  methodology_id: string;
  priority: 1 | 2 | 3;
  selected_at: string;
  methodology?: Methodology;
}

// ─── Calendar Events ───────────────────────────────────────────────
export interface CalendarEvent {
  id: string;
  family_id: string;
  child_id: string | null;
  title: string;
  date: string; // YYYY-MM-DD
  start_time: string | null; // HH:MM:SS
  end_time: string | null;
  notes: string | null;
  type: 'consulta' | 'saida' | 'visita' | 'evento';
  community_event_id?: string | null; // "Juntar à nossa agenda" (041)
  created_at: string;
}

export type CalendarEventInsert = Omit<CalendarEvent, 'id' | 'created_at'>;
export type CalendarEventUpdate = Partial<CalendarEventInsert> & { id: string };

// ─── Mission Rewards ───────────────────────────────────────────────
export interface MissionReward {
  id: string;
  family_id: string;
  title: string;
  description: string | null;
  points_cost: number;
  emoji: string | null;
  is_active: boolean;
  created_at: string;
}

export type MissionRewardInsert = Omit<MissionReward, 'id' | 'created_at'>;

export interface RewardRedemption {
  id: string;
  child_id: string;
  reward_id: string;
  points_spent: number;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  resolved_at: string | null;
  notes: string | null;
}

export type RewardRedemptionInsert = Omit<RewardRedemption, 'id' | 'requested_at' | 'resolved_at'>;

// ─── Literacy Progress ─────────────────────────────────────────────
export type LiteracyStatus = 'not_started' | 'in_progress' | 'completed';

export interface LiteracyProgress {
  id: string;
  child_id: string;
  area: 'financial' | 'digital';
  module_id: string;
  status: LiteracyStatus;
  updated_at: string;
}

// ─── Financinhas (migração 031) ───────────────────────────────────────────────
export type FinProfile = Omit<Tables<"fin_profiles">, "stage" | "character_mode"> & { stage: "trilho" | "ciclo"; character_mode: "generico" | "original" }
export type FinLesson = Omit<Tables<"fin_lessons">, "status" | "source"> & { status: "por_dar" | "dada"; source: "app" | "importada" }
export type FinSignal = Omit<Tables<"fin_signals">, "origin" | "status"> & { origin: "aula" | "ritual"; status: "pendente" | "confirmado" | "descartado" }
export type FinSkillEvent = Omit<Tables<"fin_skill_events">, "origin"> & { origin: "observacao" | "ajuste" | "fotografia" }
export type FinRitual = Tables<"fin_rituals">
export type FinSnapshot = Omit<Tables<"fin_snapshots">, "kind"> & { kind: "entrada" | "saida" }
