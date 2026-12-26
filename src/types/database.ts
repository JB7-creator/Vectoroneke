export type UserRole = "admin" | "member";

export type LeadSource = "assessment" | "contact" | "manual" | "other";

export type LeadPriority = "low" | "medium" | "high" | "urgent";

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

export type PreferredChannel = "email" | "phone" | "whatsapp" | "meeting" | "other";

export type OpportunityStage =
  | "new"
  | "qualification"
  | "discovery"
  | "diagnosis"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export type ActivityType =
  | "call"
  | "meeting"
  | "email"
  | "discovery"
  | "task"
  | "follow_up"
  | "decision"
  | "note";

export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";

export type MediaAssetKind =
  | "project_image"
  | "article_cover"
  | "content_video"
  | "content_thumbnail"
  | "brand_asset"
  | "supporting_image"
  | "internal_file";

export type MediaVisibility = "public" | "private";

export type ProjectImplementationStatus =
  | "Concept"
  | "Prototype"
  | "Internal Tool"
  | "Pilot"
  | "Live Deployment";

export type TruthfulnessClassification =
  | "illustrative_concept"
  | "internal_demonstration"
  | "client_implementation";

export type ProjectPublishStatus = "draft" | "published" | "archived";

export type InsightPublishStatus = "draft" | "in_review" | "scheduled" | "published" | "archived";

export type QuotationStatus =
  | "draft"
  | "approved_internally"
  | "sent"
  | "accepted"
  | "rejected"
  | "expired"
  | "withdrawn";

export type DiscountType = "none" | "fixed" | "percent";

export type BrandIdentity = "vector_one" | "personal_creator";

export type ContentStage =
  | "idea"
  | "research"
  | "script"
  | "ready_to_record"
  | "recorded"
  | "editing"
  | "review"
  | "approved"
  | "scheduled"
  | "published"
  | "repurposed";

export type ContentPlatform = "tiktok" | "instagram" | "youtube_shorts" | "facebook" | "linkedin";

export type PlatformPostStatus = "draft" | "scheduled" | "published" | "cancelled";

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
  priority: LeadPriority;
  assigned_to: string | null;
  next_follow_up_at: string | null;
  company_id: string | null;
  contact_id: string | null;
  opportunity_id: string | null;
  converted_at: string | null;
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

