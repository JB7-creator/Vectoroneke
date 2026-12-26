# Vector One Design System

All visual tokens live in `src/app/globals.css` (`:root` + `@theme inline` for Tailwind CSS 4). Do not hardcode brand hex values inside components.

## Color Tokens

| Token | Value | Role |
|---|---|---|
| `--brand-espresso` | `#14100F` | Primary dark canvas for cinematic hero, What We Do, Showcase, and Footer |
| `--brand-espresso-surface` | `#1B1715` | Secondary dark surface |
| `--brand-espresso-card` | `#221D1B` | Translucent dark capability cards |
| `--brand-burgundy` | `#4B0E1E` | Primary brand authority, primary pill CTA, key light-surface headings |
| `--brand-burgundy-deep` | `#340814` | Hover/pressed & botanical CTA banner base |
| `--brand-pine` | `#8FAF8F` | Accents on dark bands, headline accent ("Forward."), active indicators |
| `--brand-pine-ink` | `#314E36` | Accessible darkened pine for small text on cream (>7:1 contrast) |
| `--brand-cream` | `#F8F6EC` | Warm oat cream light-surface background |
| `--brand-cream-deep` | `#F3E6D2` | Secondary oat band surface |

### Contrast Rules
- Never place small cream text on `--brand-pine` (`#8FAF8F`). Pair `#8FAF8F` with dark ink (`#14100F` / `#340814`).
- Use `--brand-pine-ink` (`#314E36`) for labels on cream surfaces.
- On dark espresso/burgundy bands, use `#F8F6EC` for headings/body and `#8FAF8F` for accents.

## Typography
- **UI & Display Sans:** `Albert Sans` (`--font-albert-sans`, weights 300–700) via `next/font/google`
- **Editorial Serif:** `Instrument Serif` (`--font-instrument-serif`, normal + italic) via `next/font/google`

## Exact Brand Assets (`public/brand/`)
Extracted pixel-faithfully from `brand/Vector One Premium Brand Identity Board.png`:
- `vector-one-compact-light.png` — exact cream/pine horizontal lockup for dark header & footer
- `vector-one-compact-dark.png` — exact burgundy/pine horizontal lockup for light surfaces & admin login
- `vector-one-mark-light.png` — exact V/1 symbol for compact dark headers (admin)
- `vector-one-mark-dark.png` — exact V/1 symbol for light backgrounds
- `vector-one-app-icon.png` — rounded burgundy app icon (also copied to `src/app/icon.png` favicon)

## Editorial HD Photography (`public/images/`)
- `hero-studio-desk.jpg` — lived-in golden-hour Nairobi studio desk with walnut paneling, silver aluminum laptop, cream Vector One mug, linen & burgundy notebooks, pen, glasses, and potted olive plant by steel-framed windows
- `studio-architecture.jpg` — bronze glass & timber commercial office with pine trees
- `studio-collaboration.jpg` — candid sunlit Nairobi studio table collaboration with laptop, dotted notebook, and coffee cups
- `workflow-review.jpg` — overhead-angled walnut desk still life with laptop, open burgundy notebook sketches, steaming mug, pen, and kraft folder
- `operations-whiteboard.jpg` — calm glass-and-timber strategy room with stacked notebooks, closed laptop, and softly blurred wall process notes
- `solution-property.jpg` — twilight slate-and-steel architectural workspace
- `solution-retail-inventory.jpg` — warm color-graded organized warehouse aisle (licensed Pexels #4483610)
- `solution-operations.jpg` — dusk executive operations workspace with minimal dual monitors
- `assessment-portrait.jpg` — warm sunlit portrait of East African business leader in deep burgundy shirt (framed cleanly without pale edge fades)
- `cta-studio-wall.jpg` — authentic dusk fluted-timber and dark mineral-plaster studio wall lit by a warm sconce beside a potted pine and olive planter

## 21st.dev Editorial Craft Primitives (`src/components/motion/editorial-reveal.tsx`)
All motion uses the `motion` package (`motion/react`) wrapped in `<MotionConfig reducedMotion="user">`:
- `FilmGrainOverlay` — offscreen 96px canvas monochrome noise tile (no `mix-blend-mode`)
- `MaskedReveal` & `CalmFade` — masked editorial line-rise preserving descenders
- `ScrollReveal` — quiet once-only section reveal
- `RollingLinkButton` — dual-span rolling-label pill button
- `RotatingBadgeCta` — 56s continuous rotating circular badge linking to `/business-assessment`
- `StickyMethodShowcase` — spring-smoothed stacked "window pane" parallax showcase with zero-CLS swapping descriptions and static 2-column reduced-motion fallback
- `.v1-hairline` — hairline-draw link underline hover
- `.v1-handover-espresso` — 10-stop S-curve gradient handoff into espresso dark band
