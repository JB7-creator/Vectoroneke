import type { SolutionEntry } from "./types";

/**
 * Approved Release 1 illustrative entries.
 * Zero fabricated client names, testimonials, revenue figures, or fake deployed claims.
 */
export const SOLUTIONS: SolutionEntry[] = [
  {
    slug: "unified-enquiry-intake",
    title: "Unified Enquiry Intake & Follow-Up Desk",
    shortProblem:
      "Incoming customer requests scattered across WhatsApp, email, and calls get answered late or forgotten during peak hours.",
    intendedContext:
      "Service firms, equipment suppliers, vehicle dealers, and retail teams handling daily inbound enquiries across more than one channel.",
    problemCategory: "Sales & follow-up",
    problemAreaSlug: "lead-capture-and-follow-up",
    solutionType: "Web Application",
    status: "Prototype",
    statusNote:
      "Studio prototype pattern demonstrated by this very platform's Business Assessment and /admin lead inbox. No external client deployment is claimed.",
    summary:
      "A single structured intake flow paired with an internal follow-up queue, clear status stages, internal notes, and next-action dates.",
    sampleDataLabel: "Illustrative concept — no live client data shown.",
    whoExperiencesIt:
      "Business owners, sales desks, and branch managers who only notice missed enquiries when a prospect complains or buys elsewhere.",
    existingSituation:
      "Enquiries arrive on personal phones, shared email boxes, and walk-in desks. Ownership is informal, follow-up relies on memory, and leadership cannot see how many requests remain open.",
    proposedApproach: [
      "Replace open-ended initial messages with a concise mobile-first intake capturing context and consent.",
      "Store every request in one protected database with an explicit owner and status pipeline.",
      "Track next follow-up dates and status transitions so nothing disappears between shifts.",
    ],
    boundaries: [
      "Designed for structured qualification and manual follow-up—not bulk cold outreach or spam automation.",
      "Does not replace phone calls or in-person relationship building; it makes sure they happen on time.",
      "Not a multi-tenant SaaS CRM or automated WhatsApp bot in this prototype.",
    ],
    notYetImplemented: [
      "Automated two-way WhatsApp Business API message ingestion.",
      "Calendar booking and automated reminder digests.",
      "Role-specific queues for multi-branch teams.",
    ],
    technologies: ["Next.js App Router", "TypeScript", "Zod", "Supabase Postgres + RLS"],
    validationChecklist: [
      "Confirm which channels actually generate serious enquiries for your team.",
      "Agree who owns first response during business hours and after-hours.",
      "Define realistic response-time expectations before adding notifications.",
      "Verify data privacy, consent wording, and retention period for customer records.",
    ],
    imageSrc: "/images/solution-operations.jpg",
    imageAlt: "Executive operations desk with dual monitors at twilight",
  },
  {
    slug: "structured-quote-workflow",
    title: "Structured Quote & Order Builder",
    shortProblem:
      "Preparing itemized quotes takes too long and produces inconsistent pricing or missing terms across staff.",
    intendedContext:
      "Hardware suppliers, fabrication shops, B2B distributors, and service contractors issuing custom quotes weekly.",
    problemCategory: "Quoting & orders",
    problemAreaSlug: "quoting-orders-and-communication",
    solutionType: "Process & Workflow",
    status: "Concept",
    statusNote:
      "Exploratory concept documenting a practical workflow pattern. Not yet built as a standalone client application.",
    summary:
      "A guided quoting workflow separating approved pricing rules, stock verification, margin checks, and customer-ready PDF or link delivery.",
    sampleDataLabel: "Illustrative concept — no client deployment claimed.",
    whoExperiencesIt:
      "Sales reps, estimators, and directors who repeatedly stop work to double-check spreadsheets before a quote can leave the building.",
    existingSituation:
      "Staff duplicate old PDFs or Excel files, manually edit line items, and check supplier prices via phone calls. Discount approvals sit in chat threads, and accepted quotes are retyped into invoices.",
    proposedApproach: [
      "Standardize product/service descriptions, tax settings, and valid-until terms in one reference sheet.",
      "Require explicit stock and lead-time checks before issuing quotes above a defined value.",
      "Give directors a simple threshold rule so routine quotes ship without waiting for sign-off.",
    ],
    boundaries: [
      "Does not replace full accounting or ERP invoicing software.",
      "Assumes pricing rules and supplier updates are actively maintained by an owner.",
    ],
    notYetImplemented: [
      "Interactive web builder UI and PDF export engine.",
      "Accounting software sync (e.g., Xero, QuickBooks, or local ERP adapters).",
      "Customer quote-acceptance tracking link.",
    ],
    technologies: ["Workflow Design", "Structured Spreadsheets or Web Form", "Optional ERP Sync"],
    validationChecklist: [
      "Audit the last 20 quotes to find where errors or delays actually happened.",
      "Confirm which line items have fixed prices versus variable supplier quotes.",
      "Document current discount approval limits and payment terms.",
    ],
    imageSrc: "/images/hero-studio-desk.jpg",
    imageAlt: "Golden-hour Nairobi studio desk with laptop, branded coffee mug, and notebooks",
  },
  {
    slug: "stock-reconciliation-ledger",
    title: "Low-Friction Stock Reconciliation Routine",
    shortProblem:
      "Recorded stock disagrees with what is physically on shelves, forcing guesswork when selling or reordering.",
    intendedContext:
      "Multi-SKU retailers, parts counters, hardware outlets, and workshops with regular counter sales and deliveries.",
    problemCategory: "Inventory & stock",
    problemAreaSlug: "inventory-visibility-and-stock",
    solutionType: "Process & Workflow",
    status: "Concept",
    statusNote:
      "Exploratory concept outlining a discipline-first alternative before purchasing heavy inventory software.",
    summary:
      "A rolling cycle-count workflow paired with a clean discrepancy log so teams fix root causes of shrinkage and miscounts before automating.",
    sampleDataLabel: "Illustrative concept — no client deployment claimed.",
    whoExperiencesIt:
      "Storekeepers, counter staff, and owners tired of promising items that turn out to be missing or over-ordering slow stock.",
    existingSituation:
      "Annual stock-takes reveal large gaps months too late. Adjustments happen informally, returns sit unlogged, and staff stop trusting the system balance.",
    proposedApproach: [
      "Group high-value and fast-moving SKUs into small daily or weekly cycle counts.",
      "Record reason codes for every adjustment (damage, return, unit split, missed sale, count error).",
      "Review repeat variances weekly before deciding whether barcode scanning or new software is justified.",
    ],
    boundaries: [
      "Focuses on operational accuracy and visibility—not warehouse robotics or automated supplier purchasing.",
      "Requires short, consistent staff habits to deliver reliable numbers.",
    ],
    notYetImplemented: [
      "Mobile barcode count interface.",
      "Automated reorder-point alerts tied to POS sales feeds.",
    ],
    technologies: ["SOP & Cycle-Count Cadence", "Structured Ledger / CSV Import", "Optional Web UI"],
    validationChecklist: [
      "Identify which 50–100 SKUs account for the majority of stockouts or variances.",
      "Trace how supplier deliveries, internal use, and returns are currently logged.",
      "Verify whether existing POS software already supports adjustments and exports.",
    ],
    imageSrc: "/images/solution-retail-inventory.jpg",
    imageAlt: "Organized retail distribution warehouse shelving aisle",
  },
  {
    slug: "ops-handoff-checklist",
    title: "Cross-Team Handoff & Approval Board",
    shortProblem:
      "Work stalls between departments because requests arrive with missing details or sit waiting on one person's informal approval.",
    intendedContext:
      "Growing operations teams, property managers, service agencies, and workshops coordinating multiple roles per job.",
    problemCategory: "Staff workflows",
    problemAreaSlug: "staff-handoffs-and-approvals",
    solutionType: "Integration",
    status: "Concept",
    statusNote:
      "Exploratory concept comparing lightweight configuration of existing tools against custom workflow software.",
    summary:
      "A minimum-required-info handoff gate and simple approval queue so every job moves forward with clear context and timestamps.",
    sampleDataLabel: "Illustrative concept — no client deployment claimed.",
    whoExperiencesIt:
      "Operations leads, coordinators, and founders who act as the human router answering 'who has this now?' all day.",
    existingSituation:
      "Tasks pass between teams through verbal requests and long chat threads. Missing attachments cause rework, and approvals only move when someone sends a reminder.",
    proposedApproach: [
      "Define the exact checklist required before work enters the next stage.",
      "Separate routine pre-approved actions from exceptions needing manager review.",
      "Log ownership changes and blockers in one shared view accessible to every role.",
    ],
    boundaries: [
      "Start with existing team tools wherever possible before building custom software.",
      "Not an employee surveillance tool—tracks work readiness, not keystrokes.",
    ],
    notYetImplemented: [
      "Live status notifications across email or chat.",
      "Automated escalation alerts for overdue approvals.",
    ],
    technologies: ["Process Mapping", "Shared Kanban / Form Intake", "Optional Webhook Integrations"],
    validationChecklist: [
      "Map one recurring job from start to finish and count how many times it bounces back.",
      "List which decisions genuinely need owner sign-off versus clear written limits.",
      "Check what tools the team already uses and actually keeps updated.",
    ],
    imageSrc: "/images/solution-property.jpg",
    imageAlt: "Modern slate and steel commercial office exterior at twilight",
  },
  {
    slug: "weekly-operations-digest",
    title: "Weekly Operations Visibility Sheet",
    shortProblem:
      "Leadership spends hours pulling numbers from separate spreadsheets right before meetings, or flies blind until month-end.",
    intendedContext:
      "Business owners and general managers who need a concise weekly snapshot across enquiries, open jobs, cash indicators, and bottlenecks.",
    problemCategory: "Reporting",
    problemAreaSlug: "reporting-and-decision-visibility",
    solutionType: "Reporting",
    status: "Concept",
    statusNote:
      "Exploratory concept emphasizing metric definitions and clean inputs before building visual dashboards.",
    summary:
      "A disciplined one-page weekly scorecard tracking a handful of agreed operational numbers, their source, and exceptions needing attention.",
    sampleDataLabel: "Illustrative concept — no client metrics or charts fabricated.",
    whoExperiencesIt:
      "Owners, directors, and operations leads trying to run weekly check-ins from inconsistent verbal updates.",
    existingSituation:
      "Every department counts work differently. Figures arrive late, meetings turn into debates over whose spreadsheet is right, and real bottlenecks stay buried.",
    proposedApproach: [
      "Pick 5–8 decision-driving indicators and write down the exact formula and source for each.",
      "Automate collection only from sources that are consistently updated during the week.",
      "Pair numbers with a short list of exceptions and named next actions for the weekly review.",
    ],
    boundaries: [
      "Not a statutory accounting package or audited financial statement.",
      "Avoids decorative charts without clear operational actions attached.",
    ],
    notYetImplemented: [
      "Automated multi-source data connectors.",
      "Scheduled weekly summary email delivery.",
    ],
    technologies: ["Metric Dictionary", "Automated Spreadsheet or SQL View", "Optional Dashboard UI"],
    validationChecklist: [
      "Confirm which recurring decision each proposed metric is meant to inform.",
      "Verify whether source data is captured reliably or still relies on end-of-week memory.",
      "Agree on one person accountable for keeping source inputs clean.",
    ],
    imageSrc: "/images/studio-architecture.jpg",
    imageAlt: "Contemporary bronze glass and timber commercial office surrounded by pine trees",
  },
];

export function getSolutionBySlug(slug: string): SolutionEntry | undefined {
  return SOLUTIONS.find((item) => item.slug === slug);
}
