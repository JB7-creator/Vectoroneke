# VECTOR ONE — MASTER IMPLEMENTATION SPECIFICATION
This file consolidates the repository instructions for agents. The split documents remain the source of truth when this file is extracted into the repo.


---

<!-- SOURCE: AGENTS.md -->

# Agent Instructions

These instructions are mandatory for every coding, design, research, and QA agent working in this repository.

## 1. Source of truth

Before taking a task, read:

- `docs/PROJECT_REQUIREMENTS.md`
- `docs/TECHNICAL_ARCHITECTURE.md`
- `docs/IMPLEMENTATION_STAGES.md`

This file governs how work is performed. The other documents govern what is being built and how it should be structured. Do not replace the approved product direction with a personal interpretation.

## 2. Product direction

Vector One is a business growth and technology studio serving businesses across different sectors. It identifies expensive operational friction, explains the underlying problem, and implements practical improvements through process design, software, integrations, automation, and AI where appropriate.

Do not position the company as a single-industry agency. Hardware, vehicle sales, property, retail, services, and other sectors can be examples, not permanent limits.

Do not sell AI as the answer to every problem. The right solution may be a clearer process, staff workflow, spreadsheet, integration, custom software, or AI-enabled automation. Diagnose first.

## 3. Execution behavior

At the start of a task:

1. Inspect the current branch, repository structure, existing implementation, and relevant tests.
2. Read the relevant requirements and implementation-stage acceptance criteria.
3. State the task, files likely to change, dependencies, and any genuine blockers.
4. Implement the smallest complete vertical slice that satisfies the task.
5. Run the relevant checks and inspect the finished UI at desktop and mobile sizes.
6. Report changed files, behavior delivered, commands/tests run, results, known limitations, and screenshots or preview links when available.

Do not stop after writing a plan when the task asks for implementation. Make reasonable, reversible assumptions and record them. Ask for clarification only when a missing decision would cause meaningful rework, legal/security risk, or an irreversible product decision.

Do not silently skip requirements. If a requirement cannot be completed, explain why and provide the safest working fallback.

## 4. Scope control

- Follow the stage order in `docs/IMPLEMENTATION_STAGES.md`.
- Do not begin future-stage features merely because they seem interesting.
- Do not build a client portal, complex CRM, subscription system, generic chatbot, or multi-tenant product in the first release.
- Do not add a paid API or subscription as a hidden requirement.
- Do not invent testimonials, client names, performance figures, integrations, or business facts.
- Use clearly labelled sample/demo data where real data is unavailable.
- Do not publish unapproved brand colors, logo concepts, or claims as final decisions.
- Keep the site broad enough to serve different business types.

## 5. Approved starting stack

Use the greenfield stack in `docs/TECHNICAL_ARCHITECTURE.md`:

- Next.js App Router, React, TypeScript with strict checks.
- Tailwind CSS 4 and shadcn/ui components.
- Lucide icons.
- Motion for React only for purposeful interaction.
- Supabase Postgres, Auth, and optional Storage.
- Zod and React Hook Form for validated forms.
- Vitest and React Testing Library for unit/component tests.
- Playwright for important end-to-end journeys.

Use stable, compatible releases available at implementation time. Do not install experimental or canary packages for production features. Use pnpm by default; respect an existing lockfile if one has already been established.

A material stack change requires an Architecture Decision Record in `docs/decisions/` explaining the problem, options, trade-offs, cost, migration implications, and reason for the decision. Do not switch frameworks or databases casually.

## 6. UI and brand quality

The expected experience is premium, credible, distinctive, and business-facing, not a generic AI landing-page template.

- Design the complete page hierarchy before coding isolated sections.
- Define spacing, typography, color, radius, elevation, container, and motion tokens.
- Keep colors tokenized. The final brand palette has not yet been approved.
- Use real, relevant, licensed imagery or original product screenshots. Do not reuse random Pinterest images without permission.
- Avoid excessive gradients, glowing blobs, giant rounded cards, decorative dashboards, meaningless charts, and repetitive feature-card grids.
- Use purposeful typography, composition, whitespace, strong hierarchy, precise copy, and restrained motion.
- Design mobile-first. Test narrow phones, larger phones, tablets, and desktop.
- All controls need visible focus, hover, pressed, disabled, loading, success, and error states as applicable.
- Respect reduced-motion preferences.
- No text baked into images for essential interface content.
- No horizontal overflow, broken image placeholders, or layout shifts caused by missing dimensions.

## 7. Engineering quality

- TypeScript strict mode; avoid `any` unless justified and isolated.
- Validate all untrusted input on the server, even when client validation exists.
- Keep server-only secrets out of client bundles.
- Never expose the Supabase service-role key.
- Apply Row Level Security to every table containing private or business data.
- Keep public, authenticated, and admin permissions separate.
- Use semantic HTML, accessible labels, keyboard support, and sensible contrast.
- Provide loading, empty, success, not-found, and error states.
- Do not use fake buttons, dead links, placeholder forms, or interactions that only work visually.
- Avoid unnecessary dependencies and duplicate UI libraries.
- Keep components focused and reusable without creating abstractions for one-off elements.
- Do not log passwords, access tokens, personal contact details, or confidential business content.

## 8. Git and review rules

- Never push directly to `main` for normal feature work.
- Create branches named `feat/<short-scope>`, `fix/<short-scope>`, or `docs/<short-scope>`.
- Keep commits small and descriptive.
- Do not force-push shared branches or rewrite history unless explicitly authorized.
- Open a pull request with purpose, implementation notes, screenshots for UI changes, tests performed, migration notes, and known limitations.
- Review the diff for unrelated changes, secrets, generated files, and accidental data deletion.
- Do not merge your own work unless explicitly authorized and all required checks pass.

## 9. Definition of done

A task is complete only when:

- Its acceptance criteria are met.
- The primary user journey works end to end.
- Mobile and desktop layouts have been checked.
- Loading, empty, validation, success, and failure states are handled where relevant.
- Accessibility and security basics have been reviewed.
- Type checking, linting, tests, and production build pass, or any pre-existing failure is clearly identified.
- Documentation and environment examples are updated where required.
- The final report is honest about what was and was not verified.

