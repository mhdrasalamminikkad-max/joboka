export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      admin_audit_log: {
        Row: {
          action: string;
          admin_id: string;
          created_at: string;
          detail: NonNullable<Json>;
          id: string;
          target_id: string;
          target_table: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          admin_id: string;
          created_at?: string;
          detail?: NonNullable<Json>;
          id?: string;
          target_id: string;
          target_table: string;
        };
        Update: {
          action?: string;
          admin_id?: string;
          created_at?: string;
          detail?: NonNullable<Json>;
          id?: string;
          target_id?: string;
          target_table?: string;
        };
        Relationships: [];
      };
      career_entries: {
        Row: {
          category: string;
          created_at: string;
          description: string;
          id: string;
          link: string;
          organization: string;
          period: string;
          title: string;
          user_id: string;
          verification_status: string;
          verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          created_at?: string;
          description?: string;
          id?: string;
          link?: string;
          organization?: string;
          period?: string;
          title: string;
          user_id: string;
          verification_status?: string;
          verified_at?: string | null;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string;
          id?: string;
          link?: string;
          organization?: string;
          period?: string;
          title?: string;
          user_id?: string;
          verification_status?: string;
          verified_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "career_entries_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      founding_employer_applications: {
        Row: {
          admin_note: string;
          city: string;
          company_name: string;
          company_size: string;
          contact_name: string;
          contact_phone: string;
          contact_role: string;
          created_at: string;
          direct_hiring_declared: boolean;
          hiring_needs: string;
          id: string;
          industry: string;
          registration_number: string;
          status: string;
          user_id: string;
          website: string;
        };
        ComputedFields: never;
        Insert: {
          admin_note?: string;
          city: string;
          company_name: string;
          company_size?: string;
          contact_name: string;
          contact_phone?: string;
          contact_role: string;
          created_at?: string;
          direct_hiring_declared: boolean;
          hiring_needs?: string;
          id?: string;
          industry: string;
          registration_number: string;
          status?: string;
          user_id: string;
          website?: string;
        };
        Update: {
          admin_note?: string;
          city?: string;
          company_name?: string;
          company_size?: string;
          contact_name?: string;
          contact_phone?: string;
          contact_role?: string;
          created_at?: string;
          direct_hiring_declared?: boolean;
          hiring_needs?: string;
          id?: string;
          industry?: string;
          registration_number?: string;
          status?: string;
          user_id?: string;
          website?: string;
        };
        Relationships: [
          {
            foreignKeyName: "founding_employer_applications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      fraud_reports: {
        Row: {
          admin_note: string;
          created_at: string;
          details: string;
          id: string;
          reason: string;
          reporter_id: string;
          status: string;
          target_label: string;
          target_ref: string;
          target_type: string;
        };
        ComputedFields: never;
        Insert: {
          admin_note?: string;
          created_at?: string;
          details: string;
          id?: string;
          reason: string;
          reporter_id: string;
          status?: string;
          target_label?: string;
          target_ref: string;
          target_type: string;
        };
        Update: {
          admin_note?: string;
          created_at?: string;
          details?: string;
          id?: string;
          reason?: string;
          reporter_id?: string;
          status?: string;
          target_label?: string;
          target_ref?: string;
          target_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "fraud_reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          account_type: string;
          availability_mode: string;
          bio: string;
          career_id: string;
          city: string;
          created_at: string;
          expected_salary: number | null;
          experience_years: number;
          full_name: string;
          headline: string;
          id: string;
          is_public: boolean;
          languages: string[];
          preferred_cities: string[];
          preferred_industries: string[];
          qualification: string;
          skills: string[];
          updated_at: string;
          work_modes: string[];
        };
        ComputedFields: never;
        Insert: {
          account_type?: string;
          availability_mode?: string;
          bio?: string;
          career_id: string;
          city?: string;
          created_at?: string;
          expected_salary?: number | null;
          experience_years?: number;
          full_name?: string;
          headline?: string;
          id: string;
          is_public?: boolean;
          languages?: string[];
          preferred_cities?: string[];
          preferred_industries?: string[];
          qualification?: string;
          skills?: string[];
          updated_at?: string;
          work_modes?: string[];
        };
        Update: {
          account_type?: string;
          availability_mode?: string;
          bio?: string;
          career_id?: string;
          city?: string;
          created_at?: string;
          expected_salary?: number | null;
          experience_years?: number;
          full_name?: string;
          headline?: string;
          id?: string;
          is_public?: boolean;
          languages?: string[];
          preferred_cities?: string[];
          preferred_industries?: string[];
          qualification?: string;
          skills?: string[];
          updated_at?: string;
          work_modes?: string[];
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_public_career_profile: { Args: { _career_id: string }; Returns: Json };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "admin" | "moderator" | "user";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const;
