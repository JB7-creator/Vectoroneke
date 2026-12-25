import { z } from "zod";

export const PROBLEM_AREA_OPTIONS = [
  { value: "sales_follow_up", label: "Sales & follow-up" },
  { value: "customer_service", label: "Customer service" },
  { value: "inventory", label: "Inventory & stock" },
  { value: "quoting_orders", label: "Quoting & orders" },
  { value: "operations", label: "Operations & administration" },
  { value: "reporting", label: "Reporting & visibility" },
  { value: "staff_workflow", label: "Staff workflow & handoffs" },
  { value: "marketing_digital", label: "Marketing & digital presence" },
  { value: "integrations_data", label: "Integrations & data" },
  { value: "other", label: "Other operational friction" },
] as const;

export const TEAM_SIZE_OPTIONS = [
  { value: "solo", label: "Just me (1)" },
  { value: "2_5", label: "2–5 people" },
  { value: "6_15", label: "6–15 people" },
  { value: "16_50", label: "16–50 people" },
  { value: "51_plus", label: "51+ people" },
] as const;

export const FREQUENCY_OPTIONS = [
  { value: "daily", label: "Daily or multiple times a day" },
  { value: "weekly", label: "A few times a week" },
  { value: "monthly", label: "Monthly or around deadlines" },
  { value: "occasional", label: "Occasionally / unpredictable" },
  { value: "unsure", label: "Not sure yet" },
] as const;

export const URGENCY_OPTIONS = [
  { value: "immediate", label: "Now — it is actively slowing us down" },
  { value: "near_term", label: "Next 1–3 months" },
  { value: "planning", label: "3–6 months / planning ahead" },
  { value: "exploring", label: "Just exploring options" },
] as const;

export const CONTACT_METHOD_OPTIONS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone call" },
  { value: "whatsapp", label: "WhatsApp" },
] as const;

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters.`)
    .optional()
    .default("");

export const businessContextSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .min(2, "Please enter your business name.")
      .max(180, "Business name is too long."),
    sector: z
      .string()
      .trim()
      .min(2, "Please select or describe your sector.")
      .max(120, "Sector name is too long."),
    sectorOther: optionalTrimmed(120),
    teamSize: z
      .enum(["", "solo", "2_5", "6_15", "16_50", "51_plus"])
      .optional()
      .default(""),
    location: optionalTrimmed(120),
    respondentRole: optionalTrimmed(120),
  })
  .refine((data) => data.sector !== "Other" || data.sectorOther.length >= 2, {
    message: "Please specify your sector or industry.",
    path: ["sectorOther"],
  });

export const problemContextSchema = z.object({
  primaryArea: z.enum(
    [
      "sales_follow_up",
      "customer_service",
      "inventory",
      "quoting_orders",
      "operations",
      "reporting",
      "staff_workflow",
      "marketing_digital",
      "integrations_data",
      "other",
    ],
    { error: "Please choose the primary problem area." },
  ),
  currentSituation: z
    .string()
    .trim()
    .min(20, "Please share at least a brief sentence (20+ characters) on what happens today.")
    .max(2500, "Please keep this description under 2,500 characters."),
  affectedRoles: optionalTrimmed(300),
  frequency: z
    .enum(["", "daily", "weekly", "monthly", "occasional", "unsure"])
    .optional()
    .default(""),
  currentTools: optionalTrimmed(400),
});

export const impactContextSchema = z.object({
  consequences: z
    .string()
    .trim()
    .min(10, "Please describe what happens when this problem occurs.")
    .max(1500, "Please keep this under 1,500 characters."),
  estimatedTimeLost: optionalTrimmed(200),
  knownImpact: optionalTrimmed(1000),
  desiredImprovement: z
    .string()
    .trim()
    .min(10, "Please share what a better outcome would look like.")
    .max(1500, "Please keep this under 1,500 characters."),
  urgency: z
    .enum(["", "immediate", "near_term", "planning", "exploring"])
    .optional()
    .default(""),
});

export const contactConsentSchema = z
  .object({
    contactName: z
      .string()
      .trim()
      .min(2, "Please enter your name.")
      .max(160, "Name is too long."),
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
        message: "Please enter a valid phone number (include country code if outside Kenya).",
      }),
    preferredContactMethod: z
      .enum(["", "email", "phone", "whatsapp"])
      .optional()
      .default(""),
    consentToContact: z.boolean().refine((val) => val === true, {
      message: "Please confirm you agree to be contacted about this assessment.",
    }),
    marketingConsent: z.boolean().optional().default(false),
    // Honeypot field — real users leave this blank.
    website: z.string().max(200).optional().default(""),
  })
  .refine((data) => data.email.length > 0 || data.phone.length > 0, {
    message: "Please provide at least an email address or phone number.",
    path: ["email"],
  });

export const fullAssessmentSchema = z.object({
  businessContext: businessContextSchema,
  problemContext: problemContextSchema,
  impactContext: impactContextSchema,
  contact: contactConsentSchema,
});

export type BusinessContextInput = z.infer<typeof businessContextSchema>;
export type ProblemContextInput = z.infer<typeof problemContextSchema>;
export type ImpactContextInput = z.infer<typeof impactContextSchema>;
export type ContactConsentInput = z.infer<typeof contactConsentSchema>;
export type FullAssessmentInput = z.infer<typeof fullAssessmentSchema>;