When in doubt, preserve user trust, data integrity, maintainability, and the approved product direction over speed or visual spectacle.


---

<!-- SOURCE: docs/PROJECT_REQUIREMENTS.md -->

# Vector One — Project Requirements

**Product descriptor:** Business Growth & Technology Studio  
**Working positioning:** Vector One finds expensive, overlooked workflow and operational problems in real businesses, then designs and implements practical improvements.  
**Operating principle:** Diagnose before prescribing. Demonstrate before selling. Measure after implementing.

---

## 1. Product vision

Vector One is being built as a real business operating platform, not simply a portfolio website.

The public platform must explain what the company does, demonstrate the quality of its thinking and implementation, help business owners recognize problems they may have normalized, and make it easy to begin a commercial conversation.

The brand must be able to serve different business sectors. It should not be permanently tied to hardware shops, vehicle dealerships, property, retail, or any one vertical. These can be useful early research and demonstration contexts because they are accessible, but the underlying method is transferable.

Vector One studies how businesses work, finds friction across sales, customer relationships, operations, inventory, quoting, reporting, staff workflows, and digital processes, researches credible alternatives, prototypes improvements, and implements the right solution.

The solution may be operational advice, a redesigned workflow, software, an integration, automation, or AI. Technology is a means to a business outcome, not the product promise by itself.

## 2. Business outcomes

The platform should help Vector One:

1. Establish a credible, memorable professional brand.
2. Explain its problem-led approach in plain business language.
3. Show selected projects, prototypes, experiments, and solutions with honest status labels.
4. Publish useful business research and practical operational breakdowns.
5. Capture qualified enquiries and structured business assessments.
6. Give the internal team a secure way to review, qualify, and follow up with leads.
7. Turn validated needs into discovery calls, scoped proposals, paid pilots, and implementation work.
8. Learn from delivery outcomes and convert verified learnings into better content and reusable solutions.

The platform is not successful merely because it has many pages, animations, repository stars, or video views. It succeeds when the right business owner understands the offer, finds the material relevant, completes an assessment or contacts the team, and can progress toward a real engagement.

## 3. Audiences and roles

### Business owner or decision-maker
Needs to understand the business impact of a problem, see credible evidence and examples, and know what happens after contacting Vector One.

### Business manager or operations lead
May know the day-to-day friction better than the owner. Needs a way to describe the workflow, current tools, recurring delays, and desired outcome.

### Research and content audience
May arrive through an educational video, article, business breakdown, or shared demo. Needs context and a clear next step.

### Vector One internal team
Needs to review enquiries, understand assessment answers, record follow-up status, and maintain accurate public project and insight content.

### Future client
A client workspace may eventually provide project updates, deliverables, approvals, and support. It is explicitly outside the first-release scope.

## 4. Product scope

### Release 1: Public platform and working discovery

Must include:

- Responsive public website and navigation.
- Clear brand story, positioning, services, and process.
- What We Solve / problem areas.
- Solutions Lab with searchable or filterable project and demo entries.
- Individual project/solution detail pages.
- How We Work page.
- Insights / research and article pages.
- Structured Business Assessment.
- Contact and discovery-request flow.
- Protected internal admin area for leads and assessments.
- Basic operational analytics or event tracking that respects privacy.
- SEO metadata, accessibility basics, performance checks, and deployment documentation.

### Explicit Release 1 exclusions

Do not build these unless a later approved stage requires them:

- Full client portal.
- Multi-tenant SaaS architecture.
- Billing, subscriptions, or payment processing.
- Complex CRM automation.
- Generic always-open AI chatbot.
- Custom AI model training.
- Unnecessary mobile application.
- Large CMS platform when simple content files are sufficient.
- Automatic business valuation or guaranteed ROI calculator.
- Complex team permissions before there are multiple real internal roles to support.

### Release 2 candidates

Only after the first release is used and real demand is understood:

- Optional AI-assisted diagnostic summaries.
- Content management interface if content volume justifies it.
- Booking/calendar integration.
- More advanced lead pipeline and reminders.
- Case-study outcome tracking.
- Reusable industry-specific diagnostic templates.
- Client workspace and project delivery visibility.
- CRM, email, analytics, and business-tool integrations.

## 5. Brand and messaging requirements

### Core message

The site must communicate that Vector One:

- Observes how businesses actually operate.
- Finds friction that wastes time, loses opportunities, creates avoidable errors, or slows service.
- Explains the problem and its likely consequences using evidence and clearly marked assumptions.
- Researches and designs practical alternatives.
- Demonstrates a proposed improvement before asking a business to commit to a larger implementation.
- Measures results after delivery where measurable data is available.

### Copy principles

- Speak to business outcomes rather than technical buzzwords.
- Explain technical terms in ordinary business language.
- Use specific examples without pretending one example applies to every business.
- Do not shame business owners or imply they are incompetent.
- Do not promise guaranteed revenue, growth, savings, or a particular percentage improvement.
- Distinguish observed facts, client-provided estimates, assumptions, hypotheses, and measured outcomes.
- Never invent testimonials, client logos, client counts, awards, case studies, or statistics.
- Do not claim that a prototype has been deployed or proven in a real business if it has not.

### Brand identity

The final logo and brand color palette are not yet approved. Build with design tokens so the identity can change without rewriting component styles.

Before final approval:

- Use a restrained temporary neutral palette.
- Keep primary, secondary, accent, surface, text, border, and status colors as CSS variables.
- Do not hardcode color values throughout components.
- Do not imitate another agency, creator, or technology brand.
- Present any logo or palette as a proposal until approved.
- Choose font pairings for readability and character, not novelty.

## 6. Site map and page requirements

### Home — `/`

Purpose: communicate the offer quickly and guide visitors to relevant evidence or the assessment.

Required sections:

1. Strong hero statement explaining the business problem Vector One solves.
2. Supporting explanation in plain English.
3. Primary action to start a Business Assessment.
4. Secondary action to explore the Solutions Lab or work.
5. A concise explanation of the method: Discover, Diagnose, Design, Pilot, Implement, Improve.
6. Selected problem areas across several business functions.
7. Selected work and demonstrations with accurate status labels.
8. A practical explanation of how engagements begin.
9. Selected insights or research.
10. Final contact/assessment call to action.
11. Complete footer with contact and legal links.