export type CompanyRow = {
  id: string;
  name: string;
  industry: string | null;
  website: string | null;
  location: string | null;
  business_size: string | null;
  description: string | null;
  primary_contact_id: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ContactRow = {
  id: string;
  company_id: string | null;
  full_name: string;
  position: string | null;
  email: string | null;
  phone: string | null;
  preferred_channel: PreferredChannel;
  consent_to_contact: boolean;
  marketing_consent: boolean;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type OpportunityRow = {
  id: string;
  title: string;
  company_id: string | null;
  primary_contact_id: string | null;
  lead_id: string | null;
  stage: OpportunityStage;
  estimated_value_minor: number | null;
  currency: string;
  expected_close_date: string | null;
  probability: number | null;
  source: string | null;
  assigned_to: string | null;
  next_action: string | null;
  outcome_notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ActivityRow = {
  id: string;
  activity_type: ActivityType;
  title: string;
  description: string | null;
  occurred_at: string;
  author_id: string;
  lead_id: string | null;
  company_id: string | null;
  contact_id: string | null;
  opportunity_id: string | null;
  created_at: string;
};

export type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  due_date: string | null;
  priority: LeadPriority;
  status: TaskStatus;
  completed_at: string | null;
  lead_id: string | null;
  company_id: string | null;
  contact_id: string | null;
  opportunity_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type MediaAssetRow = {
  id: string;
  storage_bucket: string;
  storage_path: string;
  original_filename: string;
  mime_type: string;
  byte_size: number;
  width: number | null;
  height: number | null;
  title: string | null;
  alt_text: string;
  asset_kind: MediaAssetKind;
  visibility: MediaVisibility;
  metadata: Record<string, unknown>;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  short_problem: string;
  intended_context: string;
  problem_category: string;
  problem_area_slug: string;
  solution_type: string;
  implementation_status: ProjectImplementationStatus;
  truthfulness_classification: TruthfulnessClassification;
  status_note: string;
  summary: string;
  sample_data_label: string;
  who_experiences_it: string;
  existing_situation: string;
  proposed_approach: string[];
  boundaries: string[];
  not_yet_implemented: string[];
  technologies: string[];
  tags: string[];
  validation_checklist: string[];
  demo_url: string | null;
  related_service_slugs: string[];
  related_insight_slugs: string[];
  cover_media_id: string | null;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  publish_status: ProjectPublishStatus;
  published_at: string | null;
  sort_order: number;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectMediaRow = {
  id: string;
  project_id: string;
  media_asset_id: string | null;
  image_url: string;
  caption: string | null;
  alt_text: string;
  sort_order: number;
  created_at: string;
};

export type InsightCategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
  created_at: string;
};

export type InsightContentBlock = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  kind?: "editorial" | "factual";
  sourceNote?: string;
};

export type InsightRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category_id: string | null;
  category_name: string;
  tags: string[];
  content_blocks: InsightContentBlock[];
  cover_media_id: string | null;
  cover_image_url: string | null;
  cover_image_alt: string;
  author_name: string;
  author_role: string;
  editorial_note: string;
  seo_title: string | null;
  seo_description: string | null;
  related_solution_slugs: string[];
  related_service_slugs: string[];
  reading_time_minutes: number | null;
  publish_status: InsightPublishStatus;
  published_at: string | null;
  scheduled_for: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type QuotationMilestone = {
  title: string;
  percentage?: number;
  dueNote?: string;
};

export type QuotationRow = {
  id: string;
  quote_number: string;
  version: number;
  company_id: string | null;
  contact_id: string | null;
  opportunity_id: string | null;
  title: string;
  executive_summary: string;
  scope_of_work: string;
  deliverables: string[];
  assumptions_and_exclusions: string;
  payment_terms: string;
  milestones: QuotationMilestone[];
  currency: string;
  subtotal_minor: number;
  discount_type: DiscountType;
  discount_value: number;
  discount_minor: number;
  tax_rate_bps: number;
  tax_minor: number;
  total_minor: number;
  status: QuotationStatus;
  valid_until: string | null;
  sent_at: string | null;
  sent_confirmed_by: string | null;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type QuotationItemRow = {
  id: string;
  quotation_id: string;
  sort_order: number;
  title: string;
  description: string | null;
  quantity: number;
  unit_label: string;
  unit_price_minor: number;
  line_total_minor: number;
  created_at: string;
};

export type QuotationRevisionRow = {
  id: string;
  quotation_id: string;
  version: number;
  status_at_snapshot: string;
  snapshot: Record<string, unknown>;
  change_summary: string | null;
  created_by: string | null;
  created_at: string;
};

export type ContentPillarRow = {
  id: string;
  brand_identity: BrandIdentity;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type ContentIdeaRow = {
  id: string;
  brand_identity: BrandIdentity;
  pillar_id: string | null;
  topic: string;
  audience: string | null;
  problem_or_interest: string;
  research_notes: string;
  reference_links: string[];
  competitor_examples: string[];
  source_citations: string[];
  proposed_angle: string;
  hook_options: string[];
  priority: "low" | "medium" | "high";
  owner_id: string | null;
  status: "new" | "researching" | "promoted" | "archived";
  created_at: string;
  updated_at: string;
};

export type ContentItemRow = {
  id: string;
  idea_id: string | null;
  brand_identity: BrandIdentity;
  pillar_id: string | null;
  title: string;
  stage: ContentStage;
  format: string;
  target_duration_seconds: number | null;
  hook: string;
  script: string;
  shot_list: string;
  voiceover: string;
  captions: string;
  cta: string;
  editing_notes: string;
  approval_status: "pending" | "approved" | "changes_requested";
  media_asset_ids: string[];
  owner_id: string | null;
  planned_publish_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ContentPlatformPostRow = {
  id: string;
  content_item_id: string;
  brand_identity: BrandIdentity;
  platform: ContentPlatform;
  account_identity: string;
  caption: string;
  hashtags: string;
  cta: string;
  media_asset_ids: string[];
  planned_publish_at: string | null;
  actual_publish_at: string | null;
  published_url: string | null;
  status: PlatformPostStatus;
  created_at: string;
  updated_at: string;
};

export type ContentMetricRow = {
  id: string;
  platform_post_id: string;
  collected_at: string;
  source_note: string;
  views: number | null;
  reach: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  watch_time_seconds: number | null;
  profile_visits: number | null;
  enquiries_attributed: number | null;
  recorded_by: string | null;
  created_at: string;
};

export type AdminOverviewStats = {
  totalLeads: number;
  newEnquiries: number;
  totalAssessments: number;
  activeOpportunities: number;
  followUpsDue: number;
  openQuotations: number;
  activeProjects: number;
  publishedProjects: number;
  contentAwaitingAction: number;
  publishedInsights: number;
  leadPipeline: Record<string, number>;
  opportunityPipeline: Array<{ stage: OpportunityStage; count: number; valueMinor: number }>;
  quotationTotalsByStatus: Array<{ status: QuotationStatus; count: number; totalMinor: number }>;
  projectStatusCounts: Array<{ status: ProjectImplementationStatus; count: number }>;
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
          priority?: LeadPriority;
          assigned_to?: string | null;
          next_follow_up_at?: string | null;
          company_id?: string | null;
          contact_id?: string | null;
          opportunity_id?: string | null;
          converted_at?: string | null;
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
      companies: {
        Row: CompanyRow;
        Insert: Partial<Omit<CompanyRow, "id" | "created_at" | "updated_at">> & Pick<CompanyRow, "name">;
        Update: Partial<Omit<CompanyRow, "id" | "created_at">>;
        Relationships: [];
      };
      contacts: {
        Row: ContactRow;
        Insert: Partial<Omit<ContactRow, "id" | "created_at" | "updated_at">> & Pick<ContactRow, "full_name">;
        Update: Partial<Omit<ContactRow, "id" | "created_at">>;
        Relationships: [];
      };
      opportunities: {
        Row: OpportunityRow;
        Insert: Partial<Omit<OpportunityRow, "id" | "created_at" | "updated_at">> & Pick<OpportunityRow, "title">;
        Update: Partial<Omit<OpportunityRow, "id" | "created_at">>;
        Relationships: [];
      };
      activities: {
        Row: ActivityRow;
        Insert: Partial<Omit<ActivityRow, "id" | "created_at">> & Pick<ActivityRow, "activity_type" | "title" | "author_id">;
        Update: Partial<Omit<ActivityRow, "id" | "created_at">>;
        Relationships: [];
      };
      tasks: {
        Row: TaskRow;
        Insert: Partial<Omit<TaskRow, "id" | "created_at" | "updated_at">> & Pick<TaskRow, "title">;
        Update: Partial<Omit<TaskRow, "id" | "created_at">>;
        Relationships: [];
      };
      media_assets: {
        Row: MediaAssetRow;
        Insert: Partial<Omit<MediaAssetRow, "id" | "created_at" | "updated_at">> &
          Pick<MediaAssetRow, "storage_path" | "original_filename" | "mime_type" | "byte_size">;
        Update: Partial<Omit<MediaAssetRow, "id" | "created_at">>;
        Relationships: [];
      };
      projects: {
        Row: ProjectRow;
        Insert: Partial<Omit<ProjectRow, "id" | "created_at" | "updated_at">> &
          Pick<ProjectRow, "slug" | "title" | "short_problem">;
        Update: Partial<Omit<ProjectRow, "id" | "created_at">>;
        Relationships: [];
      };
      project_media: {
        Row: ProjectMediaRow;
        Insert: Partial<Omit<ProjectMediaRow, "id" | "created_at">> &
          Pick<ProjectMediaRow, "project_id" | "image_url">;
        Update: Partial<Omit<ProjectMediaRow, "id" | "created_at">>;
        Relationships: [];
      };
      insight_categories: {
        Row: InsightCategoryRow;
        Insert: Partial<Omit<InsightCategoryRow, "id" | "created_at">> &
          Pick<InsightCategoryRow, "slug" | "name">;
        Update: Partial<Omit<InsightCategoryRow, "id" | "created_at">>;
        Relationships: [];
      };
      insights: {
        Row: InsightRow;
        Insert: Partial<Omit<InsightRow, "id" | "created_at" | "updated_at">> &
          Pick<InsightRow, "slug" | "title">;
        Update: Partial<Omit<InsightRow, "id" | "created_at">>;
        Relationships: [];
      };
      quotations: {
        Row: QuotationRow;
        Insert: Partial<Omit<QuotationRow, "id" | "created_at" | "updated_at">> & Pick<QuotationRow, "title">;
        Update: Partial<Omit<QuotationRow, "id" | "created_at">>;
        Relationships: [];
      };
      quotation_items: {
        Row: QuotationItemRow;
        Insert: Partial<Omit<QuotationItemRow, "id" | "created_at">> &
          Pick<QuotationItemRow, "quotation_id" | "title" | "quantity" | "unit_price_minor" | "line_total_minor">;
        Update: Partial<Omit<QuotationItemRow, "id" | "created_at">>;
        Relationships: [];
      };
      quotation_revisions: {
        Row: QuotationRevisionRow;
        Insert: Partial<Omit<QuotationRevisionRow, "id" | "created_at">> &
          Pick<QuotationRevisionRow, "quotation_id" | "version" | "status_at_snapshot" | "snapshot">;
        Update: Partial<Omit<QuotationRevisionRow, "id" | "created_at">>;
        Relationships: [];
      };
      content_pillars: {
        Row: ContentPillarRow;
        Insert: Partial<Omit<ContentPillarRow, "id" | "created_at">> &
          Pick<ContentPillarRow, "brand_identity" | "slug" | "name">;
        Update: Partial<Omit<ContentPillarRow, "id" | "created_at">>;
        Relationships: [];
      };
      content_ideas: {
        Row: ContentIdeaRow;
        Insert: Partial<Omit<ContentIdeaRow, "id" | "created_at" | "updated_at">> &
          Pick<ContentIdeaRow, "brand_identity" | "topic">;
        Update: Partial<Omit<ContentIdeaRow, "id" | "created_at">>;
        Relationships: [];
      };
      content_items: {
        Row: ContentItemRow;
        Insert: Partial<Omit<ContentItemRow, "id" | "created_at" | "updated_at">> &
          Pick<ContentItemRow, "brand_identity" | "title">;
        Update: Partial<Omit<ContentItemRow, "id" | "created_at">>;
        Relationships: [];
      };
      content_platform_posts: {
        Row: ContentPlatformPostRow;
        Insert: Partial<Omit<ContentPlatformPostRow, "id" | "created_at" | "updated_at">> &
          Pick<ContentPlatformPostRow, "content_item_id" | "brand_identity" | "platform">;
        Update: Partial<Omit<ContentPlatformPostRow, "id" | "created_at">>;
        Relationships: [];
      };
      content_metrics: {
        Row: ContentMetricRow;
        Insert: Partial<Omit<ContentMetricRow, "id" | "created_at">> & Pick<ContentMetricRow, "platform_post_id">;
        Update: Partial<Omit<ContentMetricRow, "id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      next_quote_number: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      media_asset_usage_count: {
        Args: { p_asset_id: string };
        Returns: number;
      };
      get_admin_overview_stats: {
        Args: { p_since?: string | null };
        Returns: AdminOverviewStats;
      };
      convert_lead_to_crm: {
        Args: {
          p_lead_id: string;
          p_company_name?: string | null;
          p_industry?: string | null;
          p_create_opportunity?: boolean;
          p_opportunity_title?: string | null;
          p_estimated_value_minor?: number | null;
          p_currency?: string;
        };
        Returns: {
          company_id: string | null;
          contact_id: string | null;
          opportunity_id: string | null;
          reused_company: boolean;
          reused_contact: boolean;
        }[];
      };
      save_quotation_with_items: {
        Args: {
          p_quotation_id?: string | null;
          p_company_id?: string | null;
          p_contact_id?: string | null;
          p_opportunity_id?: string | null;
          p_title: string;
          p_executive_summary?: string;
          p_scope_of_work?: string;
          p_deliverables?: string[];
          p_assumptions_and_exclusions?: string;
          p_payment_terms?: string;
          p_milestones?: QuotationMilestone[];
          p_currency?: string;
          p_discount_type?: DiscountType;
          p_discount_value?: number;
          p_tax_rate_bps?: number;
          p_valid_until?: string | null;
          p_items: Array<{
            title: string;
            description?: string | null;
            quantity: number;
            unit_label?: string;
            unit_price_minor: number;
          }>;
          p_create_revision?: boolean;
          p_change_summary?: string | null;
        };
        Returns: {
          quotation_id: string;
          quote_number: string;
          version: number;
          subtotal_minor: number;
          discount_minor: number;
          tax_minor: number;
          total_minor: number;
        }[];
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
