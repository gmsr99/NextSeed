// Gerado a partir do esquema public da produção (npm run db:types). Não editar à mão.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_date: string
          child_id: string | null
          created_at: string | null
          description: string | null
          discipline: string | null
          extra_disciplines: string[]
          family_id: string
          id: string
          is_public: boolean | null
          photos: string[] | null
          plan_item_id: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          activity_date: string
          child_id?: string | null
          created_at?: string | null
          description?: string | null
          discipline?: string | null
          extra_disciplines?: string[]
          family_id: string
          id?: string
          is_public?: boolean | null
          photos?: string[] | null
          plan_item_id?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          activity_date?: string
          child_id?: string | null
          created_at?: string | null
          description?: string | null
          discipline?: string | null
          extra_disciplines?: string[]
          family_id?: string
          id?: string
          is_public?: boolean | null
          photos?: string[] | null
          plan_item_id?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_plan_item_id_fkey"
            columns: ["plan_item_id"]
            isOneToOne: false
            referencedRelation: "weekly_plan_items"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage: {
        Row: {
          calls: number
          day: string
          family_id: string
        }
        ComputedFields: never
        Insert: {
          calls?: number
          day?: string
          family_id: string
        }
        Update: {
          calls?: number
          day?: string
          family_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          app_version: string | null
          created_at: string
          event: string
          family_id: string | null
          id: string
          props: NonNullable<Json>
          screen: string | null
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          created_at?: string
          event: string
          family_id?: string | null
          id?: string
          props?: NonNullable<Json>
          screen?: string | null
          session_id?: string | null
          user_id?: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          event?: string
          family_id?: string | null
          id?: string
          props?: NonNullable<Json>
          screen?: string | null
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      app_config: {
        Row: {
          billing_enabled: boolean
          calendar_sync_open: boolean
          free_features: string[]
          id: boolean
          retention_enabled: boolean
          team_mfa_required: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_enabled?: boolean
          calendar_sync_open?: boolean
          free_features?: string[]
          id?: boolean
          retention_enabled?: boolean
          team_mfa_required?: boolean
          updated_at?: string
        }
        Update: {
          billing_enabled?: boolean
          calendar_sync_open?: boolean
          free_features?: string[]
          id?: boolean
          retention_enabled?: boolean
          team_mfa_required?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      billing_customers: {
        Row: {
          created_at: string
          family_id: string
          stripe_customer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id: string
          stripe_customer_id: string
        }
        Update: {
          created_at?: string
          family_id?: string
          stripe_customer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_customers_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_events: {
        Row: {
          error: string | null
          id: string
          processed_at: string | null
          received_at: string
          stripe_event_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          id?: string
          processed_at?: string | null
          received_at?: string
          stripe_event_id: string
          type: string
        }
        Update: {
          error?: string | null
          id?: string
          processed_at?: string | null
          received_at?: string
          stripe_event_id?: string
          type?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          child_id: string | null
          community_event_id: string | null
          created_at: string
          date: string
          end_time: string | null
          family_id: string
          id: string
          notes: string | null
          start_time: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          child_id?: string | null
          community_event_id?: string | null
          created_at?: string
          date: string
          end_time?: string | null
          family_id: string
          id?: string
          notes?: string | null
          start_time?: string | null
          title: string
          type?: string
        }
        Update: {
          child_id?: string | null
          community_event_id?: string | null
          created_at?: string
          date?: string
          end_time?: string | null
          family_id?: string
          id?: string
          notes?: string | null
          start_time?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_community_event_id_fkey"
            columns: ["community_event_id"]
            isOneToOne: false
            referencedRelation: "community_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_feeds: {
        Row: {
          access_count: number
          access_window_start: string | null
          created_at: string
          family_id: string
          id: string
          include_study_days: boolean
          last_access_at: string | null
          revoked_at: string | null
          show_child_names: boolean
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_count?: number
          access_window_start?: string | null
          created_at?: string
          family_id: string
          id?: string
          include_study_days?: boolean
          last_access_at?: string | null
          revoked_at?: string | null
          show_child_names?: boolean
          token_hash: string
          user_id?: string
        }
        Update: {
          access_count?: number
          access_window_start?: string | null
          created_at?: string
          family_id?: string
          id?: string
          include_study_days?: boolean
          last_access_at?: string | null
          revoked_at?: string | null
          show_child_names?: boolean
          token_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_feeds_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      child_content_progress: {
        Row: {
          child_id: string
          content_id: string
          created_at: string
          id: string
          notes: string | null
          review_count: number
          status: string
          success_level: number | null
          taught_on: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          content_id: string
          created_at?: string
          id?: string
          notes?: string | null
          review_count?: number
          status?: string
          success_level?: number | null
          taught_on?: string | null
          updated_at?: string
        }
        Update: {
          child_id?: string
          content_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          review_count?: number
          status?: string
          success_level?: number | null
          taught_on?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "child_content_progress_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "child_content_progress_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "curriculum_contents"
            referencedColumns: ["id"]
          },
        ]
      }
      child_manuals: {
        Row: {
          child_id: string
          created_at: string
          discipline: string
          entries: NonNullable<Json>
          family_id: string
          id: string
          start_date: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          discipline: string
          entries?: NonNullable<Json>
          family_id: string
          id?: string
          start_date?: string
          title: string
          updated_at?: string
        }
        Update: {
          child_id?: string
          created_at?: string
          discipline?: string
          entries?: NonNullable<Json>
          family_id?: string
          id?: string
          start_date?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "child_manuals_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "child_manuals_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      child_milestones: {
        Row: {
          category: string
          child_id: string
          created_at: string
          date: string
          description: string | null
          family_id: string
          id: string
          photo_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          child_id: string
          created_at?: string
          date: string
          description?: string | null
          family_id: string
          id?: string
          photo_url?: string | null
          title: string
        }
        Update: {
          category?: string
          child_id?: string
          created_at?: string
          date?: string
          description?: string | null
          family_id?: string
          id?: string
          photo_url?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "child_milestones_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "child_milestones_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          birth_date: string
          created_at: string | null
          curriculum: string | null
          daily_minutes: number | null
          family_id: string
          id: string
          interests: string[] | null
          learning_pace: string | null
          learning_preferences: string | null
          manuals: string | null
          name: string
          school: string | null
          school_year: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          birth_date: string
          created_at?: string | null
          curriculum?: string | null
          daily_minutes?: number | null
          family_id: string
          id?: string
          interests?: string[] | null
          learning_pace?: string | null
          learning_preferences?: string | null
          manuals?: string | null
          name: string
          school?: string | null
          school_year: string
          updated_at?: string | null
        }
        Update: {
          birth_date?: string
          created_at?: string | null
          curriculum?: string | null
          daily_minutes?: number | null
          family_id?: string
          id?: string
          interests?: string[] | null
          learning_pace?: string | null
          learning_preferences?: string | null
          manuals?: string | null
          name?: string
          school?: string | null
          school_year?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "children_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      community_events: {
        Row: {
          age_max: number | null
          age_min: number | null
          all_day: boolean
          categories: string[]
          created_at: string
          declaration_accepted: boolean
          description: string
          ends_at: string
          id: string
          is_free: boolean
          kind: string
          municipality_code: string
          organizer_name: string
          price_text: string | null
          public_contact: string | null
          recurrence: string
          recurrence_until: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source: string
          source_url: string | null
          starts_at: string
          status: string
          submitted_by: string | null
          title: string
          updated_at: string
          url: string | null
          venue: string | null
        }
        ComputedFields: never
        Insert: {
          age_max?: number | null
          age_min?: number | null
          all_day?: boolean
          categories: string[]
          created_at?: string
          declaration_accepted: boolean
          description: string
          ends_at: string
          id?: string
          is_free: boolean
          kind?: string
          municipality_code: string
          organizer_name: string
          price_text?: string | null
          public_contact?: string | null
          recurrence?: string
          recurrence_until?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          source_url?: string | null
          starts_at: string
          status?: string
          submitted_by?: string | null
          title: string
          updated_at?: string
          url?: string | null
          venue?: string | null
        }
        Update: {
          age_max?: number | null
          age_min?: number | null
          all_day?: boolean
          categories?: string[]
          created_at?: string
          declaration_accepted?: boolean
          description?: string
          ends_at?: string
          id?: string
          is_free?: boolean
          kind?: string
          municipality_code?: string
          organizer_name?: string
          price_text?: string | null
          public_contact?: string | null
          recurrence?: string
          recurrence_until?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          source_url?: string | null
          starts_at?: string
          status?: string
          submitted_by?: string | null
          title?: string
          updated_at?: string
          url?: string | null
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_events_municipality_code_fkey"
            columns: ["municipality_code"]
            isOneToOne: false
            referencedRelation: "municipalities"
            referencedColumns: ["code"]
          },
        ]
      }
      crm_activities: {
        Row: {
          automatica: boolean
          autor: string | null
          autor_nome: string | null
          criada_em: string
          id: string
          nota: string | null
          ocorreu_em: string
          oportunidade_id: string | null
          organizacao_id: string | null
          pessoa_id: string | null
          resultado: string | null
          substitui: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          automatica?: boolean
          autor?: string | null
          autor_nome?: string | null
          criada_em?: string
          id?: string
          nota?: string | null
          ocorreu_em?: string
          oportunidade_id?: string | null
          organizacao_id?: string | null
          pessoa_id?: string | null
          resultado?: string | null
          substitui?: string | null
          tipo: string
        }
        Update: {
          automatica?: boolean
          autor?: string | null
          autor_nome?: string | null
          criada_em?: string
          id?: string
          nota?: string | null
          ocorreu_em?: string
          oportunidade_id?: string | null
          organizacao_id?: string | null
          pessoa_id?: string | null
          resultado?: string | null
          substitui?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_activities_oportunidade_id_fkey"
            columns: ["oportunidade_id"]
            isOneToOne: false
            referencedRelation: "crm_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_organizacao_id_fkey"
            columns: ["organizacao_id"]
            isOneToOne: false
            referencedRelation: "crm_organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "crm_people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_activities_substitui_fkey"
            columns: ["substitui"]
            isOneToOne: false
            referencedRelation: "crm_activities"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_digest_runs: {
        Row: {
          enviado_em: string
          semana: string
        }
        ComputedFields: never
        Insert: {
          enviado_em?: string
          semana: string
        }
        Update: {
          enviado_em?: string
          semana?: string
        }
        Relationships: []
      }
      crm_lists: {
        Row: {
          ativo: boolean
          chave: string
          dias: number | null
          id: string
          lista: string
          ordem: number
          rotulo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          chave: string
          dias?: number | null
          id?: string
          lista: string
          ordem?: number
          rotulo: string
        }
        Update: {
          ativo?: boolean
          chave?: string
          dias?: number | null
          id?: string
          lista?: string
          ordem?: number
          rotulo?: string
        }
        Relationships: []
      }
      crm_opportunities: {
        Row: {
          atualizado_em: string
          combinado: string | null
          criado_em: string
          fase: string
          id: string
          inicio_em: string | null
          motivo: string | null
          organizacao_id: string
          origin_code_id: string | null
          proxima_acao: string | null
          proxima_acao_em: string | null
          reativada: boolean
          reativar_em: string | null
          responsavel: string | null
          teve_ativa: boolean
          tipo: string
          voltar_em: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          combinado?: string | null
          criado_em?: string
          fase?: string
          id?: string
          inicio_em?: string | null
          motivo?: string | null
          organizacao_id: string
          origin_code_id?: string | null
          proxima_acao?: string | null
          proxima_acao_em?: string | null
          reativada?: boolean
          reativar_em?: string | null
          responsavel?: string | null
          teve_ativa?: boolean
          tipo?: string
          voltar_em?: string | null
        }
        Update: {
          atualizado_em?: string
          combinado?: string | null
          criado_em?: string
          fase?: string
          id?: string
          inicio_em?: string | null
          motivo?: string | null
          organizacao_id?: string
          origin_code_id?: string | null
          proxima_acao?: string | null
          proxima_acao_em?: string | null
          reativada?: boolean
          reativar_em?: string | null
          responsavel?: string | null
          teve_ativa?: boolean
          tipo?: string
          voltar_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_opportunities_organizacao_id_fkey"
            columns: ["organizacao_id"]
            isOneToOne: false
            referencedRelation: "crm_organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_opportunities_origin_code_id_fkey"
            columns: ["origin_code_id"]
            isOneToOne: false
            referencedRelation: "referral_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_organizations: {
        Row: {
          alcance: number | null
          alcance_data: string | null
          atualizado_em: string
          canal: string | null
          criado_em: string
          encaixe: number | null
          estado: string
          id: string
          importado_em: string | null
          importado_lote: string | null
          importado_por: string | null
          ligacao: string | null
          marca_financeira: boolean
          nao_contactar_em: string | null
          nome: string
          notas: string | null
          origem: string | null
          pais: string | null
          prioridade: string | null
          produto: string | null
          publico: string[]
          responsavel: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          alcance?: number | null
          alcance_data?: string | null
          atualizado_em?: string
          canal?: string | null
          criado_em?: string
          encaixe?: number | null
          estado?: string
          id?: string
          importado_em?: string | null
          importado_lote?: string | null
          importado_por?: string | null
          ligacao?: string | null
          marca_financeira?: boolean
          nao_contactar_em?: string | null
          nome: string
          notas?: string | null
          origem?: string | null
          pais?: string | null
          prioridade?: string | null
          produto?: string | null
          publico?: string[]
          responsavel?: string | null
          tipo: string
        }
        Update: {
          alcance?: number | null
          alcance_data?: string | null
          atualizado_em?: string
          canal?: string | null
          criado_em?: string
          encaixe?: number | null
          estado?: string
          id?: string
          importado_em?: string | null
          importado_lote?: string | null
          importado_por?: string | null
          ligacao?: string | null
          marca_financeira?: boolean
          nao_contactar_em?: string | null
          nome?: string
          notas?: string | null
          origem?: string | null
          pais?: string | null
          prioridade?: string | null
          produto?: string | null
          publico?: string[]
          responsavel?: string | null
          tipo?: string
        }
        Relationships: []
      }
      crm_people: {
        Row: {
          base_legal: string
          consentimento_em: string | null
          contacto: string | null
          criado_em: string
          estado: string
          id: string
          nao_contactar_em: string | null
          nome: string
          organizacao_id: string | null
          papel: string | null
          ultimo_contacto_em: string | null
        }
        ComputedFields: never
        Insert: {
          base_legal?: string
          consentimento_em?: string | null
          contacto?: string | null
          criado_em?: string
          estado?: string
          id?: string
          nao_contactar_em?: string | null
          nome: string
          organizacao_id?: string | null
          papel?: string | null
          ultimo_contacto_em?: string | null
        }
        Update: {
          base_legal?: string
          consentimento_em?: string | null
          contacto?: string | null
          criado_em?: string
          estado?: string
          id?: string
          nao_contactar_em?: string | null
          nome?: string
          organizacao_id?: string | null
          papel?: string | null
          ultimo_contacto_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_people_organizacao_id_fkey"
            columns: ["organizacao_id"]
            isOneToOne: false
            referencedRelation: "crm_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_tasks: {
        Row: {
          atividade_id: string | null
          cancelada_em: string | null
          criada_em: string
          feita_em: string | null
          id: string
          lembrete_em: string | null
          o_que: string
          oportunidade_id: string | null
          organizacao_id: string | null
          origem: string
          pessoa_id: string | null
          prazo: string
          responsavel: string | null
        }
        ComputedFields: never
        Insert: {
          atividade_id?: string | null
          cancelada_em?: string | null
          criada_em?: string
          feita_em?: string | null
          id?: string
          lembrete_em?: string | null
          o_que: string
          oportunidade_id?: string | null
          organizacao_id?: string | null
          origem?: string
          pessoa_id?: string | null
          prazo: string
          responsavel?: string | null
        }
        Update: {
          atividade_id?: string | null
          cancelada_em?: string | null
          criada_em?: string
          feita_em?: string | null
          id?: string
          lembrete_em?: string | null
          o_que?: string
          oportunidade_id?: string | null
          organizacao_id?: string | null
          origem?: string
          pessoa_id?: string | null
          prazo?: string
          responsavel?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_tasks_atividade_id_fkey"
            columns: ["atividade_id"]
            isOneToOne: false
            referencedRelation: "crm_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_oportunidade_id_fkey"
            columns: ["oportunidade_id"]
            isOneToOne: false
            referencedRelation: "crm_opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_organizacao_id_fkey"
            columns: ["organizacao_id"]
            isOneToOne: false
            referencedRelation: "crm_organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_tasks_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "crm_people"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_contents: {
        Row: {
          content: string
          created_at: string
          discipline: string
          domain: string
          id: string
          period: string
          school_year: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          discipline: string
          domain: string
          id?: string
          period: string
          school_year: string
          sort_order?: number
        }
        Update: {
          content?: string
          created_at?: string
          discipline?: string
          domain?: string
          id?: string
          period?: string
          school_year?: string
          sort_order?: number
        }
        Relationships: []
      }
      curriculum_coverage: {
        Row: {
          activity_id: string | null
          confidence: number | null
          created_at: string
          curriculum_id: string
          family_id: string
          id: string
          project_id: string | null
          source: string
        }
        ComputedFields: never
        Insert: {
          activity_id?: string | null
          confidence?: number | null
          created_at?: string
          curriculum_id: string
          family_id: string
          id?: string
          project_id?: string | null
          source?: string
        }
        Update: {
          activity_id?: string | null
          confidence?: number | null
          created_at?: string
          curriculum_id?: string
          family_id?: string
          id?: string
          project_id?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "curriculum_coverage_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_coverage_curriculum_id_fkey"
            columns: ["curriculum_id"]
            isOneToOne: false
            referencedRelation: "nexseed_curriculum"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_coverage_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "curriculum_coverage_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      curriculum_disciplines: {
        Row: {
          created_at: string
          discipline_key: string
          discipline_name: string
          id: string
          objectives: NonNullable<Json>
          school_year: string
          weekly_minutes: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discipline_key: string
          discipline_name: string
          id?: string
          objectives?: NonNullable<Json>
          school_year: string
          weekly_minutes?: number | null
        }
        Update: {
          created_at?: string
          discipline_key?: string
          discipline_name?: string
          id?: string
          objectives?: NonNullable<Json>
          school_year?: string
          weekly_minutes?: number | null
        }
        Relationships: []
      }
      extracurricular_activities: {
        Row: {
          child_id: string | null
          created_at: string
          day_of_week: number | null
          end_time: string | null
          family_id: string
          id: string
          is_active: boolean
          location: string | null
          name: string
          notes: string | null
          start_time: string | null
          travel_time_minutes: number
          type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          child_id?: string | null
          created_at?: string
          day_of_week?: number | null
          end_time?: string | null
          family_id: string
          id?: string
          is_active?: boolean
          location?: string | null
          name: string
          notes?: string | null
          start_time?: string | null
          travel_time_minutes?: number
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          child_id?: string | null
          created_at?: string
          day_of_week?: number | null
          end_time?: string | null
          family_id?: string
          id?: string
          is_active?: boolean
          location?: string | null
          name?: string
          notes?: string | null
          start_time?: string | null
          travel_time_minutes?: number
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "extracurricular_activities_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extracurricular_activities_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      families: {
        Row: {
          created_at: string | null
          email: string
          financinhas_enabled: boolean
          id: string
          name: string
          onboarding_completed_at: string | null
          onboarding_step: number
          signup_source: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          financinhas_enabled?: boolean
          id?: string
          name: string
          onboarding_completed_at?: string | null
          onboarding_step?: number
          signup_source?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string
          financinhas_enabled?: boolean
          id?: string
          name?: string
          onboarding_completed_at?: string | null
          onboarding_step?: number
          signup_source?: string | null
          user_id?: string
        }
        Relationships: []
      }
      family_calendars: {
        Row: {
          breaks: NonNullable<Json>
          family_id: string
          review_weeks: boolean
          updated_at: string
          year_end: string
          year_start: string
        }
        ComputedFields: never
        Insert: {
          breaks?: NonNullable<Json>
          family_id: string
          review_weeks?: boolean
          updated_at?: string
          year_end: string
          year_start: string
        }
        Update: {
          breaks?: NonNullable<Json>
          family_id?: string
          review_weeks?: boolean
          updated_at?: string
          year_end?: string
          year_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_calendars_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_event_settings: {
        Row: {
          family_id: string
          municipality_code: string | null
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          municipality_code?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          family_id?: string
          municipality_code?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_event_settings_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_event_settings_municipality_code_fkey"
            columns: ["municipality_code"]
            isOneToOne: false
            referencedRelation: "municipalities"
            referencedColumns: ["code"]
          },
        ]
      }
      family_invites: {
        Row: {
          created_at: string | null
          email: string
          family_id: string
          id: string
          invited_by: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          family_id: string
          id?: string
          invited_by: string
          status?: string
        }
        Update: {
          created_at?: string | null
          email?: string
          family_id?: string
          id?: string
          invited_by?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_invites_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_members: {
        Row: {
          email: string | null
          family_id: string
          id: string
          joined_at: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          family_id: string
          id?: string
          joined_at?: string | null
          role?: string
          user_id: string
        }
        Update: {
          email?: string | null
          family_id?: string
          id?: string
          joined_at?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_members_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_methodologies: {
        Row: {
          family_id: string
          methodology_id: string
          priority: number
          selected_at: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          methodology_id: string
          priority?: number
          selected_at?: string
        }
        Update: {
          family_id?: string
          methodology_id?: string
          priority?: number
          selected_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_methodologies_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_methodologies_methodology_id_fkey"
            columns: ["methodology_id"]
            isOneToOne: false
            referencedRelation: "methodologies"
            referencedColumns: ["id"]
          },
        ]
      }
      family_notification_prefs: {
        Row: {
          family_id: string
          sunday_reminder: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          sunday_reminder?: boolean
          updated_at?: string
        }
        Update: {
          family_id?: string
          sunday_reminder?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_notification_prefs_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_traditions: {
        Row: {
          calendar: string
          catechism_name: string | null
          catechism_pos: number
          catechism_questions: NonNullable<Json>
          consent_version: string
          consented_at: string
          family_id: string
          proprio_pt: boolean
          tradition: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          calendar?: string
          catechism_name?: string | null
          catechism_pos?: number
          catechism_questions?: NonNullable<Json>
          consent_version: string
          consented_at?: string
          family_id: string
          proprio_pt?: boolean
          tradition: string
          updated_at?: string
        }
        Update: {
          calendar?: string
          catechism_name?: string | null
          catechism_pos?: number
          catechism_questions?: NonNullable<Json>
          consent_version?: string
          consented_at?: string
          family_id?: string
          proprio_pt?: boolean
          tradition?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_traditions_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_trials: {
        Row: {
          family_id: string
          generations: number
          started_at: string
          trial_week: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          generations?: number
          started_at: string
          trial_week?: string | null
          updated_at?: string
        }
        Update: {
          family_id?: string
          generations?: number
          started_at?: string
          trial_week?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_trials_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_usage: {
        Row: {
          calls: number
          day: string
          family_id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          calls?: number
          day?: string
          family_id: string
          kind: string
        }
        Update: {
          calls?: number
          day?: string
          family_id?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_usage_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      family_week_routines: {
        Row: {
          days: NonNullable<Json>
          family_id: string
          outing: boolean
          schedule_mode: string
          summer: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          days?: NonNullable<Json>
          family_id: string
          outing?: boolean
          schedule_mode?: string
          summer?: Json | null
          updated_at?: string
        }
        Update: {
          days?: NonNullable<Json>
          family_id?: string
          outing?: boolean
          schedule_mode?: string
          summer?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_week_routines_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_answers: {
        Row: {
          created_at: string
          id: string
          question_key: string
          submission_id: string
          user_id: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          question_key: string
          submission_id: string
          user_id?: string
          value: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          question_key?: string
          submission_id?: string
          user_id?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "feedback_answers_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "feedback_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_config: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      feedback_submissions: {
        Row: {
          app_version: string | null
          completed_at: string | null
          created_at: string
          ecra_origem: string | null
          evento_gatilho: string | null
          family_id: string | null
          id: string
          instrument: string
          session_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          completed_at?: string | null
          created_at?: string
          ecra_origem?: string | null
          evento_gatilho?: string | null
          family_id?: string | null
          id?: string
          instrument: string
          session_id?: string | null
          status?: string
          user_id?: string
        }
        Update: {
          app_version?: string | null
          completed_at?: string | null
          created_at?: string
          ecra_origem?: string | null
          evento_gatilho?: string | null
          family_id?: string | null
          id?: string
          instrument?: string
          session_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_submissions_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_trigger_state: {
        Row: {
          consumed: boolean
          counter: number
          key: string
          last_shown_at: string | null
          meta: NonNullable<Json>
          scheduled_for: string | null
          shown_count: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consumed?: boolean
          counter?: number
          key: string
          last_shown_at?: string | null
          meta?: NonNullable<Json>
          scheduled_for?: string | null
          shown_count?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          consumed?: boolean
          counter?: number
          key?: string
          last_shown_at?: string | null
          meta?: NonNullable<Json>
          scheduled_for?: string | null
          shown_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      fin_feedback_responses: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          family_id: string
          id: string
          instrument: string
          lesson_id: string | null
          tier: string | null
          track_session: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          created_at?: string
          family_id: string
          id?: string
          instrument: string
          lesson_id?: string | null
          tier?: string | null
          track_session?: number | null
          user_id?: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          family_id?: string
          id?: string
          instrument?: string
          lesson_id?: string | null
          tier?: string | null
          track_session?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_feedback_responses_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_feedback_responses_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "fin_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_feedback_state: {
        Row: {
          family_id: string
          key: string
          shown_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          key: string
          shown_at?: string
          user_id?: string
        }
        Update: {
          family_id?: string
          key?: string
          shown_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_feedback_state_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_lesson_discards: {
        Row: {
          discarded_on: string
          discovery_mode: string | null
          id: string
          tier: string | null
        }
        ComputedFields: never
        Insert: {
          discarded_on?: string
          discovery_mode?: string | null
          id?: string
          tier?: string | null
        }
        Update: {
          discarded_on?: string
          discovery_mode?: string | null
          id?: string
          tier?: string | null
        }
        Relationships: []
      }
      fin_lessons: {
        Row: {
          activities_md: string | null
          adult_guide_md: string | null
          challenge_md: string | null
          child_id: string
          content_md: string | null
          created_at: string
          discovery_mode: string | null
          family_id: string
          given_on: string | null
          id: string
          module_week: number
          notebook_prompt: string | null
          notes: string | null
          protagonist: string | null
          quiz_md: string | null
          real_situation: string | null
          skill_codes: string[]
          source: string
          status: string
          theme_numbers: number[]
          tier: string | null
          title: string | null
          track_session: number | null
          tracking_md: string | null
          universe: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activities_md?: string | null
          adult_guide_md?: string | null
          challenge_md?: string | null
          child_id: string
          content_md?: string | null
          created_at?: string
          discovery_mode?: string | null
          family_id: string
          given_on?: string | null
          id?: string
          module_week?: number
          notebook_prompt?: string | null
          notes?: string | null
          protagonist?: string | null
          quiz_md?: string | null
          real_situation?: string | null
          skill_codes?: string[]
          source?: string
          status?: string
          theme_numbers?: number[]
          tier?: string | null
          title?: string | null
          track_session?: number | null
          tracking_md?: string | null
          universe?: string | null
          updated_at?: string
        }
        Update: {
          activities_md?: string | null
          adult_guide_md?: string | null
          challenge_md?: string | null
          child_id?: string
          content_md?: string | null
          created_at?: string
          discovery_mode?: string | null
          family_id?: string
          given_on?: string | null
          id?: string
          module_week?: number
          notebook_prompt?: string | null
          notes?: string | null
          protagonist?: string | null
          quiz_md?: string | null
          real_situation?: string | null
          skill_codes?: string[]
          source?: string
          status?: string
          theme_numbers?: number[]
          tier?: string | null
          title?: string | null
          track_session?: number | null
          tracking_md?: string | null
          universe?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_lessons_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_lessons_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_profiles: {
        Row: {
          allowance_cents: number | null
          character_mode: string
          child_id: string
          created_at: string
          family_id: string
          ritual_weekday: number
          stage: string
          started_on: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowance_cents?: number | null
          character_mode?: string
          child_id: string
          created_at?: string
          family_id: string
          ritual_weekday?: number
          stage?: string
          started_on?: string
          updated_at?: string
        }
        Update: {
          allowance_cents?: number | null
          character_mode?: string
          child_id?: string
          created_at?: string
          family_id?: string
          ritual_weekday?: number
          stage?: string
          started_on?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_profiles_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: true
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_profiles_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_rituals: {
        Row: {
          amount_cents: number | null
          child_id: string
          choice_text: string | null
          created_at: string
          done: boolean
          family_id: string
          floor_restored: boolean
          floor_used: boolean
          id: string
          question: string | null
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          child_id: string
          choice_text?: string | null
          created_at?: string
          done?: boolean
          family_id: string
          floor_restored?: boolean
          floor_used?: boolean
          id?: string
          question?: string | null
          updated_at?: string
          week_start: string
        }
        Update: {
          amount_cents?: number | null
          child_id?: string
          choice_text?: string | null
          created_at?: string
          done?: boolean
          family_id?: string
          floor_restored?: boolean
          floor_used?: boolean
          id?: string
          question?: string | null
          updated_at?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_rituals_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_rituals_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_signals: {
        Row: {
          child_id: string
          created_at: string
          description: string
          family_id: string
          id: string
          lesson_id: string | null
          origin: string
          resolved_on: string | null
          skill_code: string
          status: string
          target_level: number
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          description: string
          family_id: string
          id?: string
          lesson_id?: string | null
          origin?: string
          resolved_on?: string | null
          skill_code: string
          status?: string
          target_level: number
        }
        Update: {
          child_id?: string
          created_at?: string
          description?: string
          family_id?: string
          id?: string
          lesson_id?: string | null
          origin?: string
          resolved_on?: string | null
          skill_code?: string
          status?: string
          target_level?: number
        }
        Relationships: [
          {
            foreignKeyName: "fin_signals_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_signals_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_signals_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "fin_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_skill_events: {
        Row: {
          child_id: string
          created_at: string
          family_id: string
          id: string
          level: number
          note: string | null
          observed_on: string
          origin: string
          signal_id: string | null
          skill_code: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          family_id: string
          id?: string
          level: number
          note?: string | null
          observed_on?: string
          origin: string
          signal_id?: string | null
          skill_code: string
        }
        Update: {
          child_id?: string
          created_at?: string
          family_id?: string
          id?: string
          level?: number
          note?: string | null
          observed_on?: string
          origin?: string
          signal_id?: string | null
          skill_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_skill_events_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_skill_events_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_skill_events_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "fin_signals"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_snapshots: {
        Row: {
          answers: NonNullable<Json>
          child_id: string
          created_at: string
          family_id: string
          id: string
          kind: string
          taken_on: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          child_id: string
          created_at?: string
          family_id: string
          id?: string
          kind: string
          taken_on?: string
        }
        Update: {
          answers?: NonNullable<Json>
          child_id?: string
          created_at?: string
          family_id?: string
          id?: string
          kind?: string
          taken_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_snapshots_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fin_snapshots_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_config: {
        Row: {
          aberto: boolean
          id: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aberto?: boolean
          id?: boolean
          updated_at?: string
        }
        Update: {
          aberto?: boolean
          id?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      forum_follows: {
        Row: {
          last_read_at: string
          muted: boolean
          topic_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_read_at?: string
          muted?: boolean
          topic_id: string
          user_id?: string
        }
        Update: {
          last_read_at?: string
          muted?: boolean
          topic_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_follows_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "forum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_posts: {
        Row: {
          author_id: string
          body: string
          created_at: string
          edited_at: string | null
          hidden: boolean
          hidden_reason: string | null
          id: string
          quoted_post_id: string | null
          search_tsv: unknown
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          edited_at?: string | null
          hidden?: boolean
          hidden_reason?: string | null
          id?: string
          quoted_post_id?: string | null
          search_tsv?: never
          topic_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          edited_at?: string | null
          hidden?: boolean
          hidden_reason?: string | null
          id?: string
          quoted_post_id?: string | null
          search_tsv?: never
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "forum_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "forum_posts_quoted_post_id_fkey"
            columns: ["quoted_post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_posts_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "forum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_profiles: {
        Row: {
          about: string | null
          created_at: string
          display_name: string
          municipality_code: string | null
          rules_accepted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          created_at?: string
          display_name: string
          municipality_code?: string | null
          rules_accepted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          about?: string | null
          created_at?: string
          display_name?: string
          municipality_code?: string | null
          rules_accepted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_profiles_municipality_code_fkey"
            columns: ["municipality_code"]
            isOneToOne: false
            referencedRelation: "municipalities"
            referencedColumns: ["code"]
          },
        ]
      }
      forum_reports: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision_note: string | null
          id: string
          note: string | null
          post_id: string | null
          reason: string
          reporter_id: string | null
          status: string
          topic_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          id?: string
          note?: string | null
          post_id?: string | null
          reason: string
          reporter_id?: string | null
          status?: string
          topic_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_note?: string | null
          id?: string
          note?: string | null
          post_id?: string | null
          reason?: string
          reporter_id?: string | null
          status?: string
          topic_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_reports_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_reports_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "forum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_thanks: {
        Row: {
          created_at: string
          id: string
          post_id: string | null
          topic_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id?: string | null
          topic_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string | null
          topic_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_thanks_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forum_thanks_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "forum_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_topics: {
        Row: {
          author_id: string | null
          author_left: boolean
          body: string
          created_at: string
          edited_at: string | null
          hidden: boolean
          hidden_reason: string | null
          id: string
          is_question: boolean
          last_activity_at: string
          municipality_code: string | null
          pinned: boolean
          region: string | null
          reply_count: number
          search_tsv: unknown
          solved_post_id: string | null
          space: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_left?: boolean
          body: string
          created_at?: string
          edited_at?: string | null
          hidden?: boolean
          hidden_reason?: string | null
          id?: string
          is_question?: boolean
          last_activity_at?: string
          municipality_code?: string | null
          pinned?: boolean
          region?: string | null
          reply_count?: number
          search_tsv?: never
          solved_post_id?: string | null
          space: string
          title: string
        }
        Update: {
          author_id?: string | null
          author_left?: boolean
          body?: string
          created_at?: string
          edited_at?: string | null
          hidden?: boolean
          hidden_reason?: string | null
          id?: string
          is_question?: boolean
          last_activity_at?: string
          municipality_code?: string | null
          pinned?: boolean
          region?: string | null
          reply_count?: number
          search_tsv?: never
          solved_post_id?: string | null
          space?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_topics_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "forum_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "forum_topics_municipality_code_fkey"
            columns: ["municipality_code"]
            isOneToOne: false
            referencedRelation: "municipalities"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "forum_topics_solved_post_fkey"
            columns: ["solved_post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      literacy_progress: {
        Row: {
          area: string
          child_id: string
          id: string
          module_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area: string
          child_id: string
          id?: string
          module_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          area?: string
          child_id?: string
          id?: string
          module_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "literacy_progress_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      methodologies: {
        Row: {
          age_max: number
          age_min: number
          ai_generation_style: string
          category: string
          created_at: string
          id: string
          intensity: string
          is_active: boolean
          keywords: string[]
          materials_cost: string
          name: string
          philosophy_summary: string | null
          short_description: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          age_max: number
          age_min: number
          ai_generation_style: string
          category: string
          created_at?: string
          id?: string
          intensity: string
          is_active?: boolean
          keywords?: string[]
          materials_cost: string
          name: string
          philosophy_summary?: string | null
          short_description: string
          slug: string
          sort_order?: number
        }
        Update: {
          age_max?: number
          age_min?: number
          ai_generation_style?: string
          category?: string
          created_at?: string
          id?: string
          intensity?: string
          is_active?: boolean
          keywords?: string[]
          materials_cost?: string
          name?: string
          philosophy_summary?: string | null
          short_description?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      methodology_activities: {
        Row: {
          activity_description: string
          activity_title: string
          age_max: number
          age_min: number
          created_at: string
          discipline_key: string
          duration_minutes: number | null
          id: string
          materials: string[]
          methodology_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          activity_description: string
          activity_title: string
          age_max: number
          age_min: number
          created_at?: string
          discipline_key: string
          duration_minutes?: number | null
          id?: string
          materials?: string[]
          methodology_id: string
          sort_order?: number
        }
        Update: {
          activity_description?: string
          activity_title?: string
          age_max?: number
          age_min?: number
          created_at?: string
          discipline_key?: string
          duration_minutes?: number | null
          id?: string
          materials?: string[]
          methodology_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "methodology_activities_methodology_id_fkey"
            columns: ["methodology_id"]
            isOneToOne: false
            referencedRelation: "methodologies"
            referencedColumns: ["id"]
          },
        ]
      }
      methodology_compatibility: {
        Row: {
          compatibility: string
          methodology_a_id: string
          methodology_b_id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          compatibility: string
          methodology_a_id: string
          methodology_b_id: string
          notes?: string | null
        }
        Update: {
          compatibility?: string
          methodology_a_id?: string
          methodology_b_id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "methodology_compatibility_methodology_a_id_fkey"
            columns: ["methodology_a_id"]
            isOneToOne: false
            referencedRelation: "methodologies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "methodology_compatibility_methodology_b_id_fkey"
            columns: ["methodology_b_id"]
            isOneToOne: false
            referencedRelation: "methodologies"
            referencedColumns: ["id"]
          },
        ]
      }
      methodology_principles: {
        Row: {
          created_at: string
          description: string
          id: string
          methodology_id: string
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          methodology_id: string
          sort_order?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          methodology_id?: string
          sort_order?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "methodology_principles_methodology_id_fkey"
            columns: ["methodology_id"]
            isOneToOne: false
            referencedRelation: "methodologies"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_completions: {
        Row: {
          child_id: string
          completed_at: string | null
          id: string
          learned: string | null
          mission_id: string | null
          photo_url: string | null
          points_earned: number | null
          reflection: string | null
          template_mission_id: string | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          completed_at?: string | null
          id?: string
          learned?: string | null
          mission_id?: string | null
          photo_url?: string | null
          points_earned?: number | null
          reflection?: string | null
          template_mission_id?: string | null
        }
        Update: {
          child_id?: string
          completed_at?: string | null
          id?: string
          learned?: string | null
          mission_id?: string | null
          photo_url?: string | null
          points_earned?: number | null
          reflection?: string | null
          template_mission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_completions_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_completions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "world_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_mastery: {
        Row: {
          child_id: string
          family_id: string
          level: number
          mission_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          family_id: string
          level: number
          mission_id: string
          updated_at?: string
        }
        Update: {
          child_id?: string
          family_id?: string
          level?: number
          mission_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_mastery_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_mastery_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_mastery_events: {
        Row: {
          child_id: string
          family_id: string
          id: string
          level: number
          mission_id: string
          note: string | null
          observed_at: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          family_id: string
          id?: string
          level: number
          mission_id: string
          note?: string | null
          observed_at?: string
        }
        Update: {
          child_id?: string
          family_id?: string
          id?: string
          level?: number
          mission_id?: string
          note?: string | null
          observed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_mastery_events_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_mastery_events_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_rewards: {
        Row: {
          created_at: string
          description: string | null
          emoji: string | null
          family_id: string
          id: string
          is_active: boolean
          points_cost: number
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          emoji?: string | null
          family_id: string
          id?: string
          is_active?: boolean
          points_cost: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          emoji?: string | null
          family_id?: string
          id?: string
          is_active?: boolean
          points_cost?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_rewards_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      municipalities: {
        Row: {
          code: string
          district: string
          lat: number
          lng: number
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          district: string
          lat: number
          lng: number
          name: string
        }
        Update: {
          code?: string
          district?: string
          lat?: number
          lng?: number
          name?: string
        }
        Relationships: []
      }
      nexseed_curriculum: {
        Row: {
          activities: Json | null
          area: string | null
          created_at: string
          description: string | null
          difficulty: string | null
          discipline_key: string
          discipline_name: string
          id: string
          is_active: boolean
          objective: string
          school_year: string
          skills: string[] | null
          source: string | null
        }
        ComputedFields: never
        Insert: {
          activities?: Json | null
          area?: string | null
          created_at?: string
          description?: string | null
          difficulty?: string | null
          discipline_key: string
          discipline_name: string
          id?: string
          is_active?: boolean
          objective: string
          school_year: string
          skills?: string[] | null
          source?: string | null
        }
        Update: {
          activities?: Json | null
          area?: string | null
          created_at?: string
          description?: string | null
          difficulty?: string | null
          discipline_key?: string
          discipline_name?: string
          id?: string
          is_active?: boolean
          objective?: string
          school_year?: string
          skills?: string[] | null
          source?: string | null
        }
        Relationships: []
      }
      para_ti_leituras_lidas: {
        Row: {
          family_id: string
          leitura_id: string
          lida_em: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          leitura_id: string
          lida_em?: string
          user_id: string
        }
        Update: {
          family_id?: string
          leitura_id?: string
          lida_em?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "para_ti_leituras_lidas_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      pilot_features: {
        Row: {
          created_at: string
          family_id: string
          feature: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id: string
          feature: string
        }
        Update: {
          created_at?: string
          family_id?: string
          feature?: string
        }
        Relationships: [
          {
            foreignKeyName: "pilot_features_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      program_enrollments: {
        Row: {
          coupon_removed_at: string | null
          created_at: string
          entered_at: string
          family_id: string
          id: string
          status: string
          stripe_subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          coupon_removed_at?: string | null
          created_at?: string
          entered_at?: string
          family_id: string
          id?: string
          status?: string
          stripe_subscription_id?: string | null
        }
        Update: {
          coupon_removed_at?: string | null
          created_at?: string
          entered_at?: string
          family_id?: string
          id?: string
          status?: string
          stripe_subscription_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_enrollments_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      program_feedback: {
        Row: {
          answers: NonNullable<Json>
          family_id: string
          id: string
          round: number
          submitted_at: string
          submitted_by: string | null
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          family_id: string
          id?: string
          round: number
          submitted_at?: string
          submitted_by?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          family_id?: string
          id?: string
          round?: number
          submitted_at?: string
          submitted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "program_feedback_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          child_id: string | null
          created_at: string | null
          description: string | null
          end_date: string | null
          family_id: string
          id: string
          phases: Json | null
          start_date: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          child_id?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          family_id: string
          id?: string
          phases?: Json | null
          start_date?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          child_id?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          family_id?: string
          id?: string
          phases?: Json | null
          start_date?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_codes: {
        Row: {
          active: boolean
          channel: string
          code: string
          created_at: string
          created_by: string | null
          crm_org_id: string | null
          id: string
          stripe_promotion_code: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          channel: string
          code: string
          created_at?: string
          created_by?: string | null
          crm_org_id?: string | null
          id?: string
          stripe_promotion_code?: string | null
        }
        Update: {
          active?: boolean
          channel?: string
          code?: string
          created_at?: string
          created_by?: string | null
          crm_org_id?: string | null
          id?: string
          stripe_promotion_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_codes_crm_org_fk"
            columns: ["crm_org_id"]
            isOneToOne: false
            referencedRelation: "crm_organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_redemptions: {
        Row: {
          child_id: string
          id: string
          notes: string | null
          points_spent: number
          requested_at: string
          resolved_at: string | null
          reward_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          id?: string
          notes?: string | null
          points_spent: number
          requested_at?: string
          resolved_at?: string | null
          reward_id: string
          status?: string
        }
        Update: {
          child_id?: string
          id?: string
          notes?: string | null
          points_spent?: number
          requested_at?: string
          resolved_at?: string | null
          reward_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_redemptions_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "mission_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          coupon: string | null
          current_period_end: string | null
          family_id: string
          id: string
          interval: string | null
          price_lookup_key: string | null
          status: string
          stripe_subscription_id: string
          tier: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          coupon?: string | null
          current_period_end?: string | null
          family_id: string
          id?: string
          interval?: string | null
          price_lookup_key?: string | null
          status: string
          stripe_subscription_id: string
          tier?: number | null
          updated_at?: string
        }
        Update: {
          cancel_at_period_end?: boolean
          coupon?: string | null
          current_period_end?: string | null
          family_id?: string
          id?: string
          interval?: string | null
          price_lookup_key?: string | null
          status?: string
          stripe_subscription_id?: string
          tier?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      sunday_reminders_sent: {
        Row: {
          family_id: string
          sent_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          family_id: string
          sent_at?: string
          week_start: string
        }
        Update: {
          family_id?: string
          sent_at?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "sunday_reminders_sent_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      team_admins: {
        Row: {
          created_at: string
          note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          note?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_spaces: {
        Row: {
          created_at: string
          family_id: string | null
          last_space: string | null
          spaces: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          family_id?: string | null
          last_space?: string | null
          spaces?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          family_id?: string | null
          last_space?: string | null
          spaces?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_spaces_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_plan_items: {
        Row: {
          child_id: string
          completed_at: string | null
          created_at: string | null
          day_of_week: number
          description: string | null
          discipline: string
          id: string
          is_friday_world: boolean | null
          materials: string[] | null
          plan_id: string
          sort_order: number | null
          time_slot: string
          title: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          completed_at?: string | null
          created_at?: string | null
          day_of_week: number
          description?: string | null
          discipline: string
          id?: string
          is_friday_world?: boolean | null
          materials?: string[] | null
          plan_id: string
          sort_order?: number | null
          time_slot: string
          title: string
        }
        Update: {
          child_id?: string
          completed_at?: string | null
          created_at?: string | null
          day_of_week?: number
          description?: string | null
          discipline?: string
          id?: string
          is_friday_world?: boolean | null
          materials?: string[] | null
          plan_id?: string
          sort_order?: number | null
          time_slot?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_plan_items_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "weekly_plan_items_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "weekly_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_plans: {
        Row: {
          child_interests: Json | null
          created_at: string | null
          family_id: string
          friday_activity: string | null
          generated_at: string | null
          id: string
          notes: string | null
          reading_theme: string | null
          sent_at: string | null
          status: string | null
          updated_at: string | null
          version: number
          week_start: string
          weekly_content: Json | null
        }
        ComputedFields: never
        Insert: {
          child_interests?: Json | null
          created_at?: string | null
          family_id: string
          friday_activity?: string | null
          generated_at?: string | null
          id?: string
          notes?: string | null
          reading_theme?: string | null
          sent_at?: string | null
          status?: string | null
          updated_at?: string | null
          version?: number
          week_start: string
          weekly_content?: Json | null
        }
        Update: {
          child_interests?: Json | null
          created_at?: string | null
          family_id?: string
          friday_activity?: string | null
          generated_at?: string | null
          id?: string
          notes?: string | null
          reading_theme?: string | null
          sent_at?: string | null
          status?: string | null
          updated_at?: string | null
          version?: number
          week_start?: string
          weekly_content?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "weekly_plans_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
      world_missions: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          family_id: string
          id: string
          is_template: boolean | null
          points: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          family_id: string
          id?: string
          is_template?: boolean | null
          points?: number | null
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          family_id?: string
          id?: string
          is_template?: boolean | null
          points?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "world_missions_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "families"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_family_invite: {
        Args: { p_family_id: string }
        Returns: undefined
      }
      admin_funnel: {
        Args: Record<PropertyKey, never>
        Returns: {
          com_primeiro_plano: number
          mediana_horas: number
          registos: number
        }[]
      }
      admin_weekly_metrics: {
        Args: { p_weeks?: number }
        Returns: {
          active_families: number
          plan_edit_rate: number
          plans_generated: number
          plans_viewed_midweek: number
          week_start: string
        }[]
      }
      ai_quota_take: { Args: { p_limit?: number }; Returns: Json }
      bump_trigger_counter: { Args: { p_key: string }; Returns: number }
      calendar_feed_hit: {
        Args: { p_hash: string }
        Returns: {
          family_id: string
          feed_id: string
          include_study_days: boolean
          limited: boolean
          show_child_names: boolean
        }[]
      }
      crm_add_business_days: { Args: { d: string; n: number }; Returns: string }
      crm_complete_task: {
        Args: { p_next?: string; p_next_em?: string; p_task: string }
        Returns: undefined
      }
      crm_delete_person: { Args: { p_id: string }; Returns: undefined }
      crm_digest_claim: { Args: { p_semana: string }; Returns: boolean }
      crm_easter: { Args: { y: number }; Returns: string }
      crm_import_check: { Args: { r: Json }; Returns: string }
      crm_import_commit: {
        Args: { linhas: Json; lote: string }
        Returns: number
      }
      crm_import_preview: { Args: { linhas: Json }; Returns: Json }
      crm_is_holiday: { Args: { d: string }; Returns: boolean }
      crm_log_activity: {
        Args: {
          p_extra?: Json
          p_nota?: string
          p_ocorreu_em?: string
          p_oportunidade: string
          p_pessoa?: string
          p_resultado?: string
          p_substitui?: string
          p_tipo: string
        }
        Returns: Json
      }
      crm_norm_link: { Args: { t: string }; Returns: string }
      crm_norm_nome: { Args: { t: string }; Returns: string }
      crm_prazo: { Args: { k: string }; Returns: number }
      crm_refresh_org_state: { Args: { org: string }; Returns: undefined }
      crm_sync_next_action: { Args: { opp: string }; Returns: undefined }
      crm_today: { Args: Record<PropertyKey, never>; Returns: string }
      family_plan: { Args: Record<PropertyKey, never>; Returns: string }
      fin_feedback_answers_valid: {
        Args: { a: Json; p_instrument: string }
        Returns: boolean
      }
      fin_note_discard: { Args: { p_lesson: string }; Returns: undefined }
      fin_usage_metrics: { Args: Record<PropertyKey, never>; Returns: Json }
      forum_can_use: { Args: Record<PropertyKey, never>; Returns: boolean }
      forum_has_profile: { Args: Record<PropertyKey, never>; Returns: boolean }
      forum_moderate: {
        Args: { p_action: string; p_note?: string; p_report_id: string }
        Returns: undefined
      }
      forum_search: {
        Args: { p_limit?: number; p_offset?: number; p_query: string }
        Returns: {
          last_activity_at: string
          matched_in: string
          rank: number
          snippet: string
          space: string
          title: string
          topic_id: string
          total: number
        }[]
      }
      forum_set_open: { Args: { p_aberto: boolean }; Returns: boolean }
      forum_set_pinned: {
        Args: { p_pinned: boolean; p_topic_id: string }
        Returns: undefined
      }
      forum_similar: {
        Args: { p_title: string }
        Returns: {
          reply_count: number
          score: number
          space: string
          title: string
          topic_id: string
        }[]
      }
      forum_team_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      forum_unaccent: { Args: { t: string }; Returns: string }
      forum_unread_count: { Args: Record<PropertyKey, never>; Returns: number }
      forum_unread_count_for: { Args: { p_user: string }; Returns: number }
      funnel_metrics: { Args: { p_days?: number }; Returns: Json }
      has_feature: { Args: { p_feature: string }; Returns: boolean }
      is_team_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      mission_mastery_undo_last: { Args: { p_event_id: string }; Returns: number }
      my_family_id: { Args: Record<PropertyKey, never>; Returns: string }
      my_last_survey_at: { Args: Record<PropertyKey, never>; Returns: string }
      origin_code_stats: {
        Args: { desde?: string; ids?: string[] }
        Returns: {
          ativacoes: number
          code_id: string
          registos: number
        }[]
      }
      program_answers_valid: {
        Args: { a: Json; p_round: number }
        Returns: boolean
      }
      program_family_code: { Args: { p_family: string }; Returns: string }
      program_round_opens_at: {
        Args: { p_entered: string; p_round: number }
        Returns: string
      }
      remove_family_member: { Args: { p_user_id: string }; Returns: undefined }
      retention_candidates: {
        Args: { p_months?: number }
        Returns: {
          aviso_em: string
          codigo: string
          fotos: number
          fotos_apagadas_em: string
          meses_sem_atividade: number
          ultima_atividade: string
        }[]
      }
      set_financinhas_enabled: { Args: { p_on: boolean }; Returns: boolean }
      set_plan_item_titles: { Args: { p_changes: Json }; Returns: number }
      team_mfa_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      trial_days: { Args: Record<PropertyKey, never>; Returns: number }
      trial_max_generations: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      trial_take: { Args: { p_week: string }; Returns: Json }
      usage_take: { Args: { p_kind: string; p_limit: number }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