The home page must not be a long wall of generic cards. Vary composition and hierarchy while keeping the next action obvious.

### About — `/about`

Explain the purpose, operating philosophy, and how Vector One approaches business improvement. Do not invent a large team, company history, client roster, awards, or credentials.

### What We Solve — `/what-we-solve`

Present problem areas in business language. Initial areas may include:

- Lead capture and slow follow-up.
- Quoting, orders, and customer communication.
- Inventory visibility and stock workflows.
- Repetitive administration and manual data entry.
- Disconnected tools and duplicated records.
- Reporting and decision visibility.
- Customer experience and service delays.
- Staff handoffs and approval bottlenecks.
- Digital presence and conversion.
- Suitable automation and AI opportunities.

These are problem categories, not claims that every business needs every service. Each section should describe the symptom, why it matters, what needs investigating, and potential solution types.

### Solutions Lab — `/solutions`

A curated library of selected projects, prototypes, experiments, and reusable demonstrations.

Each listing must support:

- Title.
- Short business problem.
- Intended audience or relevant business context.
- Problem category.
- Solution summary.
- Status: Concept, Prototype, Internal Tool, Pilot, or Live Deployment.
- Technologies where useful, without making the page a developer résumé.
- Clear action to open the detail page.

Filters may include problem area, solution type, and status. Search is optional for the first release if the catalogue is small.

### Solution detail — `/solutions/[slug]`

Required content:

- Problem being explored.
- Who experiences it.
- Existing workflow or situation.
- Proposed approach.
- Demo or screenshots/video when available.
- Features and boundaries.
- Current status and what is not yet implemented.
- Technology details in a secondary section.
- What a real business would need to validate before deployment.
- Related problem areas and a contact/assessment action.

Never use fictional business data in a way that implies a real client engagement. Label sample data visibly.

### How We Work — `/how-we-work`

Explain the engagement method:

1. Discover — understand the business, users, tools, and constraints.
2. Diagnose — identify the real cause and prioritize the problem.
3. Design — compare solution options and define a measurable target.
4. Pilot — demonstrate the approach with a bounded scope.
5. Implement — deliver the agreed process or technology.
6. Improve — review adoption, evidence, and opportunities for refinement.

Explain that some problems are solved without custom software or AI. Include what a first conversation looks like, what information may be useful, and what happens after an assessment.

### Insights — `/insights` and `/insights/[slug]`

Publish useful business breakdowns, practical research, lessons, and implementation notes.

Each insight should have:

- Title and summary.
- Truthful author or publisher identity.
- Publication date and updated date where relevant.
- Category and tags.
- Main content with structured headings.
- Relevant images/media with usage rights.
- Related solution or assessment action.
- Appropriate SEO metadata.

Content must distinguish fact from opinion, and current external claims must be sourced. Do not scrape or reproduce other creators' material.

A small, typed MDX/content-file approach is acceptable for Release 1. A database CMS is not mandatory until content operations justify it.

### Business Assessment — `/business-assessment`

This is a guided diagnostic intake, not a generic chatbot. It should be clear, progressive, and easy to complete on a phone.

Suggested sections:

**A. Business context**
- Business name.
- Sector or industry, with “Other” and free text.
- Business size or team-size range, optional.
- Business location/market, optional.
- Respondent role, optional.

**B. Problem area**
- Primary area: sales/follow-up, customer service, inventory, quoting/orders, operations, reporting, staff workflow, marketing/digital presence, integrations/data, or other.
- Describe what currently happens.
- Which people or roles experience it?
- How often does it happen?
- What tools or systems are currently used, if any?

**C. Impact and desired outcome**
- What happens when the problem occurs?
- Approximate time lost or frequency, optional.
- Any business impact the respondent already knows, optional.
- Desired improvement.
- Urgency or preferred time horizon, optional.

**D. Contact and consent**
- Contact name.
- Work email or phone, with at least one valid contact route.
- Preferred contact method, optional.
- Consent to be contacted about this assessment.
- Separate optional consent for future marketing updates.

Do not ask for passwords, payment details, national identity numbers, customer lists, confidential contracts, or unnecessary personal information. Explain that this is an initial assessment, not an audit or guaranteed financial analysis.

#### Assessment result

After submission, show a clear confirmation and a preliminary summary based on the answers.

The summary may include:

- Problem area selected.
- Restatement of the reported problem.
- Potential operational risks or consequences, phrased as possibilities.
- Missing information useful for discovery.
- Suggested next step.
- Clear note that the result is preliminary and requires human validation.

Do not calculate precise monetary losses unless the user supplied the required inputs and the calculation method is visible. Clearly label estimates as user-provided or illustrative.

If no AI provider is configured, the assessment must still work using deterministic templates and rules. If AI is added later, it must be optional, provider-agnostic, server-side, and grounded in submitted answers. It must never invent business facts.

### Contact — `/contact`

Provide a real contact form with name, optional business, email and/or phone, reason, message, and consent.

Show validation, submission progress, success, and failure states. Save the submission before reporting success. If email delivery is configured, send a notification; if not, the submission must still be saved and visible to authorized admins.

### Legal and utility pages

Provide a privacy page explaining what is collected, why, how it is used, and how a person can request correction or deletion. Provide not-found and accessible error states.

Do not publish placeholder legal claims as legal advice. Privacy text must match actual data handling and be reviewed before public launch.

## 7. Internal admin requirements

The admin area is for Vector One operators, not public visitors.

### Access

- Require authenticated access.
- Only users explicitly granted the admin role can access admin data.
- Protect both page routes and server-side data operations.
- Do not rely on hiding UI elements as an authorization mechanism.

### Admin dashboard

Show useful operational information: new enquiries, assessments awaiting review, follow-ups due if implemented, pipeline counts, and recently updated leads. An empty account should have a useful empty state. Never show fabricated metrics.

### Lead inbox

Admins can view submissions, search by name/business/contact/category, filter by status/date, open a lead, review original answers, add internal notes, update status, set next action/follow-up date, and archive without deleting the underlying record.

