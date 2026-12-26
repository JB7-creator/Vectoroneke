-- ==============================================================================
-- Vector One — Idempotent Seed of Approved Existing Content & Pillars
-- ==============================================================================
-- Migrates ONLY the approved public Solutions Lab entries, Insights articles,
-- insight categories, and Content Studio pillars.
-- Intentionally seeds ZERO fake leads, companies, contacts, quotes, or metrics.
-- Safe to re-run (uses ON CONFLICT DO NOTHING).
-- ==============================================================================

-- 1. Insight categories
insert into public.insight_categories (slug, name, description, sort_order)
values
  ('operations', 'Operations', 'Workflow design, diagnosis, and operational clarity.', 1),
  ('sales-follow-up', 'Sales & Follow-Up', 'Enquiry capture, quoting, and customer follow-through.', 2),
  ('automation-ai', 'Automation & AI', 'Practical guidance on where rules and AI belong.', 3),
  ('systems-integration', 'Systems & Integration', 'Connecting tools and avoiding duplicated data.', 4)
on conflict (slug) do nothing;

-- 2. Approved Solutions Lab projects (exact migration from src/features/projects/data.ts)
insert into public.projects (
  slug, title, short_problem, intended_context, problem_category, problem_area_slug,
  solution_type, implementation_status, truthfulness_classification, status_note,
  summary, sample_data_label, who_experiences_it, existing_situation,
  proposed_approach, boundaries, not_yet_implemented, technologies, tags,
  validation_checklist, related_service_slugs, related_insight_slugs,
  cover_image_url, cover_image_alt, publish_status, published_at, sort_order
)
values
  (
    'unified-enquiry-intake',
    'Unified Enquiry Intake & Follow-Up Desk',
    'Incoming customer requests scattered across WhatsApp, email, and calls get answered late or forgotten during peak hours.',
    'Service firms, equipment suppliers, vehicle dealers, and retail teams handling daily inbound enquiries across more than one channel.',
    'Sales & follow-up',
    'lead-capture-and-follow-up',
    'Web Application',
    'Prototype',
    'internal_demonstration',
    'Studio prototype pattern demonstrated by this very platform''s Business Assessment and /admin lead inbox. No external client deployment is claimed.',
    'A single structured intake flow paired with an internal follow-up queue, clear status stages, internal notes, and next-action dates.',
    'Illustrative concept — no live client data shown.',
    'Business owners, sales desks, and branch managers who only notice missed enquiries when a prospect complains or buys elsewhere.',
    'Enquiries arrive on personal phones, shared email boxes, and walk-in desks. Ownership is informal, follow-up relies on memory, and leadership cannot see how many requests remain open.',
    '["Replace open-ended initial messages with a concise mobile-first intake capturing context and consent.","Store every request in one protected database with an explicit owner and status pipeline.","Track next follow-up dates and status transitions so nothing disappears between shifts."]'::jsonb,
    '["Designed for structured qualification and manual follow-up—not bulk cold outreach or spam automation.","Does not replace phone calls or in-person relationship building; it makes sure they happen on time.","Not a multi-tenant SaaS CRM or automated WhatsApp bot in this prototype."]'::jsonb,
    '["Automated two-way WhatsApp Business API message ingestion.","Calendar booking and automated reminder digests.","Role-specific queues for multi-branch teams."]'::jsonb,
    '["Next.js App Router","TypeScript","Zod","Supabase Postgres + RLS"]'::jsonb,
    '["CRM","Intake","Follow-up"]'::jsonb,
    '["Confirm which channels actually generate serious enquiries for your team.","Agree who owns first response during business hours and after-hours.","Define realistic response-time expectations before adding notifications.","Verify data privacy, consent wording, and retention period for customer records."]'::jsonb,
    '["lead-capture-and-follow-up"]'::jsonb,
    '["hidden-cost-of-scattered-enquiries"]'::jsonb,
    '/images/solution-operations.jpg',
    'Executive operations desk with dual monitors at twilight',
    'published',
    '2026-12-26T00:00:00Z',
    1
  ),
  (
    'structured-quote-workflow',
    'Structured Quote & Order Builder',
    'Preparing itemized quotes takes too long and produces inconsistent pricing or missing terms across staff.',
    'Hardware suppliers, fabrication shops, B2B distributors, and service contractors issuing custom quotes weekly.',
    'Quoting & orders',
    'quoting-orders-and-communication',
    'Process & Workflow',
    'Concept',
    'illustrative_concept',
    'Exploratory concept documenting a practical workflow pattern. Not yet built as a standalone client application.',
    'A guided quoting workflow separating approved pricing rules, stock verification, margin checks, and customer-ready PDF or link delivery.',
    'Illustrative concept — no client deployment claimed.',
    'Sales reps, estimators, and directors who repeatedly stop work to double-check spreadsheets before a quote can leave the building.',
    'Staff duplicate old PDFs or Excel files, manually edit line items, and check supplier prices via phone calls. Discount approvals sit in chat threads, and accepted quotes are retyped into invoices.',
    '["Standardize product/service descriptions, tax settings, and valid-until terms in one reference sheet.","Require explicit stock and lead-time checks before issuing quotes above a defined value.","Give directors a simple threshold rule so routine quotes ship without waiting for sign-off."]'::jsonb,
    '["Does not replace full accounting or ERP invoicing software.","Assumes pricing rules and supplier updates are actively maintained by an owner."]'::jsonb,
    '["Interactive web builder UI and PDF export engine.","Accounting software sync (e.g., Xero, QuickBooks, or local ERP adapters).","Customer quote-acceptance tracking link."]'::jsonb,
    '["Workflow Design","Structured Spreadsheets or Web Form","Optional ERP Sync"]'::jsonb,
    '["Quoting","Pricing","Operations"]'::jsonb,
    '["Audit the last 20 quotes to find where errors or delays actually happened.","Confirm which line items have fixed prices versus variable supplier quotes.","Document current discount approval limits and payment terms."]'::jsonb,
    '["quoting-orders-and-communication"]'::jsonb,
    '[]'::jsonb,
    '/images/hero-studio-desk.jpg',
    'Golden-hour Nairobi studio desk with laptop, branded coffee mug, and notebooks',
    'published',
    '2026-12-26T00:00:00Z',
    2
  ),
  (
    'stock-reconciliation-ledger',
    'Low-Friction Stock Reconciliation Routine',
    'Recorded stock disagrees with what is physically on shelves, forcing guesswork when selling or reordering.',
    'Multi-SKU retailers, parts counters, hardware outlets, and workshops with regular counter sales and deliveries.',
    'Inventory & stock',
    'inventory-visibility-and-stock',
    'Process & Workflow',
    'Concept',
    'illustrative_concept',
    'Exploratory concept outlining a discipline-first alternative before purchasing heavy inventory software.',
    'A rolling cycle-count workflow paired with a clean discrepancy log so teams fix root causes of shrinkage and miscounts before automating.',
    'Illustrative concept — no client deployment claimed.',
    'Storekeepers, counter staff, and owners tired of promising items that turn out to be missing or over-ordering slow stock.',
    'Annual stock-takes reveal large gaps months too late. Adjustments happen informally, returns sit unlogged, and staff stop trusting the system balance.',
    '["Group high-value and fast-moving SKUs into small daily or weekly cycle counts.","Record reason codes for every adjustment (damage, return, unit split, missed sale, count error).","Review repeat variances weekly before deciding whether barcode scanning or new software is justified."]'::jsonb,
    '["Focuses on operational accuracy and visibility—not warehouse robotics or automated supplier purchasing.","Requires short, consistent staff habits to deliver reliable numbers."]'::jsonb,
    '["Mobile barcode count interface.","Automated reorder-point alerts tied to POS sales feeds."]'::jsonb,
    '["SOP & Cycle-Count Cadence","Structured Ledger / CSV Import","Optional Web UI"]'::jsonb,
    '["Inventory","Retail","SOP"]'::jsonb,
    '["Identify which 50–100 SKUs account for the majority of stockouts or variances.","Trace how supplier deliveries, internal use, and returns are currently logged.","Verify whether existing POS software already supports adjustments and exports."]'::jsonb,
    '["inventory-visibility-and-stock"]'::jsonb,
    '[]'::jsonb,
    '/images/solution-retail-inventory.jpg',
    'Organized retail distribution warehouse shelving aisle',
    'published',
    '2026-12-26T00:00:00Z',
    3
  ),
  (
    'ops-handoff-checklist',
    'Cross-Team Handoff & Approval Board',
    'Work stalls between departments because requests arrive with missing details or sit waiting on one person''s informal approval.',
    'Growing operations teams, property managers, service agencies, and workshops coordinating multiple roles per job.',
    'Staff workflows',
    'staff-handoffs-and-approvals',
    'Integration',
    'Concept',
    'illustrative_concept',
    'Exploratory concept comparing lightweight configuration of existing tools against custom workflow software.',
    'A minimum-required-info handoff gate and simple approval queue so every job moves forward with clear context and timestamps.',
    'Illustrative concept — no client deployment claimed.',
    'Operations leads, coordinators, and founders who act as the human router answering ''who has this now?'' all day.',
    'Tasks pass between teams through verbal requests and long chat threads. Missing attachments cause rework, and approvals only move when someone sends a reminder.',
    '["Define the exact checklist required before work enters the next stage.","Separate routine pre-approved actions from exceptions needing manager review.","Log ownership changes and blockers in one shared view accessible to every role."]'::jsonb,
    '["Start with existing team tools wherever possible before building custom software.","Not an employee surveillance tool—tracks work readiness, not keystrokes."]'::jsonb,
    '["Live status notifications across email or chat.","Automated escalation alerts for overdue approvals."]'::jsonb,
    '["Process Mapping","Shared Kanban / Form Intake","Optional Webhook Integrations"]'::jsonb,
    '["Handoffs","Approvals","Workflow"]'::jsonb,
    '["Map one recurring job from start to finish and count how many times it bounces back.","List which decisions genuinely need owner sign-off versus clear written limits.","Check what tools the team already uses and actually keeps updated."]'::jsonb,
    '["staff-handoffs-and-approvals"]'::jsonb,
    '["diagnose-before-buying-software"]'::jsonb,
    '/images/solution-property.jpg',
    'Modern slate and steel commercial office exterior at twilight',
    'published',
    '2026-12-26T00:00:00Z',
    4
  ),
  (
    'weekly-operations-digest',
    'Weekly Operations Visibility Sheet',
    'Leadership spends hours pulling numbers from separate spreadsheets right before meetings, or flies blind until month-end.',
    'Business owners and general managers who need a concise weekly snapshot across enquiries, open jobs, cash indicators, and bottlenecks.',
    'Reporting',
    'reporting-and-decision-visibility',
    'Reporting',
    'Concept',
    'illustrative_concept',
    'Exploratory concept emphasizing metric definitions and clean inputs before building visual dashboards.',
    'A disciplined one-page weekly scorecard tracking a handful of agreed operational numbers, their source, and exceptions needing attention.',
    'Illustrative concept — no client metrics or charts fabricated.',
    'Owners, directors, and operations leads trying to run weekly check-ins from inconsistent verbal updates.',
    'Every department counts work differently. Figures arrive late, meetings turn into debates over whose spreadsheet is right, and real bottlenecks stay buried.',
    '["Pick 5–8 decision-driving indicators and write down the exact formula and source for each.","Automate collection only from sources that are consistently updated during the week.","Pair numbers with a short list of exceptions and named next actions for the weekly review."]'::jsonb,
    '["Not a statutory accounting package or audited financial statement.","Avoids decorative charts without clear operational actions attached."]'::jsonb,
    '["Automated multi-source data connectors.","Scheduled weekly summary email delivery."]'::jsonb,
    '["Metric Dictionary","Automated Spreadsheet or SQL View","Optional Dashboard UI"]'::jsonb,
    '["Reporting","Visibility","KPI"]'::jsonb,
    '["Confirm which recurring decision each proposed metric is meant to inform.","Verify whether source data is captured reliably or still relies on end-of-week memory.","Agree on one person accountable for keeping source inputs clean."]'::jsonb,
    '["reporting-and-decision-visibility"]'::jsonb,
    '["where-ai-does-and-does-not-fit"]'::jsonb,
    '/images/studio-architecture.jpg',
    'Contemporary bronze glass and timber commercial office surrounded by pine trees',
    'published',
    '2026-12-26T00:00:00Z',
    5
  )
