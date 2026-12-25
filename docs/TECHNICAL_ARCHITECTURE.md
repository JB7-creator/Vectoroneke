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
