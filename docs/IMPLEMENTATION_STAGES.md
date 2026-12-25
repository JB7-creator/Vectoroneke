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