on conflict (slug) do nothing;

-- 3. Approved Insights articles (exact migration from src/features/insights/data.ts)
insert into public.insights (
  slug, title, summary, category_id, category_name, tags, content_blocks,
  cover_image_url, cover_image_alt, author_name, author_role, editorial_note,
  seo_title, seo_description, related_solution_slugs, related_service_slugs,
  reading_time_minutes, publish_status, published_at
)
values
  (
    'diagnose-before-buying-software',
    'Why diagnosing the workflow matters more than buying new software',
    'When operations feel chaotic, software vendors promise a clean fix. In practice, digitizing an unclear workflow usually moves the confusion onto a screen.',
    (select id from public.insight_categories where slug = 'operations'),
    'Operations',
    '["Process design","Diagnosis","Software selection"]'::jsonb,
    '[
      {"heading":"The familiar trap","paragraphs":["When enquiries get missed, quotes lag, or stock counts disagree, the most common instinct is to buy a tool—a new CRM, an ERP subscription, or an AI add-on. Sometimes new software is genuinely the right move. Often, it simply adds another monthly bill on top of an unresolved ownership problem.","If two people record orders differently in a notebook, giving them a cloud app does not automatically align their habits. Without agreed definitions and clear handoffs, teams end up keeping the old spreadsheet alongside the new system."],"bullets":[]},
      {"heading":"What a practical diagnosis checks first","paragraphs":["Before recommending custom code, integrations, or AI, we try to answer four plain questions with the people actually doing the work:"],"bullets":["Where does this work enter the business, and who owns the first step?","Which information is repeatedly missing, retyped, or double-checked?","What happens during peak hours or when the key person is away?","Can the business fix this with a clearer rule or existing tool before adding new software?"]},
      {"heading":"Building the smallest useful test","paragraphs":["Once the root friction is clear, the safest next step is rarely a six-month overhaul. A bounded pilot—often a cleaner intake form, a standardized checklist, or a focused single-workflow tool—tests whether the fix genuinely saves time and gets adopted by staff.","Technology works best when it reinforces a clear operating habit rather than trying to hide the absence of one."],"bullets":[]}
    ]'::jsonb,
    '/images/operations-whiteboard.jpg',
    'Quiet timber studio strategy room with notebooks, closed laptop, and process notes softly out of focus',
    'Vector One Studio',
    'Operating note',
    'This note reflects Vector One''s working method and observations, not a statistical study or guaranteed financial outcome.',
    'Why diagnosing the workflow matters more than buying new software',
    'When operations feel chaotic, digitizing an unclear workflow usually moves the confusion onto a screen.',
    '["ops-handoff-checklist"]'::jsonb,
    '["staff-handoffs-and-approvals"]'::jsonb,
    4,
    'published',
    '2026-12-26T00:00:00Z'
  ),
  (
    'hidden-cost-of-scattered-enquiries',
    'The hidden friction inside scattered WhatsApp, call, and email enquiries',
    'Most growing businesses do not suffer from a total lack of enquiries. They suffer from losing track of which ones need a quote, a callback, or a clear next step.',
    (select id from public.insight_categories where slug = 'sales-follow-up'),
    'Sales & Follow-Up',
    '["Lead capture","Follow-up","Customer experience"]'::jsonb,
    '[
      {"heading":"Why informal tracking breaks quietly","paragraphs":["For businesses serving customers in Nairobi and across the region, enquiries rarely arrive through one tidy web form. They come through WhatsApp messages, phone calls, social comments, referrals, and walk-ins. Early on, one attentive owner can hold all of that context in their head.","As volume grows or more staff answer messages, informal tracking fails silently. Nobody sets out to ignore a buyer; a message simply gets read while helping someone at the counter and disappears below twenty newer chats."],"bullets":[]},
      {"heading":"Symptoms worth auditing","paragraphs":["You can usually spot enquiry friction in a single afternoon by checking a few straightforward behaviors:"],"bullets":["Open quotes have no recorded next follow-up date or named owner.","Customers repeat their requirements when handed from one staff member to another.","Leadership cannot answer how many enquiries arrived last week without scrolling through personal phones.","Staff hesitate to answer pricing questions because rules differ depending on who is asked."]},
      {"heading":"A realistic starting point","paragraphs":["You do not need an automated chatbot to stop losing track of serious buyers. Start with one shared log containing the customer''s contact route, what they asked for, who owns the reply, current status, and the next action date. Once that habit sticks, automation and integrations have a clean foundation to support."],"bullets":[]}
    ]'::jsonb,
    '/images/workflow-review.jpg',
    'Overhead view of a sunlit walnut desk with laptop, open burgundy notebook sketches, coffee mug, and pen',
    'Vector One Studio',
    'Operational breakdown',
    'No client conversion figures are cited here; every business should measure its own baseline before projecting improvements.',
    'The hidden friction inside scattered WhatsApp, call, and email enquiries',
    'Most growing businesses lose track of which enquiries need a quote, callback, or clear next step.',
    '["unified-enquiry-intake"]'::jsonb,
    '["lead-capture-and-follow-up"]'::jsonb,
    4,
    'published',
    '2026-12-26T00:00:00Z'
  ),
  (
    'where-ai-does-and-does-not-fit',
    'Where AI actually fits in everyday operations—and where simpler tools win',
    'AI is useful for messy, unstructured information. For exact calculations, stock balances, approvals, and repeatable rules, plain software is usually safer and easier to trust.',
    (select id from public.insight_categories where slug = 'automation-ai'),
    'Automation & AI',
    '["AI","Automation","Reliability"]'::jsonb,
    '[
      {"heading":"Separate judgment from rules","paragraphs":["A common mistake in modern software pitches is treating AI as the default upgrade for every problem. In real business operations, reliability matters more than novelty. Customers and accountants expect exact answers when numbers, stock levels, or commitments are involved.","If a rule can be written down clearly—for example, requiring a phone number or email on an enquiry form, assigning a status, or flagging stock below a reorder level—deterministic code handles it faster, cheaper, and predictably every single time."],"bullets":[]},
      {"heading":"When AI can genuinely help","paragraphs":["AI becomes worth considering when inputs are messy or high-volume and a human still reviews the output:"],"bullets":["Summarizing long customer threads or meeting notes into structured follow-up points.","Drafting internal responses or categorizing unstructured feedback for review.","Helping extract candidate fields from varied documents before a staff member verifies them."]},
      {"heading":"The safety rule we follow","paragraphs":["Any workflow we build should remain usable even if an external AI provider is offline or not configured. Core business data belongs in transparent, access-controlled systems—never buried inside a prompt."],"bullets":[]}
    ]'::jsonb,
    '/images/studio-collaboration.jpg',
    'Two East African colleagues reviewing operational notes together with coffee and a laptop in a bright studio',
    'Vector One Studio',
    'Technology perspective',
    'Opinion and engineering judgment from Vector One. Any AI integration requires reviewing vendor data-retention and privacy policies first.',
    'Where AI actually fits in everyday operations—and where simpler tools win',
    'AI is useful for unstructured information; deterministic software wins for calculations, approvals, and rules.',
    '["weekly-operations-digest"]'::jsonb,
    '["suitable-automation-and-ai"]'::jsonb,
    3,
    'published',
    '2026-12-26T00:00:00Z'
  )
