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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