Suggested pipeline:

`New → Reviewing → Contacted → Discovery Scheduled → Proposal Sent → Paid Pilot → Won / Lost`

Allow status changes to be attributable to an admin where practical.

### Projects and insights

For Release 1, managing the Solutions Lab and insights as checked-in typed content or MDX is acceptable. Do not build an admin CMS until needed.

### Admin navigation

At minimum: Overview, Enquiries/Leads, Assessment detail, Settings/account, Sign out.

## 8. Core user journeys

### Journey A: Visitor from a video or article

Arrives on a relevant page → understands the issue → explores a related solution → completes the assessment or contacts Vector One → sees confirmation.

### Journey B: Business owner with a known problem

Visits What We Solve → selects a relevant problem → reads the explanation → starts the Business Assessment → submits contact details and consent → receives a clear next-step message.

### Journey C: Business manager researching a solution

Explores Solutions Lab → opens a demo → understands its status and limitations → identifies whether it relates to their workflow → starts a conversation.

### Journey D: Internal lead review

Admin signs in → views new enquiry → inspects answers → adds a note → updates status → records next action → returns later to continue follow-up.

Test these journeys end to end, not only as isolated page renders.

## 9. Content and project integrity

Every public project must have an explicit status:

- **Concept:** idea or problem exploration, not implemented.
- **Prototype:** working demonstration with limited scope.
- **Internal Tool:** used internally by Vector One.
- **Pilot:** being tested with a real organization under an agreed scope.
- **Live Deployment:** operating in a real environment with permission to describe it.

A polished demo is not evidence of production readiness. Do not expose private client information or credentials in screenshots, videos, logs, or repository history.

## 10. Quality requirements

### Usability
- Visitors can understand the offer without technical knowledge.
- Primary actions are obvious.
- Forms are short, progressive, and mobile-friendly.
- The assessment works with keyboard and touch.
- Errors explain how to recover.
- Important actions are never decorative, non-functional controls.

### Accessibility
Aim for WCAG 2.2 AA practices where practical:
- Semantic structure and landmarks.
- Keyboard navigation and visible focus.
- Correct labels and error associations.
- Sufficient text and control contrast.
- Reduced-motion support.
- Alt text for meaningful images.
- Accessible dialogs and menus.
- No color-only status communication.

### Responsive design

Validate at minimum: 320–375 px, 390–430 px, 768 px, 1024 px, and 1440 px widths. Avoid horizontal scrolling and layouts that simply shrink desktop cards onto mobile.

### Performance
- Prioritize fast initial rendering and readable content.
- Use optimized images with dimensions and responsive sizes.
- Avoid large client-side bundles for static content.
- Use Server Components by default; use Client Components only where interaction requires them.
- Lazy-load below-the-fold media when appropriate.
- Avoid unnecessary third-party scripts.
- Measure performance rather than claiming an unverified score.

### SEO and sharing
- Page-specific titles and descriptions.
- Canonical URLs.
- Open Graph/social preview images.
- Sitemap and robots configuration.
- Structured data only when accurate.
- Clean readable URLs.
- No indexing of admin routes or private assessment data.

### Reliability
- Validate on client and server.
- Handle database/network failures gracefully.
- Prevent duplicate submissions where practical.
- Preserve input after recoverable validation errors.
- Use migrations for database changes.
- Maintain an example environment file with variable names but no secrets.

## 11. Success measures

Track outcomes that inform business decisions:

- Assessment starts and completions.
- Contact form submissions.
- Qualified enquiries.
- Discovery conversations booked or completed.
- Proposals sent.
- Paid pilots started.
- Engagement-to-paid conversion.
- Delivery outcomes when verified and approved for publication.

Do not optimize solely for traffic, time on page, followers, or number of demos. Collect only analytics needed to improve the experience and operating process.

## 12. Release 1 acceptance checklist

Release 1 is ready only when:
- All required public pages are implemented and navigable.
- Brand message is consistent.
- Solutions Lab has accurate status labels and honest descriptions.
- Project detail pages work for every published item.
- Assessment validates, persists, and confirms submissions.
- Contact submissions persist and appear in the admin inbox.
- Admin access is protected server-side and RLS is verified.
- No private lead data is publicly accessible.
- Mobile and desktop layouts have been reviewed.
- Loading, empty, validation, success, and failure states exist.
- Keyboard navigation and visible focus have been checked.
- Production build, type check, lint, unit tests, and critical E2E tests pass.
- SEO, privacy, environment, deployment, backup/export, and incident notes are reviewed.
- No fabricated claims, testimonials, or outcome metrics are present.


---

<!-- SOURCE: docs/TECHNICAL_ARCHITECTURE.md -->

# Vector One — Technical Architecture

**Status:** Approved starting architecture for a greenfield Release 1.  
**Change policy:** Material stack changes require an Architecture Decision Record in `docs/decisions/`.

## 1. Architecture goals

The application should be visually polished, fast, easy for a small team and coding agents to maintain, low-cost to prototype, secure for business assessment data, able to add optional AI without depending on it, and portable enough to change providers without a full rewrite.

Use a **modular monolith** for Release 1. Do not split frontend, backend, worker, and AI services into separate deployable systems without a demonstrated need.

## 2. Recommended stack

| Concern | Starting choice | Boundary |
|---|---|---|
| Framework | Next.js App Router | Routing, server rendering, metadata, server operations, one deployable app |
| UI runtime | React, stable version supported by chosen Next.js release | Components and ecosystem |
| Language | TypeScript, strict mode | Safer contracts and refactoring |
| Styling | Tailwind CSS 4 | Responsive styling and design tokens |
| Component foundation | shadcn/ui | Accessible, inspectable components owned and customizable in the repository |
| Icons | lucide-react | Consistent icon system |
| Animation | Motion for React, installed as `motion` | Only meaningful transitions and feedback |
| Database | Supabase Postgres | Relational data for leads, assessments, content metadata, activity |
| Authentication | Supabase Auth with server-side cookie/session handling | Internal admin access |
| File storage | Supabase Storage only if needed | Project media; avoid user uploads in first assessment flow |
| Forms | React Hook Form + Zod | Usable forms and typed validation; server validation remains mandatory |
| Content | Typed local content/MDX initially | Avoid a CMS before there is a need |
| Unit/component tests | Vitest + React Testing Library | Business-rule and component tests |
| Browser tests | Playwright | Real multi-step user journeys |
| Quality checks | ESLint, TypeScript, Prettier | Consistency and CI |
| Package manager | pnpm preferred | Reproducible lockfile-based installs |
| Deployment | Next.js host selected after commercial terms review | Do not assume a personal free tier permits commercial use |

