import { z } from "zod";
import type { LeadStatus } from "@/types/database";

export const LEAD_STATUS_OPTIONS: Array<{
  value: LeadStatus;
  label: string;
  tone: "neutral" | "info" | "pine" | "warning" | "burgundy" | "muted";
}> = [
  { value: "new", label: "New", tone: "burgundy" },
  { value: "reviewing", label: "Reviewing", tone: "info" },
  { value: "contacted", label: "Contacted", tone: "info" },
  { value: "discovery_scheduled", label: "Discovery Scheduled", tone: "pine" },
  { value: "proposal_sent", label: "Proposal Sent", tone: "warning" },
  { value: "paid_pilot", label: "Paid Pilot", tone: "pine" },
  { value: "won", label: "Won", tone: "pine" },
  { value: "lost", label: "Lost", tone: "muted" },
  { value: "archived", label: "Archived", tone: "muted" },
];

export const LEAD_STATUS_MAP = new Map(LEAD_STATUS_OPTIONS.map((item) => [item.value, item]));

export const CONTACT_REASONS = [
  "Discuss a workflow or operational problem",
  "Request a discovery conversation",
  "Question about a Solutions Lab prototype",
  "Speaking, research, or collaboration",
  "Privacy or data request",
  "Other",
] as const;

export const contactSubmissionSchema = z
  .object({
    contactName: z
      .string()
      .trim()
      .min(2, "Please enter your name.")
      .max(160, "Name is too long."),
    businessName: z.string().trim().max(180, "Business name is too long.").optional().default(""),
    email: z
      .string()
      .trim()
      .max(254, "Email address is too long.")
      .optional()
      .default("")
      .refine((value) => value === "" || z.string().email().safeParse(value).success, {
        message: "Please enter a valid email address.",
      }),
    phone: z
      .string()
      .trim()
      .max(40, "Phone number is too long.")
      .optional()
      .default("")
      .refine((value) => value === "" || /^[+\d][\d\s()-]{6,39}$/.test(value), {
        message: "Please enter a valid phone number.",
      }),
    reason: z.string().trim().min(2, "Please choose a reason for contacting us.").max(120),
    message: z
      .string()
      .trim()
      .min(10, "Please share a short message (10+ characters).")
      .max(4000, "Please keep your message under 4,000 characters."),
    consentToContact: z.boolean().refine((val) => val === true, {
      message: "Please confirm we may respond to your enquiry.",
    }),
    // Honeypot
    website: z.string().max(200).optional().default(""),
  })
  .refine((data) => data.email.length > 0 || data.phone.length > 0, {
    message: "Please provide at least an email address or phone number.",
    path: ["email"],
  });

export const updateLeadStatusSchema = z.object({
  leadId: z.string().uuid(),
  status: z.enum([
    "new",
    "reviewing",
    "contacted",
    "discovery_scheduled",
    "proposal_sent",
    "paid_pilot",
    "won",
    "lost",
    "archived",
  ]),
});

export const updateFollowUpSchema = z.object({
  leadId: z.string().uuid(),
  nextFollowUpAt: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine(
      (value) => value === "" || !Number.isNaN(Date.parse(value)),
      "Please enter a valid follow-up date.",
    ),
});

export const addLeadNoteSchema = z.object({
  leadId: z.string().uuid(),
  note: z
    .string()
    .trim()
    .min(2, "Note cannot be empty.")
    .max(4000, "Note must be under 4,000 characters."),
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
