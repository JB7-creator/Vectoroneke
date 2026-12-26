# Phase 0 — Audit & Baseline Report

**Date:** 2026-12-26  
**Baseline Commit:** `a02515e` (`main`)

## 1. Repository & Stack Verified

- **Framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5.9.3` (strict).
- **Styling & UI:** Tailwind CSS `4.3.5`, Radix UI (`dialog`, `label`, `select`, `slot`), `class-variance-authority`, `lucide-react`, `motion` `15.0.3`.
- **Forms & Validation:** `react-hook-form` `7.94.0`, `zod` `4.6.7`.
- **Data & Auth:** `@supabase/ssr` `0.12.7`, `@supabase/supabase-js` `2.121.0`.
- **Testing:** `vitest` `5.1.2` + Testing Library, `@playwright/test` `1.66.1`.
- **Package Manager:** `pnpm` (existing `pnpm-lock.yaml`).

## 2. Baseline Verification Results

| Check | Result | Notes |
|---|---|---|
| `pnpm typecheck` | Pass | Zero TypeScript errors |
| `pnpm lint` | Pass | Zero ESLint errors or warnings |
| `pnpm test` | Pass | 5 test files, 25 unit/component tests passing |
| `pnpm build` | Pass | 26 routes compiled cleanly via Turbopack |

Non-blocking warning noted: `vitest.config.ts` uses ESM syntax loaded as CommonJS (`VITE_CONFIG_NATIVE_IGNORE_WARNING`).

## 3. Existing Routes

- **Public marketing:** `/`, `/about`, `/what-we-solve`, `/how-we-work`, `/solutions`, `/solutions/[slug]`, `/insights`, `/insights/[slug]`, `/business-assessment`, `/contact`, `/privacy`.
- **Internal admin:** `/admin`, `/admin/login`, `/admin/leads`, `/admin/leads/[id]`, `/admin/settings`.
- **API & Auth:** `/api/assessment`, `/api/contact`, `/api/health`, `/auth/callback`.

## 4. Existing Database Schema & RLS

Two migrations exist:
- `20261226000000_init_vector_one.sql`: `profiles`, `leads`, `assessments`, `lead_notes`, `lead_status_events`, `is_admin()`, `submit_assessment_atomic()`, RLS enabled on all tables.
- `20261226183500_grant_service_role_and_authenticated.sql`: Explicit grants for `service_role` and `authenticated`; `anon` completely revoked.

## 5. Gaps & Issues Identified

1. **Overview count truncation (`src/app/admin/page.tsx:35`):** `.limit(200)` was used to compute `totalLeads`, `newCount`, and `pipelineCounts`, causing totals to silently drift once leads exceed 200.
2. **Flat admin navigation:** Top bar only contains Overview, Leads, Account — lacks collapsible grouped navigation, breadcrumbs, mobile drawer, and operating-platform modules.
3. **Static CMS data:** `src/features/projects/data.ts` (5 approved entries) and `src/features/insights/data.ts` (3 approved articles) are local TS arrays with no admin CMS workflow.
4. **Missing commercial & operating modules:** CRM (Companies, Contacts, Opportunities, Activities, Tasks, Lead Conversion), Quotations & Proposals with exact decimal/minor-unit math and PDF export, Content Studio (separated Vector One vs Personal Creator Brand), Media Library, and Reporting/Charts.
5. **Compatibility safeguard:** Public `/solutions` and `/insights` pages must fall back gracefully to existing local TypeScript content if the new Supabase CMS tables are not yet migrated in a target environment, and serve published DB records once migrated.

## 6. Approved Implementation Sequence

1. **Phase 1 — Admin Foundation (`feat/admin-foundation`):** Expanded database schema/migrations/types, persistent grouped responsive admin shell, accurate aggregated overview, reusable tables/filters/dialogs/charts.
2. **Phase 2 — CRM (`feat/crm`):** Companies, Contacts, Leads enhancement + atomic deduplicated lead conversion, Opportunities (pipeline + table), Activities & Tasks, record timelines.
3. **Phase 3 — Project CMS (`feat/project-cms`):** Admin project manager, cover & gallery media, draft/publish/archive workflow, preview, public Solutions Lab DB integration.
4. **Phase 4 — Insights CMS (`feat/insights-cms`):** Categories, rich structured block editor, tags, SEO metadata, editorial/fact-source separation, draft/review/scheduled/publish/archive, public Insights DB integration.
5. **Phase 5 — Quotations (`feat/quotations`):** Exact minor-unit integer calculations, atomic save RPC, revision snapshots, status transitions (never auto-sent), printable preview & real binary PDF download via `pdf-lib`.
6. **Phase 6 — Content Studio (`feat/content-studio`):** Strict Vector One vs Personal Creator separation, Pillars, Ideas & Research, Kanban Production Board, Calendar (month/week/list), Multi-platform Distribution records (manual publishing), Performance metrics (NULL vs 0 distinction + comparisons).
7. **Phase 7 — Media Library & Reporting (`feat/media-reporting`):** Supabase Storage upload/validation/preview/in-use delete protection, operational charts, date filters, CSV exports.
8. **Phase 8 — Hardening & Release:** Full unit + E2E tests, security/RLS checklist, responsive & accessibility verification, typecheck/lint/build, rollback documentation.