Use stable releases at implementation time and follow official compatibility guidance. Do not use canary dependencies for production-critical features.

## 3. Hosting and cost policy

Vector One has a low/zero initial software budget. The architecture must not require paid AI calls or paid integrations to function.

- Use free development tools and local testing wherever possible.
- Confirm current commercial-use terms, quotas, build limits, bandwidth, database limits, pause behavior, backups, and recovery before selecting production services.
- Vercel's current Hobby terms restrict use to personal or non-commercial projects. Do not treat Hobby as the production host for a commercial Vector One service unless the applicable terms change and are verified.
- Supabase free-tier limits may be adequate for development or a small prototype, but check current quotas, pausing behavior, backups, and recovery before relying on it for business-critical client data.
- Do not send business assessment content to an external AI provider by default.
- Use provider adapters for email, analytics, and AI so the app can operate when providers are not configured.
- Record the terms and limits of any third-party service before public launch.

## 4. High-level application boundaries

### Public application
Owns public pages, content rendering, project/solution listings, assessment intake, and contact intake.

### Application services
Own validation, assessment scoring/summary generation, lead creation, status transitions, and admin operations. Keep business rules separate from page components.

### Data layer
Owns Supabase access, typed query functions, schema migrations, and access policies. Private data is accessed server-side only.

### Optional integrations
Email delivery, analytics, calendar/booking, and AI summarization are adapters. Missing optional credentials must not break core public flows.

### Admin area
Uses the same app and database with stricter authentication and authorization. Never rely on client-side route hiding.

## 5. Suggested project structure

Use this as a guide, not a command to create empty folders. Adjust only for clear reasons.

    src/
      app/
        (marketing)/
          page.tsx
          about/page.tsx
          what-we-solve/page.tsx
          solutions/page.tsx
          solutions/[slug]/page.tsx
          how-we-work/page.tsx
          insights/page.tsx
          insights/[slug]/page.tsx
          business-assessment/page.tsx
          contact/page.tsx
          privacy/page.tsx
        admin/
          layout.tsx
          page.tsx
          leads/page.tsx
          leads/[id]/page.tsx
        api/
          assessment/route.ts
          contact/route.ts
        layout.tsx
        globals.css
      components/
        ui/
        layout/
        marketing/
        forms/
        assessment/
        admin/
      features/
        assessment/
          schemas.ts
          service.ts
          scoring.ts
          summary.ts
        leads/
          schemas.ts
          service.ts
        projects/
          data.ts
          types.ts
        insights/
          data/
          types.ts
      lib/
        supabase/
          client.ts
          server.ts
          middleware.ts
        env.ts
        auth/
        utils/
      types/
    public/
      images/
      icons/
    supabase/
      migrations/
      seed.sql
    tests/
      unit/
      e2e/
    docs/
      decisions/

Use Server Components by default. Add Client Components for forms, menus, filters, and interactive admin elements where needed.

## 6. Database model

Use UUID primary keys, UTC timestamps, sensible indexes, foreign keys, and explicit constraints. Migrations are the source of truth.

### `profiles`
- `id` UUID primary key referencing `auth.users(id)`.
- `display_name`.
- `role`, initially `admin` or `member` if multiple roles are needed.
- `created_at`, `updated_at`.

Public users must never set their own role. Assignment must occur through a trusted server-side administrative process.

### `leads`
- `id` UUID primary key.
- `source`: assessment, contact, manual, or other.
- `contact_name`.
- `business_name`, nullable.
- `email`, nullable.
- `phone`, nullable.
- `sector`, nullable.
- `problem_category`, nullable.
- `message`, nullable.
- `status`: new, reviewing, contacted, discovery_scheduled, proposal_sent, paid_pilot, won, lost, archived.
- `assigned_to` UUID nullable referencing profiles.
- `next_follow_up_at` nullable.
- `consent_to_contact` boolean.
- `marketing_consent` boolean default false.
- `created_at`, `updated_at`.

Enforce that a lead has at least one contact route. Store only what is needed.

### `assessments`
- `id` UUID primary key.
- `lead_id` UUID nullable referencing leads.
- `business_context` JSONB with a validated schema.
- `problem_context` JSONB with a validated schema.
- `impact_context` JSONB with a validated schema.
- `preliminary_summary` JSONB with a versioned structure.
- `scoring_version` text.
- `submission_status`.
- `created_at`.

Original answers remain available to authorized admins. Avoid duplicating unnecessary personal data across JSON documents.

### `lead_notes`
- `id` UUID primary key.
- `lead_id` UUID referencing leads.
- `author_id` UUID referencing profiles.
- `note` text.
- `created_at`.

Never expose internal notes publicly or in public API responses.

### `lead_status_events`
- `id` UUID primary key.
- `lead_id` UUID referencing leads.
- `changed_by` UUID referencing profiles.
- `previous_status`.
- `new_status`.
- `created_at`.

Optional content tables for projects and insights are not mandatory in Release 1. Local typed data or MDX is acceptable.

## 7. Data access and security rules

Security requirements are release blockers.

- Enable Row Level Security on every table containing private or business data.
- Anonymous visitors may submit only through validated server-side flows.
- Anonymous visitors must not select leads, assessments, notes, profiles, or admin activity.
- Authenticated non-admin users must not gain access to all leads by default.
- Admin read/write access must be verified server-side and reinforced by database policies.
- Never expose the Supabase service-role key to the browser.
- Use the publishable/anonymous key only with correctly configured RLS.
- Validate all request bodies with Zod on the server.
- Normalize and length-limit strings; validate email/phone where applicable.
- Protect forms from accidental double submission.
- Add basic abuse prevention, honeypot fields, request-size limits, and rate limiting where supported.
- Consider a privacy-preserving CAPTCHA/Turnstile only if abuse justifies it.
- Avoid file uploads in the first assessment flow.
- Keep secrets in deployment environment variables and local untracked environment files.
- Provide `.env.example` with names and descriptions only.
- Never log full form payloads, contact details, tokens, or confidential business information.
- Define a retention and deletion process for enquiries and assessments before launch.
- Test RLS with anonymous, authenticated non-admin, and admin identities.

