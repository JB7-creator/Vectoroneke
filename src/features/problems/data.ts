export interface ProblemArea {
  id: string;
  slug: string;
  title: string;
  shortLabel: string;
  summary: string;
  symptom: string;
  whyItMatters: string;
  whatToInvestigate: string[];
  potentialSolutions: string[];
  relatedSolutionSlug?: string;
}

export const PROBLEM_AREAS: ProblemArea[] = [
  {
    id: "lead-capture",
    slug: "lead-capture-and-follow-up",
    title: "Lead capture and slow follow-up",
    shortLabel: "Sales & follow-up",
    summary:
      "Enquiries arrive across WhatsApp, phone calls, social messages, and email, then slip through the cracks during busy hours.",
    symptom:
      "Prospective customers ask about pricing or availability and wait hours—or days—for a clear reply. Staff rely on memory or scattered chat threads to follow up.",
    whyItMatters:
      "Slow or inconsistent replies push buyers toward faster competitors and make it impossible to see how many enquiries actually convert into quotes or sales.",
    whatToInvestigate: [
      "Where enquiries enter the business and who owns the first response.",
      "How long it typically takes to acknowledge and qualify a request.",
      "Whether follow-ups are logged anywhere beyond a single staff member's phone.",
    ],
    potentialSolutions: [
      "A single structured enquiry intake and response checklist.",
      "Shared lead log with clear ownership and next-action dates.",
      "Lightweight CRM or messaging integration with reminder workflows.",
    ],
    relatedSolutionSlug: "unified-enquiry-intake",
  },
  {
    id: "quoting-orders",
    slug: "quoting-orders-and-communication",
    title: "Quoting, orders, and customer communication",
    shortLabel: "Quoting & orders",
    summary:
      "Quotes take too long to assemble, prices differ between staff, or order updates require constant back-and-forth calls.",
    symptom:
      "Preparing a quote involves checking separate price lists, confirming stock manually, and formatting PDFs from scratch. Customers repeatedly call to check order status.",
    whyItMatters:
      "Delays stall buying decisions, pricing inconsistencies erode margin or trust, and staff spend hours answering avoidable status checks.",
    whatToInvestigate: [
      "What information must be verified before a quote can be sent.",
      "Where pricing discrepancies or revision mistakes happen most often.",
      "Which status questions customers ask repeatedly after ordering.",
    ],
    potentialSolutions: [
      "Standardized quote templates with clear pricing rules and approval thresholds.",
      "Structured order tracker connecting sales, fulfillment, and dispatch.",
      "Automated confirmation and milestone messages once the underlying status is reliable.",
    ],
    relatedSolutionSlug: "structured-quote-workflow",
  },
  {
    id: "inventory-visibility",
    slug: "inventory-visibility-and-stock",
    title: "Inventory visibility and stock workflows",
    shortLabel: "Inventory & stock",
    summary:
      "Stock counts live across notebooks, spreadsheets, and separate branches, causing surprises at the counter or delayed restocking.",
    symptom:
      "Items appear available when sold out, slow-moving stock ties up cash quietly, and reordering depends on someone noticing an empty shelf.",
    whyItMatters:
      "Inaccurate counts force emergency purchases, lose ready buyers, and obscure which products actually drive healthy turnover.",
    whatToInvestigate: [
      "How goods received, sales, returns, transfers, and adjustments are recorded.",
      "Where physical counts diverge from recorded balances.",
      "How reorder decisions and supplier lead times are currently tracked.",
    ],
    potentialSolutions: [
      "Simpler daily stock-movement rules and count reconciliation routines.",
      "Lightweight stock ledger with reorder triggers tailored to supplier lead times.",
      "POS or accounting integration where existing software already holds part of the truth.",
    ],
    relatedSolutionSlug: "stock-reconciliation-ledger",
  },
  {
    id: "manual-admin",
    slug: "repetitive-administration",
    title: "Repetitive administration and manual data entry",
    shortLabel: "Administration",
    summary:
      "Teams copy the same figures between messages, invoices, spreadsheets, and daily summaries every week.",
    symptom:
      "Skilled staff spend hours retyping details, renaming files, chasing receipts, or assembling routine weekly documents that follow the same rules.",
    whyItMatters:
      "Manual re-entry invites transcription mistakes, delays operational work, and pulls owners and managers away from customers and planning.",
    whatToInvestigate: [
      "Which tasks repeat on a daily or weekly schedule with predictable steps.",
      "How many times the same piece of information is typed into different places.",
      "Whether an exception or judgment call actually happens in each step.",
    ],
    potentialSolutions: [
      "Cleaner input forms and standardized templates that eliminate rework.",
      "Spreadsheet automation or direct system-to-system syncs.",
      "Targeted document extraction or AI assistance only where unstructured inputs genuinely require it.",
    ],
  },
  {
    id: "disconnected-tools",
    slug: "disconnected-tools-and-data",
    title: "Disconnected tools and duplicated records",
    shortLabel: "Integrations & data",
    summary:
      "Sales, billing, inventory, and communication tools each keep their own version of the customer and transaction history.",
    symptom:
      "Teams maintain parallel spreadsheets to bridge gaps between apps. Updating a customer detail or price in one place leaves other records out of date.",
    whyItMatters:
      "Duplicated records force staff to guess which version is accurate and create fragile dependencies on whoever built the spreadsheet.",
    whatToInvestigate: [
      "Which system should be the single source of truth for customers, stock, and invoices.",
      "Which manual exports and imports happen between tools each week.",
      "Whether existing software APIs or built-in settings can close the gap directly.",
    ],
    potentialSolutions: [
      "Retiring redundant spreadsheets and tightening how existing tools are used.",
      "Scheduled data syncs or webhook integrations between core systems.",
      "Small internal bridge apps where off-the-shelf connectors fall short.",
    ],
    relatedSolutionSlug: "ops-handoff-checklist",
  },
  {
    id: "reporting-visibility",
    slug: "reporting-and-decision-visibility",
    title: "Reporting and decision visibility",
    shortLabel: "Reporting",
    summary:
      "Owners wait until month-end—or chase multiple people—to answer basic questions about cash flow, sales, backlog, or bottlenecks.",
    symptom:
      "Numbers arrive late, definitions change between people, and spreadsheets are compiled by hand right before important meetings.",
    whyItMatters:
      "Delayed visibility turns small operational issues into expensive month-end surprises and forces decisions based on gut feel alone.",
    whatToInvestigate: [
      "The five decisions leadership actually needs timely numbers to support.",
      "Where reliable source data already exists versus what is still unrecorded.",
      "How definitions like active lead, fulfilled order, or gross margin are agreed.",
    ],
    potentialSolutions: [
      "Agreed metric definitions and a simple weekly review cadence.",
      "Automated reporting views fed directly from clean operational records.",
      "Custom management dashboards only once the underlying records are trustworthy.",
    ],
    relatedSolutionSlug: "weekly-operations-digest",
  },
  {
    id: "customer-experience",
    slug: "customer-experience-and-delays",
    title: "Customer experience and service delays",
    shortLabel: "Customer service",
    summary:
      "Service feels inconsistent across branches or shifts, leaving customers repeating themselves or waiting without clear expectations.",
    symptom:
      "Handovers between reception, service desks, and technical teams drop context. Escalations happen late because nobody tracks open commitments.",
    whyItMatters:
      "Friction during service hurts repeat business and referrals—often more than price—and increases staff stress when handling frustrated customers.",
    whatToInvestigate: [
      "Each step a customer moves through from first contact to completion.",
      "Where waiting time happens without a clear owner or customer update.",
      "How complaints, warranties, or repeat issues are currently logged.",
    ],
    potentialSolutions: [
      "Clear service standards, intake checklists, and ownership rules.",
      "Shared ticket or job-tracking board with realistic response windows.",
      "Self-service status updates or structured booking pages.",
    ],
  },
  {
    id: "staff-handoffs",
    slug: "staff-handoffs-and-approvals",
    title: "Staff handoffs and approval bottlenecks",
    shortLabel: "Staff workflows",
    summary:
      "Work stalls waiting for a manager's sign-off or breaks down when tasks pass between departments without complete information.",
    symptom:
      "Requests bounce back and forth because key details were missing, or routine discounts, purchases, and releases pile up in one person's inbox.",
    whyItMatters:
      "Bottlenecks slow throughput across the entire team and make day-to-day execution heavily dependent on the founder's constant availability.",
    whatToInvestigate: [
      "Which approvals truly require senior judgment versus clear written thresholds.",
      "What information is routinely missing when a task changes hands.",
      "How work is prioritized when several requests arrive simultaneously.",
    ],
    potentialSolutions: [
      "Clear delegation rules and minimum-required handoff checklists.",
      "Lightweight approval workflows with timestamps and visibility.",
      "Role-specific standard operating guides built alongside the team.",
    ],
    relatedSolutionSlug: "ops-handoff-checklist",
  },
  {
    id: "digital-presence",
    slug: "digital-presence-and-conversion",
    title: "Digital presence and conversion",
    shortLabel: "Digital presence",
    summary:
      "Prospects find the business online but struggle to understand the offer, trust the credibility, or take a clear next step.",
    symptom:
      "Outdated websites, confusing navigation, broken mobile forms, or unmonitored enquiry channels quietly turn away interested buyers.",
    whyItMatters:
      "A confusing public experience wastes marketing effort and forces sales staff to explain basics before a real conversation can start.",
    whatToInvestigate: [
      "What questions prospects still ask immediately after visiting the website.",
      "How smoothly the primary enquiry or booking flow works on a phone.",
      "Whether submissions actually reach the right person and get tracked.",
    ],
    potentialSolutions: [
      "Focused website architecture with plain-language positioning and mobile-first forms.",
      "Structured assessment, quote, or booking journeys tied to real follow-up.",
      "Basic privacy-respecting conversion tracking to see what works.",
    ],
  },
  {
    id: "automation-and-ai",
    slug: "suitable-automation-and-ai",
    title: "Suitable automation and AI opportunities",
    shortLabel: "Automation & AI",
    summary:
      "Teams want to adopt automation or AI thoughtfully—without buying flashy tools that add complexity to an unclear process.",
    symptom:
      "Leaders hear promises about AI chatbots or agents everywhere but need an honest assessment of what actually fits their workflows, data, and risk tolerance.",
    whyItMatters:
      "Automating a messy workflow simply makes mistakes happen faster. Choosing the simplest reliable tool protects budget and staff trust.",
    whatToInvestigate: [
      "Whether the underlying process is already stable and documented.",
      "Data privacy, accuracy requirements, and who reviews automated outputs.",
      "Whether a standard rule, form, or integration solves the need more reliably than AI.",
    ],
    potentialSolutions: [
      "Process simplification first, deferring software until workflows stabilize.",
      "Deterministic workflow automation for repeatable, rule-based tasks.",
      "Bounded, human-reviewed AI tools for summarizing, classifying, or drafting where justified.",
    ],
  },
];
