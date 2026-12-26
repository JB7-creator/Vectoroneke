import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  Check,
  Code2,
  Compass,
  Layers,
  ShieldCheck,
  TrendingUp,
  Workflow,
} from "lucide-react";
import {
  CalmFade,
  FilmGrainOverlay,
  MaskedReveal,
  RollingLinkButton,
  RotatingBadgeCta,
  ScrollReveal,
  StickyMethodShowcase,
  type ShowcaseSlide,
} from "@/components/motion/editorial-reveal";
import { AssessmentPreviewBand } from "@/components/marketing/assessment-preview-band";
import { CtaBand } from "@/components/marketing/cta-band";
import { INSIGHTS } from "@/features/insights/data";
import { siteConfig } from "@/lib/site-config";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.descriptor}`,
  description: siteConfig.positioning,
  alternates: { canonical: "/" },
};

const CAPABILITIES = [
  {
    icon: Workflow,
    title: "Business Process Engineering",
    description: "Simplify workflows, handoffs, and approvals before buying new software.",
    href: "/what-we-solve#staff-handoffs-and-approvals",
  },
  {
    icon: Bot,
    title: "AI & Intelligent Automation",
    description: "Automate repetitive rule-based tasks—and apply AI only where it truly fits.",
    href: "/what-we-solve#suitable-automation-and-ai",
  },
  {
    icon: Code2,
    title: "Custom Software Engineering",
    description: "Focused web tools, intake systems, and internal trackers built around real teams.",
    href: "/what-we-solve#disconnected-tools-and-data",
  },
  {
    icon: BarChart3,
    title: "Business Intelligence",
    description: "Turn clean operational records into clear weekly visibility without bloat.",
    href: "/what-we-solve#reporting-and-decision-visibility",
  },
  {
    icon: TrendingUp,
    title: "Growth & Conversion Systems",
    description: "Fix slow follow-ups, mobile enquiry flows, and customer journey drop-offs.",
    href: "/what-we-solve#lead-capture-and-follow-up",
  },
] as const;

const FEATURED_LAB_CARDS = [
  {
    slug: "ops-handoff-checklist",
    chip: "Operations",
    status: "Concept",
    title: "Cross-Team Handoff System",
    summary: "Minimum-info gates and clear approval ownership across growing teams.",
    imageSrc: "/images/solution-property.jpg",
    imageAlt: "Modern slate and steel commercial office exterior at twilight",
  },
  {
    slug: "stock-reconciliation-ledger",
    chip: "Retail & Stock",
    status: "Concept",
    title: "Retail Stock Operations",
    summary: "Rolling cycle counts and clean variance logs before heavy ERP spend.",
    imageSrc: "/images/solution-retail-inventory.jpg",
    imageAlt: "Organized warm-lit retail distribution warehouse shelving aisle",
  },
  {
    slug: "unified-enquiry-intake",
    chip: "Workflow",
    status: "Prototype",
    title: "Unified Enquiry Desk",
    summary: "Single mobile intake connected to a protected follow-up pipeline.",
    imageSrc: "/images/solution-operations.jpg",
    imageAlt: "Executive operations desk at dusk with clean dual monitors",
  },
] as const;

const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    index: "01",
    label: "Unified Intake",
    title: "Unified Enquiry Intake & Follow-Up Desk",
    description:
      "Stop losing enquiries between WhatsApp, calls, and email. Capture context once, assign ownership, and track next actions inside one protected desk.",
    imageSrc: "/images/solution-operations.jpg",
    imageAlt: "Executive operations desk with dual monitors at twilight",
    href: "/solutions/unified-enquiry-intake",
    status: "Prototype",
    category: "Sales & Follow-Up",
  },
  {
    index: "02",
    label: "Stock Visibility",
    title: "Low-Friction Stock Reconciliation Routine",
    description:
      "Fix count mismatches where they start. Lightweight cycle counts and clear adjustment reasons restore accuracy before investing in complex inventory software.",
    imageSrc: "/images/solution-retail-inventory.jpg",
    imageAlt: "Warm-lit retail warehouse shelves neatly organized",
    href: "/solutions/stock-reconciliation-ledger",
    status: "Concept",
    category: "Inventory & Stock",
  },
  {
    index: "03",
    label: "Clear Handoffs",
    title: "Cross-Team Handoff & Approval Board",
    description:
      "Work stops bouncing back and forth when every stage defines what must be ready first—freeing owners from acting as the daily router.",
    imageSrc: "/images/solution-property.jpg",
    imageAlt: "Contemporary architectural workspace exterior at dusk",
    href: "/solutions/ops-handoff-checklist",
    status: "Concept",
    category: "Staff Workflows",
  },
];

export default function HomePage() {
  const recentInsights = INSIGHTS.slice(0, 3);

  return (
    <>
      {/* ===================================================================
       * BAND 1 — FULL-BLEED CINEMATIC HERO (Mockup + 21st.dev Craft)
       * =================================================================== */}
      <section className="dark-band relative flex min-h-[92svh] flex-col justify-between overflow-hidden bg-espresso text-cream lg:min-h-[96svh]">
        <Image
          src="/images/hero-studio-desk.jpg"
          alt="Golden-hour Nairobi studio desk with a brushed-aluminum laptop, cream Vector One coffee mug, open linen and burgundy notebooks, pen, folded glasses, and potted olive plant by steel-framed windows"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center]"
        />

        {/* Balanced directional scrim letting the lived-in desk, Vector One mug, and Nairobi window shine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(16,12,11,0.88)_0%,rgba(20,14,13,0.72)_34%,rgba(20,14,13,0.22)_60%,rgba(20,14,13,0.06)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(75,14,30,0.34),transparent_52%)]"
        />
        {/* Subtle bottom handover fade into espresso */}
        <div
          aria-hidden="true"
          className="v1-handover-espresso pointer-events-none absolute inset-x-0 bottom-0 h-[26%]"
        />
        <FilmGrainOverlay opacity={0.26} />

        {/* Subtle geometric hairline arc echoing the reference mockup */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 700"
          className="pointer-events-none absolute top-0 left-[30%] hidden h-full w-auto opacity-[0.14] lg:block"
        >
          <path
            d="M 180,-40 C 320,180 280,460 120,760"
            fill="none"
            stroke="#f8f6ec"
            strokeWidth="1"
          />
        </svg>

        {/* Main hero content */}
        <div className="relative z-10 mx-auto grid w-full max-w-[1320px] flex-1 items-center gap-10 px-5 pt-32 pb-10 md:px-10 lg:grid-cols-12 lg:pt-36">
          <div className="lg:col-span-8">
            <CalmFade delay={0.04}>
              <Link
                href="/what-we-solve"
                className="inline-flex items-center gap-2 rounded-full border border-cream/25 bg-white/[0.04] px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-cream/90 uppercase backdrop-blur-sm transition-colors hover:border-pine/70 hover:text-cream"
              >
                <span>Business Transformation</span>
                <ArrowRight className="h-3 w-3 text-pine" aria-hidden="true" />
              </Link>
            </CalmFade>

            <h1 className="mt-6 text-[2.35rem] font-semibold leading-[1.06] tracking-[-0.03em] text-cream sm:text-[3.7rem] md:text-[4.25rem] lg:text-[4.55rem]">
              <MaskedReveal delay={0.08}>Every Business Has</MaskedReveal>
              <MaskedReveal delay={0.18}>
                a Better Way <span className="text-pine">Forward.</span>
              </MaskedReveal>
            </h1>

            <CalmFade delay={0.28}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/85 sm:text-[1.15rem]">
                We find operational friction, engineer practical solutions, and help teams across
                Kenya and beyond grow with clarity, software, and carefully applied technology.
              </p>
            </CalmFade>

            <CalmFade delay={0.36}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <RollingLinkButton href="/solutions" label="Explore Our Work" variant="burgundy" />
                <RollingLinkButton
                  href="/business-assessment"
                  label="Start a Business Assessment"
                  variant="outlineLight"
                />
              </div>
            </CalmFade>
          </div>

          {/* 21st.dev rotating circular badge CTA anchored cleanly with frosted backdrop */}
          <div className="hidden justify-end lg:col-span-4 lg:flex lg:items-start lg:self-start lg:pt-8">
            <CalmFade delay={0.44}>
              <div className="rounded-full bg-espresso/40 p-1 backdrop-blur-[3px]">
                <RotatingBadgeCta href="/business-assessment" tone="light" />
              </div>
            </CalmFade>
          </div>
        </div>

        {/* Truthful bottom operating pillars (replacing mockup's invented "50+" stats) */}
        <div className="relative z-10 border-t border-cream/10">
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-5 px-5 py-6 sm:grid-cols-3 md:px-10 md:py-7">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pine/35 bg-pine/10 text-pine">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-cream">Diagnose First</p>
                <p className="text-xs text-cream/65">Root causes before buying tools</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pine/35 bg-pine/10 text-pine">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-cream">Prove via Pilot</p>
                <p className="text-xs text-cream/65">Bounded tests, honest status labels</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pine/35 bg-pine/10 text-pine">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[15px] font-semibold text-cream">Nairobi Studio</p>
                <p className="text-xs text-cream/65">Cross-sector operational systems</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
       * BAND 2 — WHAT WE DO (Dark Espresso-Burgundy Surface matching mockup)
       * =================================================================== */}
      <section className="dark-band v1-seam-dark relative bg-espresso text-cream">
        <FilmGrainOverlay opacity={0.18} />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 py-20 md:px-10 md:py-26">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left column */}
            <ScrollReveal className="lg:col-span-4">
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-cream/65 uppercase">
                <span>What we do</span>
                <span className="h-px w-10 bg-cream/30" aria-hidden="true" />
              </p>
              <h2 className="mt-4 text-[2.15rem] font-semibold leading-[1.1] tracking-[-0.025em] text-cream sm:text-[2.6rem]">
                Turning Business Challenges into{" "}
                <span className="text-pine">Growth Opportunities.</span>
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-cream/72">
                From diagnosis to implementation, we design practical workflows and focused tools
                that help real businesses work clearer, respond faster, and scale without chaos.
              </p>
              <Link
                href="/what-we-solve"
                className="v1-hairline mt-7 text-sm font-medium text-cream"
              >
                Discover Our Services
                <ArrowRight className="h-4 w-4 text-pine" aria-hidden="true" />
              </Link>
            </ScrollReveal>

            {/* Center 5 capability glass cards */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-5 xl:grid-cols-2">
              {CAPABILITIES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <ScrollReveal
                    key={item.title}
                    delay={idx * 0.05}
                    className={idx === 4 ? "sm:col-span-2" : ""}
                  >
                    <Link
                      href={item.href}
                      className="group flex h-full flex-col justify-between rounded-[14px] border border-cream/12 bg-espresso-card/85 p-5 transition-all duration-300 hover:border-pine/45 hover:bg-[#272220]"
                    >
                      <Icon
                        className="h-5 w-5 text-pine transition-transform duration-300 group-hover:-translate-y-0.5"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <div className="mt-4">
                        <h3 className="text-[15px] font-semibold leading-snug text-cream">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-cream/65">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  </ScrollReveal>
                );
              })}
            </div>

            {/* Right tall HD architectural feature card */}
            <ScrollReveal delay={0.18} className="lg:col-span-3 lg:h-full">
              <Link
                href="/how-we-work"
                className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[16px] border border-cream/12 bg-burgundy-deep lg:aspect-auto lg:h-full lg:min-h-[420px]"
              >
                <Image
                  src="/images/studio-architecture.jpg"
                  alt="Modern bronze glass and timber commercial building surrounded by pine trees"
                  fill
                  sizes="(max-width: 1024px) 100vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/20 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-pine uppercase">
                    6-Step Method
                  </p>
                  <p className="mt-1 flex items-center justify-between text-base font-semibold text-cream">
                    <span>How We Work</span>
                    <ArrowUpRight
                      className="h-4 w-4 text-pine transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </p>
                </div>
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================================================================
       * BAND 3 — 21ST.DEV STICKY STACKED WINDOW-PANE SHOWCASE
       * =================================================================== */}
      <section className="dark-band relative border-t border-cream/8 bg-[#120e0d] text-cream">
        <FilmGrainOverlay opacity={0.16} />
        <StickyMethodShowcase slides={SHOWCASE_SLIDES} />
      </section>

      {/* ===================================================================
       * BAND 4 — THE VECTOR ONE LAB (Warm Oat Cream matching mockup)
       * =================================================================== */}
      <section className="bg-cream text-foreground">
        <div className="mx-auto max-w-[1320px] px-5 py-20 md:px-10 md:py-26">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-5">
            {/* Intro column */}
            <ScrollReveal className="flex flex-col justify-center lg:col-span-3 lg:pr-4">
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.16em] text-pine-ink uppercase">
                <span>The Vector One Lab</span>
                <span className="h-px w-8 bg-pine-ink/40" aria-hidden="true" />
              </p>
              <h2 className="mt-3 text-[2rem] font-semibold leading-[1.12] tracking-[-0.025em] text-burgundy sm:text-[2.25rem]">
                Explore Our Solutions Lab.
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground">
                Honest concepts, workflow prototypes, and proof-of-concept systems—never disguised
                as deployed client case studies.
              </p>
              <div className="mt-6">
                <RollingLinkButton
                  href="/solutions"
                  label="View All Projects"
                  variant="outlineDark"
                  className="h-11 px-5 text-[13px]"
                />
              </div>
            </ScrollReveal>

            {/* 3 photo-backed dark overlay cards */}
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {FEATURED_LAB_CARDS.map((card, idx) => (
                <ScrollReveal key={card.slug} delay={idx * 0.06}>
                  <Link
                    href={`/solutions/${card.slug}`}
                    className="group relative flex h-[300px] flex-col justify-end overflow-hidden rounded-[14px] bg-espresso p-5 text-cream sm:h-[320px]"
                  >
                    <Image
                      src={card.imageSrc}
                      alt={card.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 24vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/60 to-espresso/15"
                    />

                    <div className="relative z-10">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-[5px] bg-cream/15 px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em] text-cream backdrop-blur-sm">
                          {card.chip}
                        </span>
                        <span className="rounded-[5px] border border-pine/45 bg-espresso/60 px-2 py-0.5 text-[10px] font-medium text-pine backdrop-blur-sm">
                          {card.status}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-[16px] font-semibold leading-snug text-cream">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-cream/75">{card.summary}</p>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-cream group-hover:text-pine">
                        Explore
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>

            {/* 4th signature dark impact panel matching mockup */}
            <ScrollReveal delay={0.2} className="lg:col-span-2">
              <div className="flex h-full min-h-[260px] flex-col justify-between rounded-[14px] bg-[linear-gradient(155deg,#2b0a14_0%,#14100f_78%)] p-5 text-cream sm:p-6">
                <h3 className="text-[1.1rem] font-semibold leading-snug text-cream">
                  Our work is built around measurable clarity.
                </h3>
                <ul className="mt-6 space-y-3 text-xs leading-snug text-cream/85">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                    <span>Honest status &amp; scope boundaries</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                    <span>Better customer follow-through</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
                    <span>Sustainable, low-bloat systems</span>
                  </li>
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================================================================
       * BAND 5 — GUIDED DIAGNOSTIC PREVIEW + PORTRAIT (Matching mockup)
       * =================================================================== */}
      <AssessmentPreviewBand />

      {/* ===================================================================
       * BAND 6 — STUDIO NOTES / INSIGHTS (Editorial hairline row)
       * =================================================================== */}
      <section className="bg-cream text-foreground">
        <div className="mx-auto max-w-[1320px] px-5 py-18 md:px-10 md:py-22">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-pine-ink uppercase">
                Studio notes &amp; research
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-[1.1] text-burgundy sm:text-4xl">
                Plain-language thinking on operations.
              </h2>
            </div>
            <Link href="/insights" className="v1-hairline text-sm font-medium text-burgundy">
              Read all insights
              <ArrowUpRight className="h-4 w-4 text-pine-ink" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {recentInsights.map((article) => (
              <article
                key={article.slug}
                className="flex flex-col justify-between border-t border-border-strong pt-5"
              >
                <div>
                  <Link
                    href={`/insights/${article.slug}`}
                    className="group relative mb-5 block aspect-[3/2] w-full overflow-hidden rounded-[10px] border border-border bg-espresso"
                  >
                    <Image
                      src={article.imageSrc}
                      alt={article.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  </Link>
                  <p className="text-xs font-semibold text-pine-ink">{article.category}</p>
                  <h3 className="mt-2.5 font-serif text-[1.7rem] leading-snug text-burgundy">
                    <Link
                      href={`/insights/${article.slug}`}
                      className="hover:underline decoration-pine underline-offset-4"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {article.summary}
                  </p>
                </div>
                <p className="mt-5 text-xs text-muted-foreground">
                  {formatUtcDate(article.publishedAt)} · {article.readingTime}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================
       * BAND 7 — DEEP BURGUNDY PINE-BOTANICAL CTA BANNER
       * =================================================================== */}
      <CtaBand />
    </>
  );
}
