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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      checkout_reminders: {
        Row: {
          completed_at: string | null
          created_at: string
          email_reminder_sent_at: string | null
          id: string
          items: NonNullable<Json>
          sms_reminder_sent_at: string | null
          status: string
          subtotal: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          email_reminder_sent_at?: string | null
          id?: string
          items: NonNullable<Json>
          sms_reminder_sent_at?: string | null
          status?: string
          subtotal: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          email_reminder_sent_at?: string | null
          id?: string
          items?: NonNullable<Json>
          sms_reminder_sent_at?: string | null
          status?: string
          subtotal?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkout_reminders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      marketing_signups: {
        Row: {
          consented_at: string
          created_at: string
          email: string
          id: string
          organization: string | null
        }
        ComputedFields: never
        Insert: {
          consented_at?: string
          created_at?: string
          email: string
          id?: string
          organization?: string | null
        }
        Update: {
          consented_at?: string
          created_at?: string
          email?: string
          id?: string
          organization?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          affiliation: string | null
          city: string
          created_at: string
          customer_name: string
          discount: number
          email: string
          gift_code: string | null
          id: string
          items: NonNullable<Json>
          lab_tools_total: number
          notes: string | null
          order_ref: string
          organization: string
          payment_method: string
          payment_name: string | null
          phone: string | null
          policy_version: string | null
          processing_fee: number
          proof_path: string
          shipping: number | null
          state: string
          status: string
          subtotal: number
          total: number | null
          user_id: string | null
          zip: string
        }
        ComputedFields: never
        Insert: {
          address: string
          affiliation?: string | null
          city: string
          created_at?: string
          customer_name: string
          discount?: number
          email: string
          gift_code?: string | null
          id?: string
          items: NonNullable<Json>
          lab_tools_total?: number
          notes?: string | null
          order_ref: string
          organization: string
          payment_method: string
          payment_name?: string | null
          phone?: string | null
          policy_version?: string | null
          processing_fee?: number
          proof_path: string
          shipping?: number | null
          state: string
          status?: string
          subtotal: number
          total?: number | null
          user_id?: string | null
          zip: string
        }
        Update: {
          address?: string
          affiliation?: string | null
          city?: string
          created_at?: string
          customer_name?: string
          discount?: number
          email?: string
          gift_code?: string | null
          id?: string
          items?: NonNullable<Json>
          lab_tools_total?: number
          notes?: string | null
          order_ref?: string
          organization?: string
          payment_method?: string
          payment_name?: string | null
          phone?: string | null
          policy_version?: string | null
          processing_fee?: number
          proof_path?: string
          shipping?: number | null
          state?: string
          status?: string
          subtotal?: number
          total?: number | null
          user_id?: string | null
          zip?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          checkout_email_reminders_opt_in: boolean
          checkout_sms_reminders_opt_in: boolean
          created_at: string
          email: string | null
          full_name: string | null
          phone: string | null
          preferences_updated_at: string
          promotions_email_opt_in: boolean
          promotions_sms_opt_in: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkout_email_reminders_opt_in?: boolean
          checkout_sms_reminders_opt_in?: boolean
          created_at?: string
          email?: string | null
          full_name?: string | null
          phone?: string | null
          preferences_updated_at?: string
          promotions_email_opt_in?: boolean
          promotions_sms_opt_in?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          checkout_email_reminders_opt_in?: boolean
          checkout_sms_reminders_opt_in?: boolean
          created_at?: string
          email?: string | null
          full_name?: string | null
          phone?: string | null
          preferences_updated_at?: string
          promotions_email_opt_in?: boolean
          promotions_sms_opt_in?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      usa_inventory: {
        Row: {
          slug: string
          vials_left: number
        }
        ComputedFields: never
        Insert: {
          slug: string
          vials_left: number
        }
        Update: {
          slug?: string
          vials_left?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
