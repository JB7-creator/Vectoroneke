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