on conflict (slug) do nothing;

-- 4. Content Studio pillars (strictly separated brand identities)
insert into public.content_pillars (brand_identity, slug, name, description, sort_order)
values
  -- Vector One pillars
  ('vector_one', 'hidden-business-costs', 'Hidden Business Costs', 'Quiet friction where time, leads, or stock leak out unnoticed.', 1),
  ('vector_one', 'business-process-breakdowns', 'Business Process Breakdowns', 'Step-by-step teardowns of everyday operational workflows.', 2),
  ('vector_one', 'better-way-demonstrations', 'Better-Way Demonstrations', 'Side-by-side prototypes showing simpler, clearer alternatives.', 3),
  ('vector_one', 'business-education', 'Business Education', 'Plain-language guides on tools, automation, and decision clarity.', 4),
  ('vector_one', 'inside-vector-one', 'Inside Vector One', 'Honest notes on how the studio diagnoses and builds.', 5),
  -- Personal Creator Brand pillars (never published on Vector One public site)
  ('personal_creator', 'ai-and-technology', 'AI and Technology', 'Practical analysis and experiments with modern software and AI.', 1),
  ('personal_creator', 'computer-science-journey', 'Computer Science Journey', 'Learning notes, systems thinking, and engineering fundamentals.', 2),
  ('personal_creator', 'building-projects-and-experiments', 'Building Projects and Experiments', 'Behind-the-scenes logs of personal tools and builds.', 3)
on conflict (brand_identity, slug) do nothing;