## 8. API and service contracts

The first release can use Next.js Route Handlers for public submissions and server-side service functions for admin operations. Do not create a separate REST backend unless deployment or scaling needs justify it.

### `POST /api/assessment`

Input: business context, problem context, impact context, contact details, consent flags.

Behavior:
1. Validate payload on the server.
2. Apply rate/abuse controls.
3. Create the lead and assessment in a transaction or carefully handled sequence with rollback/compensation.
4. Generate a preliminary deterministic summary with a versioned scoring method.
5. Trigger optional email notification only if configured.
6. Return a submission identifier and safe confirmation summary.

Never return internal notes, admin details, or unrestricted database rows.

### `POST /api/contact`

Input: contact name, optional business name, email and/or phone, reason, message, consent.

Behavior:
1. Validate and normalize input.
2. Apply abuse controls.
3. Persist a lead.
4. Send optional notification if configured.
5. Return a clear success response.

### Admin operations

Admin data access should occur through authenticated server components or protected server actions/route handlers. Authorization must happen on the server and be reinforced by database policies.

Possible operations: list leads with pagination/filter/search, read one lead with related assessment, add note, update status, set follow-up date, and assign an admin if multiple admins are introduced.

Do not expose a broad unfiltered leads endpoint.

## 9. Assessment scoring and summaries

Implement a transparent, rules-based assessment first.

- Version the scoring rules.
- Score urgency, recurrence, operational impact, and readiness only from answers actually provided.
- Missing data must reduce certainty, not silently count as positive or negative.
- Do not produce a monetary-loss figure unless the user supplied sufficient inputs and the calculation is explained.
- Use categories such as “needs discovery,” “potential process bottleneck,” or “possible automation candidate,” not false precision.
- Explain that preliminary outputs are not a formal audit or guaranteed outcome.
- Keep summary generation independent of the UI.

### Optional later AI provider contract

- Input: only the validated assessment payload and explicitly allowed context.
- Output: structured JSON validated by Zod.
- Provider: configured server-side adapter.
- Fallback: deterministic summary.
- No provider key: core feature remains functional.
- Failure: use deterministic output, not a broken assessment.
- Do not invent facts, savings, or recommendations unsupported by answers.
- Review provider data retention and training policies before sending business data.

## 10. UI system and visual quality

Define global tokens for:
- Brand and accent colors.
- Background, surface, text, muted text, border.
- Success, warning, error, and informational states.
- Typography scale and line heights.
- Spacing scale.
- Content widths.
- Border radius.
- Shadows/elevation.
- Motion duration and easing.

Final brand colors are pending approval. Build the system so they can be changed by editing tokens.

Use shadcn/ui as an accessible foundation and customize its visual treatment. Do not leave the app looking like the default shadcn starter.

Build shared components for navigation, footer, buttons, links, forms, inputs, badges, section headings, project cards, article cards, dialogs, and admin data views as needed.

Motion should clarify navigation, progress, dialogs, or feedback. Do not animate every item on scroll. Respect reduced-motion preferences and low-powered phones.

### Visual benchmark

The visual direction should feel deliberate, modern, editorial, and business-credible. Use distinctive composition, clear typography, intentional whitespace, disciplined contrast, meaningful imagery, and consistent detail.

Avoid the generic AI-site look: random gradient orbs, glowing borders, floating glass cards everywhere, excessive pill badges, repetitive three-column cards, invented analytics dashboards, and decorative complexity without purpose.

## 11. Responsive, accessibility, and performance

- Use mobile-first layouts.
- Keep the assessment easy to complete on a phone.
- Provide visible mobile navigation and clear focus management.
- Use semantic heading hierarchy.
- Ensure all form fields have labels and actionable error messages.
- Ensure keyboard access to interactive components.
- Use appropriate alt text; decorative images should not add noisy screen-reader output.
- Respect reduced motion.
- Use Next.js image optimization or an appropriate equivalent.
- Specify image dimensions to reduce layout shift.
- Use server-rendered content where interaction is not needed.
- Lazy-load non-critical media.
- Avoid unnecessary client-side state and dependencies.
- Measure key routes and fix meaningful performance regressions.

## 12. SEO and metadata

Implement page-level metadata including title, description, canonical URL, and social preview data. Include sitemap and robots configuration. Use structured data only when accurate. Keep admin and private pages out of search indexing. Avoid leaking query data or assessment identifiers through metadata.

## 13. Testing and CI

Minimum checks:
1. TypeScript check.
2. ESLint.
3. Unit tests for assessment validation, scoring, summary generation, and lead status rules.
4. Component tests for forms and key interaction states.
5. Playwright E2E tests for public navigation, assessment success and validation failure, contact submission, admin sign-in/protected routes, admin lead review/status update, and anonymous denial for private data.
6. Production build.

Configure GitHub Actions to run relevant checks on pull requests. Do not claim a check passed unless it was run and inspected.

## 14. Environment variables

Create `.env.example` with descriptions for the exact variables used. Expected categories may include:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only, only if truly needed)
- `SITE_URL`
- `EMAIL_PROVIDER_API_KEY` (optional)
- `EMAIL_FROM` (optional)
- `AI_PROVIDER_API_KEY` (optional and not required for Release 1)

Do not assume every variable is mandatory. Validate required configuration at startup or point of use. Document what optional functionality is unavailable when credentials are absent.

## 15. Deployment and operations

Before production:
- Select a host whose terms allow Vector One's commercial use.
- Confirm environment variables and auth redirect URLs.
- Apply migrations in a controlled order.
- Create the first admin through a trusted procedure.
- Verify RLS and auth redirects in the deployed environment.
- Enable HTTPS.
- Confirm sitemap, robots, canonical URLs, and metadata.
- Test contact and assessment submissions on the deployed site.
- Confirm fallback behavior when email is unavailable.
- Document backup/export and data deletion procedures.
- Keep rollback steps for application and database changes.
- Record hosting costs and usage limits.

