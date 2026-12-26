import { z } from "zod";
import type { ActivityType, LeadPriority, OpportunityStage, PreferredChannel, TaskStatus } from "@/types/database";

export const OPPORTUNITY_STAGES: Array<{ value: OpportunityStage; label: string }> = [
  { value: "new", label: "New" },
  { value: "qualification", label: "Qualification" },
  { value: "discovery", label: "Discovery" },
  { value: "diagnosis", label: "Diagnosis" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

export const ACTIVITY_TYPES: Array<{ value: ActivityType; label: string }> = [
  { value: "call", label: "Call" },
  { value: "meeting", label: "Meeting" },
  { value: "email", label: "Email" },
  { value: "discovery", label: "Discovery session" },
  { value: "follow_up", label: "Follow-up reminder" },
  { value: "decision", label: "Important decision" },
  { value: "task", label: "Internal task" },
  { value: "note", label: "Note" },
];

export const PRIORITY_OPTIONS: Array<{ value: LeadPriority; label: string }> = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export const PREFERRED_CHANNELS: Array<{ value: PreferredChannel; label: string }> = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "meeting", label: "In-person meeting" },
  { value: "other", label: "Other" },
];

export const TASK_STATUSES: Array<{ value: TaskStatus; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const optionalUuid = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || z.string().uuid().safeParse(v).success, {
    message: "Invalid reference ID.",
  });

export const companySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Company name is required.").max(180),
  industry: z.string().trim().max(120).optional().default(""),
  website: z
    .string()
    .trim()
    .max(255)
    .optional()
    .default("")
    .refine(
      (v) => v === "" || /^https?:\/\//i.test(v) || /^[a-z0-9.-]+\.[a-z]{2,}/i.test(v),
      "Enter a valid website URL.",
    ),
  location: z.string().trim().max(160).optional().default(""),
  businessSize: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(4000).optional().default(""),
  primaryContactId: optionalUuid,
  notes: z.string().trim().max(6000).optional().default(""),
});

export const contactSchema = z.object({
  id: z.string().uuid().optional(),
  companyId: optionalUuid,
  fullName: z.string().trim().min(2, "Full name is required.").max(160),
  position: z.string().trim().max(120).optional().default(""),
  email: z
    .string()
    .trim()
    .max(254)
    .optional()
    .default("")
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "Enter a valid email."),
  phone: z.string().trim().max(40).optional().default(""),
  preferredChannel: z.enum(["email", "phone", "whatsapp", "meeting", "other"]).default("email"),
  consentToContact: z.boolean().default(true),
  marketingConsent: z.boolean().default(false),
  notes: z.string().trim().max(6000).optional().default(""),
});

export const opportunitySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2, "Opportunity title is required.").max(200),
  companyId: optionalUuid,
  primaryContactId: optionalUuid,
  leadId: optionalUuid,
  stage: z
    .enum(["new", "qualification", "discovery", "diagnosis", "proposal", "negotiation", "won", "lost"])
    .default("new"),
  estimatedValueMajor: z.string().trim().optional().default(""),
  currency: z.string().trim().length(3).default("KES"),
  expectedCloseDate: z.string().trim().optional().default(""),
  probability: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (v) => v === "" || (Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 100),
      "Probability must be between 0 and 100.",
    ),
  source: z.string().trim().max(120).optional().default(""),
  nextAction: z.string().trim().max(500).optional().default(""),
  outcomeNotes: z.string().trim().max(4000).optional().default(""),
});

export const activitySchema = z.object({
  activityType: z.enum(["call", "meeting", "email", "discovery", "task", "follow_up", "decision", "note"]),
  title: z.string().trim().min(2, "Title is required.").max(200),
  description: z.string().trim().max(6000).optional().default(""),
  occurredAt: z.string().trim().optional().default(""),
  leadId: optionalUuid,
  companyId: optionalUuid,
  contactId: optionalUuid,
  opportunityId: optionalUuid,
});

export const taskSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2, "Task title is required.").max(200),
  description: z.string().trim().max(4000).optional().default(""),
  dueDate: z.string().trim().optional().default(""),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]).default("pending"),
  leadId: optionalUuid,
  companyId: optionalUuid,
  contactId: optionalUuid,
  opportunityId: optionalUuid,
});

export const convertLeadSchema = z.object({
  leadId: z.string().uuid(),
  companyName: z.string().trim().max(180).optional().default(""),
  industry: z.string().trim().max(120).optional().default(""),
  createOpportunity: z.boolean().default(true),
  opportunityTitle: z.string().trim().max(200).optional().default(""),
  estimatedValueMajor: z.string().trim().optional().default(""),
  currency: z.string().trim().length(3).default("KES"),
});
