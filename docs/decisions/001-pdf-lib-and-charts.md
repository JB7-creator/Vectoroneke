# ADR 001: Binary PDF Generation (`pdf-lib`) and Zero-Dependency Accessible Charts

**Status:** Accepted  
**Date:** 2026-12-26

## Context

The Vector One Business Operating Platform requires:
1. Downloadable, clean, branded PDF quotations generated server-side from exact minor-unit pricing records.
2. A small number of restrained, accessible operational visualizations (lead acquisition trends, opportunity pipeline distribution, quotation value by status, content publishing & performance comparisons).

## Decision

1. **Add `pdf-lib`** for server-side PDF generation inside `GET /api/admin/quotations/[id]/pdf`:
   - Pure JavaScript, zero native binaries or Chromium runtime required.
   - Works reliably on serverless Next.js hosts and local Node environments.
   - Generates genuine vector PDF documents with exact typography, multi-page support, tabular line items, and Vector One brand palette (`#4B0E1E`, `#8FAF8F`, `#F3E6D2`).
   - Paired with a print-ready HTML preview route (`/admin/quotations/[id]/preview`) supporting browser `window.print()`.

2. **Do NOT add a heavy charting library (e.g., Recharts/Chart.js):**
   - Build small, reusable, accessible SVG + HTML/CSS chart primitives (`src/components/admin/charts.tsx`) animated subtly with the existing `motion` package (`prefers-reduced-motion` respected).
   - Keeps client bundle small, avoids React 19 peer-dependency churn, enforces exact Vector One palette tokens, and guarantees textual summaries + screen-reader tables alongside every visual.

## Consequences

- Only one lightweight production dependency (`pdf-lib`) is added.
- Revisit charting library choice only if multi-series zooming or dense time-series interactivity becomes a real operational need.
