export type UserRole = "admin" | "member";

export type LeadSource = "assessment" | "contact" | "manual" | "other";

export type LeadStatus =
  | "new"
  | "reviewing"
  | "contacted"
  | "discovery_scheduled"
  | "proposal_sent"
  | "paid_pilot"
  | "won"
  | "lost"
  | "archived";

export type AssessmentSubmissionStatus = "submitted" | "reviewed" | "archived";

export type ProfileRow = {
  id: string;
  display_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

export type LeadRow = {
  id: string;
  source: LeadSource;
  contact_name: string;
  business_name: string | null;
  email: string | null;
  phone: string | null;
  sector: string | null;
  problem_category: string | null;
  message: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  next_follow_up_at: string | null;
  consent_to_contact: boolean;
  marketing_consent: boolean;
  created_at: string;
  updated_at: string;
};

export type PreliminarySummary = {
  version: string;
  category:
    | "needs_discovery"
    | "potential_process_bottleneck"
    | "possible_automation_candidate"
    | "high_priority_friction";
  categoryLabel: string;
  certainty: "low" | "moderate" | "higher";
  certaintyNote: string;
  problemAreaLabel: string;
  problemRestatement: string;
  potentialRisks: string[];
  missingInformation: string[];
  suggestedNextStep: string;
  dimensions: {
    urgency: { score: number | null; max: number; note: string };
    recurrence: { score: number | null; max: number; note: string };
    impact: { score: number | null; max: number; note: string };
    readiness: { score: number | null; max: number; note: string };
  };
  aiEnrichment?: {
    source: "ai_assisted";
    provider: string;
    model: string;
    generatedAt: string;
    executiveNote: string;
    refinedRisks: string[];
    clarifyingQuestions: string[];
    suggestedFirstStep: string;
  };
  disclaimer: string;
};

export type AssessmentRow = {
  id: string;
  lead_id: string;
  business_context: Record<string, unknown>;
  problem_context: Record<string, unknown>;
  impact_context: Record<string, unknown>;
  preliminary_summary: PreliminarySummary;
  scoring_version: string;
  submission_status: AssessmentSubmissionStatus;
  created_at: string;
};

export type LeadNoteRow = {
  id: string;
  lead_id: string;
  author_id: string;
  note: string;
  created_at: string;
};

export type LeadStatusEventRow = {
  id: string;
  lead_id: string;
  changed_by: string;
  previous_status: LeadStatus;
  new_status: LeadStatus;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & Pick<ProfileRow, "id">;
        Update: Partial<Omit<ProfileRow, "id" | "created_at">>;
        Relationships: [];
      };
      leads: {
        Row: LeadRow;
        Insert: {
          source: LeadSource;
          contact_name: string;
          business_name?: string | null;
          email?: string | null;
          phone?: string | null;
          sector?: string | null;
          problem_category?: string | null;
          message?: string | null;
          status?: LeadStatus;
          assigned_to?: string | null;
          next_follow_up_at?: string | null;
          consent_to_contact: boolean;
          marketing_consent?: boolean;
        };
        Update: Partial<Omit<LeadRow, "id" | "created_at">>;
        Relationships: [];
      };
      assessments: {
        Row: AssessmentRow;
        Insert: {
          lead_id: string;
          business_context: Record<string, unknown>;
          problem_context: Record<string, unknown>;
          impact_context: Record<string, unknown>;
          preliminary_summary: PreliminarySummary;
          scoring_version: string;
          submission_status?: AssessmentSubmissionStatus;
        };
        Update: Partial<Omit<AssessmentRow, "id" | "created_at">>;
        Relationships: [];
      };
      lead_notes: {
        Row: LeadNoteRow;
        Insert: {
          lead_id: string;
          author_id: string;
          note: string;
        };
        Update: Partial<LeadNoteRow>;
        Relationships: [];
      };
      lead_status_events: {
        Row: LeadStatusEventRow;
        Insert: {
          lead_id: string;
          changed_by: string;
          previous_status: LeadStatus;
          new_status: LeadStatus;
        };
        Update: Partial<LeadStatusEventRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      submit_assessment_atomic: {
        Args: {
          p_contact_name: string;
          p_business_name: string | null;
          p_email: string | null;
          p_phone: string | null;
          p_sector: string | null;
          p_problem_category: string | null;
          p_message: string | null;
          p_consent_to_contact: boolean;
          p_marketing_consent: boolean;
          p_business_context: Record<string, unknown>;
          p_problem_context: Record<string, unknown>;
          p_impact_context: Record<string, unknown>;
          p_preliminary_summary: PreliminarySummary;
          p_scoring_version: string;
        };
        Returns: { lead_id: string; assessment_id: string }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