## 16. Official implementation references

Use official documentation as the implementation authority:

- Next.js App Router: https://nextjs.org/docs/app
- Next.js project structure: https://nextjs.org/docs/app/getting-started/project-structure
- Tailwind CSS Next.js setup: https://tailwindcss.com/docs/installation/framework-guides/nextjs
- shadcn/ui Next.js setup: https://ui.shadcn.com/docs/installation/next
- Supabase Auth with Next.js: https://supabase.com/docs/guides/auth/quickstarts/nextjs
- Vercel terms: https://vercel.com/legal/terms

Re-check official documentation and provider terms when implementation begins. Architectural guidance is not permission to ignore updated compatibility, security, or commercial-use requirements.


---

<!-- SOURCE: docs/IMPLEMENTATION_STAGES.md -->

# Vector One — Implementation Stages

This is the delivery sequence for the first working release. Agents must complete the stages in order unless a dependency is explicitly independent and the lead agent approves parallel work.

## Delivery philosophy

Build a coherent, working platform in vertical slices. Do not build a large static design first and postpone all functionality. Do not build an elaborate backend before user journeys and data requirements are clear.

The objective is a credible public platform that can attract and qualify real business conversations.

---

## Stage 0 — Repository initialization and project control

### Tasks
- Confirm repository default branch and working permissions.
- Initialize the application using `docs/TECHNICAL_ARCHITECTURE.md`.
- Configure PR checks and branch protection where available.
- Add README, AGENTS.md, environment example, formatting/linting configuration, and contribution workflow.
- Establish package manager and lockfile.
- Add CI for type check, lint, tests, and production build.
- Add an architecture decision record only if an approved stack deviation is necessary.

### Deliverables
- Reproducible local setup.
- Clear development scripts.
- CI workflow.
- Environment setup instructions.
- No committed secrets.

### Exit gate
A clean clone can install dependencies, run locally, and pass initial CI checks.

---

## Stage 1 — Brand foundation and design system

### Tasks
- Translate approved brand direction into CSS design tokens.
- Until final palette/logo approval, use a neutral temporary system and keep every color tokenized.
- Define typography, widths, spacing, borders, surfaces, elevation, icon sizing, and motion rules.
- Configure Tailwind CSS 4 and shadcn/ui.
- Customize component foundations rather than accepting default starter styling.
- Build site shell: header, responsive navigation, mobile menu, footer, buttons, link styles, section layout, form controls, cards, and status labels.
- Define loading, empty, error, success, and disabled styles.
- Review contrast, focus states, and reduced motion.

### Deliverables
- Design token file.
- Shared component foundations.
- Responsive navigation and footer.
- UI conventions documented for other agents.

### Exit gate
The system is cohesive at phone, tablet, and desktop sizes. Components are reusable, keyboard accessible, and do not depend on unapproved final brand colors.

---

## Stage 2 — Public website foundation

### Tasks
Implement:
- Home.
- About.
- What We Solve.
- How We Work.
- Contact.
- Privacy.

Build meaningful content hierarchy and concise business-facing copy. Use accurate language and avoid unsupported claims.

Also implement:
- Route structure.
- Navigation and footer.
- Reusable page sections.
- Metadata for each route.
- Not-found and error states.
- Responsive layout and image handling.

### Deliverables
- Navigable public website foundation.
- Responsive layouts.
- SEO metadata and utility pages.

### Exit gate
A new visitor can understand what Vector One does, who it helps, how it works, and how to contact it without inspecting code or understanding AI.

---

## Stage 3 — Solutions Lab and proof of work

### Tasks
- Define a typed project/solution content schema.
- Add approved projects and demonstrations only.
- Include status labels: Concept, Prototype, Internal Tool, Pilot, Live Deployment.
- Implement Solutions Lab listing.
- Add filters for problem category and status when useful.
- Implement individual solution pages.
- Add related problem areas and clear assessment/contact actions.
- Use original screenshots, demo media, or licensed images.
- Ensure sample data and unverified concepts are explicitly labelled.
- Make the content model easy to extend without building a database CMS prematurely.

### Deliverables
- Solutions Lab.
- Project/solution detail pages.
- Verified, consistently structured project content.

### Exit gate
Every project page explains the business problem and solution, distinguishes implementation status, and does not imply an unverified client outcome.

---

## Stage 4 — Insights and research publishing

### Tasks
- Define insight/article content schema.
- Implement insights listing and detail routes.
- Add category/tag support where useful.
- Add author, publication date, updated date, and metadata.
- Add related projects or an assessment action.
- Establish editorial rules: source claims, separate fact from opinion, verify dates, respect image/content licenses.
- Use local MDX or typed content for Release 1.

### Deliverables
- Insights index.
- Article detail template.
- Approved content only, if available.

### Exit gate
An operator can add an article through the documented content workflow without modifying layout code. No fabricated authors, content, or external facts.

---

## Stage 5 — Business Assessment engine

### Tasks
- Define questions and steps from `docs/PROJECT_REQUIREMENTS.md`.
- Create Zod schemas for each section and the complete server payload.
- Implement progressive form navigation and progress indication.
- Support back navigation without losing answers.
- Add client-side usability validation and mandatory server-side validation.
- Implement deterministic, versioned scoring and preliminary summary service.
- Implement `POST /api/assessment`.
- Add Supabase migrations for leads and assessments.
- Add Row Level Security policies.
- Persist validated submissions and handle partial failure safely.
- Add double-submit protection and abuse controls.
- Build confirmation and recoverable failure states.
- Test valid/invalid input, optional fields, scoring, summaries, and database failure.
- Do not require an AI API key.

### Deliverables
- Working mobile-friendly assessment.
- Persistent assessment and lead records.
- Safe preliminary result.
- Migration and RLS policies.
- Unit and E2E tests.

### Exit gate
A visitor can complete the assessment on mobile, submit valid data, receive truthful confirmation, and have data stored safely. Anonymous visitors cannot read submissions.

---

