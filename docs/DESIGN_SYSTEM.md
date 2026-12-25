# Vector One Design System

All visual tokens live in `src/app/globals.css` (`:root` + `@theme inline` for Tailwind CSS 4). Do not hardcode brand hex values inside components.

## Color Tokens

| Token | Value | Role |
|---|---|---|
| `--brand-burgundy` | `#4B0E1E` | Primary authority, hero/footer dark bands, key headings, primary buttons |
| `--brand-burgundy-deep` | `#340814` | Pressed/hover primary button state |
| `--brand-pine` | `#8FAF8F` | Accent rules, marks on dark bands, subtle highlights |
| `--brand-pine-ink` | `#314E36` | Accessible darkened pine for small text on cream (>7:1 contrast) |
| `--brand-pine-tint` | `#E7EEE6` | Soft pine surface for badges |
| `--brand-cream` | `#F8F6EC` | Warm oat cream primary background |
| `--brand-cream-deep` | `#F3E6D2` | Secondary oat band surface |
| `--surface` | `#FFFDF8` | Forms, elevated panels, admin tables |
| `--foreground` | `#1F1718` | Body ink |
| `--muted-foreground` | `#5B524E` | Secondary body copy |
| `--border` | `#DDD6C8` | Hairline dividers |

### Contrast Rules
- Never place small cream text on `--brand-pine` (`#8FAF8F`). Pair `#8FAF8F` with dark ink (`#1F1718` / `#340814`).
- Never place burgundy text on deep burgundy.
- On `--brand-burgundy` bands, use `#F8F6EC` for body/headings and `#8FAF8F` for accents.

## Typography
- **UI & Body:** `Albert Sans` (`--font-albert-sans`, weights 300–700) via `next/font/google`
- **Editorial Display:** `Instrument Serif` (`--font-instrument-serif`, normal + italic) via `next/font/google`
- Use tabular numerals (`tabular-nums`) for genuine sequences (the 6-step method, overview counts).

## Brand Assets
SVG lockups are stored in `public/brand/`:
- `vector-one-symbol.svg` — header mark & favicon
- `vector-one-lockup.svg` — light-background full lockup
- `vector-one-lockup-dark.svg` — burgundy footer lockup

## Motion
Use the `motion` package wrapped in `<MotionConfig reducedMotion="user">`. Restrict entrance choreography to the calm masked hero reveal (`src/components/motion/editorial-reveal.tsx`). Global `prefers-reduced-motion: reduce` disables transitions and animations automatically.
