# Vector One

Vector One is a **Business Growth & Technology Studio** based in Nairobi, Kenya. We find operational friction in real businesses, diagnose what is causing it, and design practical improvements through better processes, software, integrations, automation, and carefully applied AI.

## Operating principle

**Diagnose before prescribing. Demonstrate before selling. Measure after implementing.**

## Documentation (source of truth)

1. `AGENTS.md` — execution rules and engineering quality bar.
2. `docs/PROJECT_REQUIREMENTS.md` — scope, pages, copy integrity, and acceptance criteria.
3. `docs/TECHNICAL_ARCHITECTURE.md` — stack, schema, RLS, APIs, and security rules.
4. `docs/IMPLEMENTATION_STAGES.md` — staged delivery plan.
5. `docs/DESIGN_SYSTEM.md` — approved color tokens, typography, and motion rules.
6. `docs/SUPABASE_SETUP.md` — database migrations, RLS verification, and first-admin bootstrap.

## Local development

Requires Node.js (22+ recommended) and `pnpm`.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Core public routes work locally immediately. To enable form persistence and `/admin` authentication, configure Supabase credentials in `.env.local` and apply `supabase/migrations/20261226000000_init_vector_one.sql` following `docs/SUPABASE_SETUP.md`.

## Scripts

- `pnpm dev` — start Next.js development server
- `pnpm typecheck` — strict TypeScript check
- `pnpm lint` — ESLint check
- `pnpm test` — Vitest unit & component tests
- `pnpm test:e2e` — Playwright end-to-end checks
- `pnpm build` — production build

## Contact

- Email: `vectoroneke@gmail.com`
- Phone / WhatsApp: `+254716356483`
- Location: Nairobi, Kenya