## Stage 6 — Contact flow and internal admin

### Tasks
- Implement `POST /api/contact` with server validation.
- Persist contact requests as leads.
- Add Supabase Auth and server-side session handling.
- Create a trusted first-admin setup procedure.
- Protect admin routes and server operations.
- Implement admin overview and useful empty states.
- Implement paginated lead inbox with status filtering and search.
- Implement lead detail, original assessment answers, and internal notes.
- Implement status updates and follow-up dates.
- Record status changes and actor identity.
- Ensure admin UI never exposes data to non-admin users.
- Test unauthorized access and RLS across anonymous, regular user, and admin contexts.

### Deliverables
- Working contact submission.
- Protected admin authentication.
- Lead inbox and details.
- Notes, status changes, and follow-up support.
- Security test coverage.

### Exit gate
An authorized admin can review and manage enquiries. Anonymous visitors and non-admin users cannot access private lead data, assessment responses, or internal notes.

---

## Stage 7 — Integration, hardening, and launch readiness

### Tasks
- Connect all public calls to action to real routes.
- Ensure every form has real server behavior.
- Add optional email notifications only if a provider is configured.
- Confirm fallback behavior when email is not configured or delivery fails.
- Add privacy-appropriate analytics for assessment starts/completions and contact submissions if justified.
- Complete metadata, OG previews, sitemap, and robots rules.
- Review copy, links, image licensing, project status labels, and privacy text.
- Test narrow phones through large desktop widths.
- Run keyboard-only checks and screen-reader spot checks.
- Review contrast and reduced motion.
- Run production build and Playwright critical journeys.
- Check loading performance and remove unnecessary scripts/dependencies.
- Verify deployment provider commercial-use terms and operational limits.
- Apply production migrations and verify auth redirect URLs.
- Create rollback, backup/export, and data-removal notes.

### Deliverables
- Release candidate.
- Test report.
- Deployment guide.
- Environment variable guide.
- Operational checklist.
- Known limitations list.

### Exit gate
All Release 1 acceptance criteria in `docs/PROJECT_REQUIREMENTS.md` are met. The public site and operating flows work on the deployed environment, with no unresolved critical security or data-integrity issues.

---

## Stage 8 — First real-world operating cycle

This is a business validation stage, not merely a coding stage.

### Tasks
- Publish only approved and truthful projects and insights.
- Use content and direct outreach to bring relevant business owners to the site.
- Observe which problem pages and demos generate meaningful questions.
- Review assessments manually.
- Conduct discovery conversations.
- Record what the business owner confirms or corrects.
- Scope a small paid pilot when there is a validated problem and fit.
- Agree on baseline and target measurements before implementation.
- Record outcomes honestly after delivery and with permission before publication.
- Improve assessment questions and content based on real feedback.

### Deliverables
- Evidence of how prospects use the website.
- Qualified enquiries and feedback.
- Prioritized list of validated problems.
- Bounded pilot offer and delivery approach.
- No unsupported success claims.

### Exit gate
The team has learned from real business conversations which problems are urgent, which solution types are valued, and what should improve in the next release.

---

## Future release candidates

Do not implement these during Release 1 unless the product lead explicitly reprioritizes.

### Release 2 — Intelligence and content operations
- Optional AI-assisted diagnostic explanation using a provider adapter.
- Admin editing for project/insight content if local MDX becomes cumbersome.
- More structured industry/problem templates.
- Calendar booking.
- Follow-up reminders and email workflows.
- Improved lead reporting.
- Outcome measurement per pilot.

### Release 3 — Client delivery workspace
Only build when paying client work creates a real need.

Potential functions:
- Client organization and membership.
- Project status and milestones.
- Deliverable sharing.
- Feedback and approvals.
- Meeting notes and support requests.
- Notifications.
- Role and permission management.

A client workspace must be a properly designed multi-tenant, access-controlled system. Do not bolt it onto the lead inbox as a quick dashboard.

## Work lanes and parallelization

Parallel work is possible after shared contracts and dependencies are defined.

**Lane A — Product and design**
- Content hierarchy.
- Design tokens.
- Responsive components.
- Page composition and visual quality.

**Lane B — Public content and Solutions Lab**
- Typed content schemas.
- Public routes.
- Project and insight detail pages.

**Lane C — Assessment and backend**
- Schemas.
- Database migrations.
- RLS.
- Services and API routes.
- Assessment form and persistence.

**Lane D — Admin and QA**
- Auth/admin experience after data contracts exist.
- E2E test design.
- Accessibility and responsive testing.
- CI and release checks.

The lead agent must define shared component, route, and data contracts before parallel agents edit overlapping files. Assign clear files and boundaries to avoid merge conflicts.

## Required agent task format

Every implementation task should include:

- **Objective:** one outcome, not a broad ambition.
- **Stage:** which implementation stage it belongs to.
- **Scope:** exact pages, components, services, and data touched.
- **Acceptance criteria:** observable behavior that must work.
- **Dependencies:** APIs, schema, components, or decisions needed.
- **Out of scope:** adjacent work that must not be added.
- **Verification:** exact tests and manual checks expected.

Every agent reports:

1. What changed.
2. What now works.
3. Files and migrations added or modified.
4. Checks run and actual results.
5. Screenshots or preview links for UI work.
6. Known issues and incomplete acceptance criteria.
7. Any architecture or scope decision that needs approval.

## Final release checklist

- [ ] Product scope matches `docs/PROJECT_REQUIREMENTS.md`.
- [ ] Technical decisions match `docs/TECHNICAL_ARCHITECTURE.md`.
- [ ] All stages have passed their exit gates.
- [ ] All primary user journeys work end to end.
- [ ] No fake data or claims are presented as real.
- [ ] Admin security and RLS have been tested.
- [ ] No secrets are in repository history.
- [ ] Mobile, tablet, and desktop layouts have been checked.
- [ ] Accessibility and reduced motion have been checked.
- [ ] Type check, lint, unit tests, E2E tests, and production build pass.
- [ ] Hosting commercial terms and operational limits have been checked.
- [ ] Privacy/data-handling text matches the implementation.
- [ ] Deployment, migration, backup/export, and rollback steps are documented.
