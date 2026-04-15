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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      actions: {
        Row: {
          cost: number | null
          created_at: string
          created_by: string
          description: string
          due_date: string | null
          entity_id: string
          id: string
          linked_analysis_id: string | null
          linked_incident_id: string | null
          owner_name: string
          owner_user_id: string | null
          priority: Database["public"]["Enums"]["action_priority"]
          site_id: string
          status: Database["public"]["Enums"]["action_status"]
          stop_level: Database["public"]["Enums"]["stop_level"]
          title: string
          updated_at: string
        }
        Insert: {
          cost?: number | null
          created_at?: string
          created_by: string
          description?: string
          due_date?: string | null
          entity_id: string
          id?: string
          linked_analysis_id?: string | null
          linked_incident_id?: string | null
          owner_name?: string
          owner_user_id?: string | null
          priority?: Database["public"]["Enums"]["action_priority"]
          site_id: string
          status?: Database["public"]["Enums"]["action_status"]
          stop_level: Database["public"]["Enums"]["stop_level"]
          title: string
          updated_at?: string
        }
        Update: {
          cost?: number | null
          created_at?: string
          created_by?: string
          description?: string
          due_date?: string | null
          entity_id?: string
          id?: string
          linked_analysis_id?: string | null
          linked_incident_id?: string | null
          owner_name?: string
          owner_user_id?: string | null
          priority?: Database["public"]["Enums"]["action_priority"]
          site_id?: string
          status?: Database["public"]["Enums"]["action_status"]
          stop_level?: Database["public"]["Enums"]["stop_level"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "actions_linked_analysis_id_fkey"
            columns: ["linked_analysis_id"]
            isOneToOne: false
            referencedRelation: "at_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "actions_linked_incident_id_fkey"
            columns: ["linked_incident_id"]
            isOneToOne: false
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
        ]
      }
      annual_reports: {
        Row: {
          annex_data: Json | null
          content: Json | null
          created_at: string
          created_by: string
          entity_id: string
          id: string
          indicators_data: Json | null
          key_events: string | null
          means_actions: string | null
          site_id: string
          staff_data: Json | null
          status: string
          title: string
          updated_at: string
          year: number
        }
        Insert: {
          annex_data?: Json | null
          content?: Json | null
          created_at?: string
          created_by: string
          entity_id: string
          id?: string
          indicators_data?: Json | null
          key_events?: string | null
          means_actions?: string | null
          site_id: string
          staff_data?: Json | null
          status?: string
          title?: string
          updated_at?: string
          year: number
        }
        Update: {
          annex_data?: Json | null
          content?: Json | null
          created_at?: string
          created_by?: string
          entity_id?: string
          id?: string
          indicators_data?: Json | null
          key_events?: string | null
          means_actions?: string | null
          site_id?: string
          staff_data?: Json | null
          status?: string
          title?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      at_analyses: {
        Row: {
          ai_generated: boolean
          chronology: string | null
          created_at: string
          created_by: string
          facts: Json | null
          five_whys: Json | null
          id: string
          incident_id: string
          ishikawa_environment: string | null
          ishikawa_human: string | null
          ishikawa_management: string | null
          ishikawa_material: string | null
          ishikawa_method: string | null
          status: string
          stop_recommendations: Json | null
          updated_at: string
        }
        Insert: {
          ai_generated?: boolean
          chronology?: string | null
          created_at?: string
          created_by: string
          facts?: Json | null
          five_whys?: Json | null
          id?: string
          incident_id: string
          ishikawa_environment?: string | null
          ishikawa_human?: string | null
          ishikawa_management?: string | null
          ishikawa_material?: string | null
          ishikawa_method?: string | null
          status?: string
          stop_recommendations?: Json | null
          updated_at?: string
        }
        Update: {
          ai_generated?: boolean
          chronology?: string | null
          created_at?: string
          created_by?: string
          facts?: Json | null
          five_whys?: Json | null
          id?: string
          incident_id?: string
          ishikawa_environment?: string | null
          ishikawa_human?: string | null
          ishikawa_management?: string | null
          ishikawa_material?: string | null
          ishikawa_method?: string | null
          status?: string
          stop_recommendations?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "at_analyses_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: true
            referencedRelation: "incidents"
            referencedColumns: ["id"]
          },
        ]
      }
      incidents: {
        Row: {
          activity_id: string | null
          body_parts: string[] | null
          body_parts_other: string | null
          commute: boolean
          created_at: string
          created_by: string
          date: string
          days_lost: number
          description: string
          entity_id: string
          id: string
          injury_nature: string | null
          injury_nature_other: string | null
          injury_type: string | null
          location: string
          mechanism: string | null
          mechanism_other: string | null
          process_id: string | null
          region_id: string | null
          relapse: boolean
          site_id: string
          status: Database["public"]["Enums"]["incident_status"]
          stop_work: boolean
          temp_worker: boolean
          type: Database["public"]["Enums"]["incident_type"]
          updated_at: string
          work_unit_id: string | null
        }
        Insert: {
          activity_id?: string | null
          body_parts?: string[] | null
          body_parts_other?: string | null
          commute?: boolean
          created_at?: string
          created_by: string
          date: string
          days_lost?: number
          description: string
          entity_id: string
          id?: string
          injury_nature?: string | null
          injury_nature_other?: string | null
          injury_type?: string | null
          location: string
          mechanism?: string | null
          mechanism_other?: string | null
          process_id?: string | null
          region_id?: string | null
          relapse?: boolean
          site_id: string
          status?: Database["public"]["Enums"]["incident_status"]
          stop_work?: boolean
          temp_worker?: boolean
          type: Database["public"]["Enums"]["incident_type"]
          updated_at?: string
          work_unit_id?: string | null
        }
        Update: {
          activity_id?: string | null
          body_parts?: string[] | null
          body_parts_other?: string | null
          commute?: boolean
          created_at?: string
          created_by?: string
          date?: string
          days_lost?: number
          description?: string
          entity_id?: string
          id?: string
          injury_nature?: string | null
          injury_nature_other?: string | null
          injury_type?: string | null
          location?: string
          mechanism?: string | null
          mechanism_other?: string | null
          process_id?: string | null
          region_id?: string | null
          relapse?: boolean
          site_id?: string
          status?: Database["public"]["Enums"]["incident_status"]
          stop_work?: boolean
          temp_worker?: boolean
          type?: Database["public"]["Enums"]["incident_type"]
          updated_at?: string
          work_unit_id?: string | null
        }
        Relationships: []
      }
      papripact_measures: {
        Row: {
          advancement_status: string
          comments: string
          cost: number | null
          dangerous_situation: string
          deadline: string
          id: string
          measure_description: string
          measure_type: string
          objectives: string
          papripact_id: string
          proofs: string[]
          residual_risk: number | null
          resources: string
          responsible: string
          risk_family: string
          section: string
          work_unit: string
        }
        Insert: {
          advancement_status?: string
          comments?: string
          cost?: number | null
          dangerous_situation?: string
          deadline?: string
          id?: string
          measure_description?: string
          measure_type?: string
          objectives?: string
          papripact_id: string
          proofs?: string[]
          residual_risk?: number | null
          resources?: string
          responsible?: string
          risk_family?: string
          section?: string
          work_unit?: string
        }
        Update: {
          advancement_status?: string
          comments?: string
          cost?: number | null
          dangerous_situation?: string
          deadline?: string
          id?: string
          measure_description?: string
          measure_type?: string
          objectives?: string
          papripact_id?: string
          proofs?: string[]
          residual_risk?: number | null
          resources?: string
          responsible?: string
          risk_family?: string
          section?: string
          work_unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "papripact_measures_papripact_id_fkey"
            columns: ["papripact_id"]
            isOneToOne: false
            referencedRelation: "papripacts"
            referencedColumns: ["id"]
          },
        ]
      }
      papripact_work_units: {
        Row: {
          id: string
          jobs: string
          name: string
          papripact_id: string
          staff_count: number
          unit_number: string
        }
        Insert: {
          id?: string
          jobs?: string
          name?: string
          papripact_id: string
          staff_count?: number
          unit_number?: string
        }
        Update: {
          id?: string
          jobs?: string
          name?: string
          papripact_id?: string
          staff_count?: number
          unit_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "papripact_work_units_papripact_id_fkey"
            columns: ["papripact_id"]
            isOneToOne: false
            referencedRelation: "papripacts"
            referencedColumns: ["id"]
          },
        ]
      }
      papripacts: {
        Row: {
          activity_description: string
          actors: string
          address: string
          created_at: string
          created_by: string
          designated_person: string
          employer_name: string
          entity_id: string
          headcount: number
          id: string
          orientations_bilan: string
          orientations_programme: string
          site_id: string
          status: string
          updated_at: string
          year: number
        }
        Insert: {
          activity_description?: string
          actors?: string
          address?: string
          created_at?: string
          created_by: string
          designated_person?: string
          employer_name?: string
          entity_id: string
          headcount?: number
          id?: string
          orientations_bilan?: string
          orientations_programme?: string
          site_id: string
          status?: string
          updated_at?: string
          year: number
        }
        Update: {
          activity_description?: string
          actors?: string
          address?: string
          created_at?: string
          created_by?: string
          designated_person?: string
          employer_name?: string
          entity_id?: string
          headcount?: number
          id?: string
          orientations_bilan?: string
          orientations_programme?: string
          site_id?: string
          status?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          entity_scope: string[] | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          site_scope: string[] | null
          user_id: string
        }
        Insert: {
          entity_scope?: string[] | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          site_scope?: string[] | null
          user_id: string
        }
        Update: {
          entity_scope?: string[] | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          site_scope?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      action_priority: "critical" | "high" | "medium" | "low"
      action_status:
        | "not_started"
        | "in_progress"
        | "completed"
        | "overdue"
        | "cancelled"
      app_role:
        | "group_qse_admin"
        | "site_qse_admin"
        | "operations_manager"
        | "cssct_member"
        | "reporter"
        | "internal_auditor"
      incident_status:
        | "draft"
        | "reported"
        | "under_investigation"
        | "analyzed"
        | "closed"
      incident_type:
        | "at_with_stop"
        | "at_without_stop"
        | "commute"
        | "relapse"
        | "near_miss"
        | "hazardous_situation"
      stop_level:
        | "substitution"
        | "technical"
        | "organizational"
        | "ppe_training"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      action_priority: ["critical", "high", "medium", "low"],
      action_status: [
        "not_started",
        "in_progress",
        "completed",
        "overdue",
        "cancelled",
      ],
      app_role: [
        "group_qse_admin",
        "site_qse_admin",
        "operations_manager",
        "cssct_member",
        "reporter",
        "internal_auditor",
      ],
      incident_status: [
        "draft",
        "reported",
        "under_investigation",
        "analyzed",
        "closed",
      ],
      incident_type: [
        "at_with_stop",
        "at_without_stop",
        "commute",
        "relapse",
        "near_miss",
        "hazardous_situation",
      ],
      stop_level: [
        "substitution",
        "technical",
        "organizational",
        "ppe_training",
      ],
    },
  },
} as const
