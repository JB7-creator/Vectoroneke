import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CalmFade, MaskedReveal } from "@/components/motion/editorial-reveal";
import { CtaBand } from "@/components/marketing/cta-band";
import { buttonVariants } from "@/components/ui/button";
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { INSIGHTS } from "@/features/insights/data";
import { PROBLEM_AREAS } from "@/features/problems/data";
import { SOLUTIONS } from "@/features/projects/data";
import { siteConfig } from "@/lib/site-config";
import { cn, formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.descriptor}`,
  description: siteConfig.positioning,
  alternates: { canonical: "/" },
};

const METHOD_STEPS = [
  {
    number: "01",
    title: "Discover",
    detail: "Understand the business, people, existing tools, peak-hour reality, and constraints.",
  },
  {
    number: "02",
    title: "Diagnose",
    detail: "Separate symptoms from root causes and prioritize the friction that costs the most focus.",
  },
  {
    number: "03",
    title: "Design",
    detail: "Compare practical options—process, spreadsheet, integration, software, or AI where justified.",
  },
  {
    number: "04",
    title: "Pilot",
    detail: "Demonstrate the approach on one bounded workflow before committing to a wider build.",
  },
  {
    number: "05",
    title: "Implement",
    detail: "Deliver the agreed workflow or system alongside the staff who will actually use it.",
  },
  {
    number: "06",
    title: "Improve",
    detail: "Review adoption, baseline evidence, and what genuinely merits refinement next.",
  },
] as const;

export default function HomePage() {
  const featuredProblems = PROBLEM_AREAS.slice(0, 6);
  const featuredSolutions = SOLUTIONS.slice(0, 3);
  const recentInsights = INSIGHTS.slice(0, 3);

  return (
    <>
      {/* Hero — editorial Stone House cadence adapted to Vector One */}
      <section className="dark-band relative overflow-hidden bg-burgundy text-cream">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-cream/15"
        />
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 pt-16 pb-20 md:px-10 md:pt-24 md:pb-28 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <CalmFade delay={0.05}>
              <p className="text-sm font-medium text-pine">
                {siteConfig.descriptor} — {siteConfig.location}
              </p>
            </CalmFade>

            <h1 className="mt-6 font-serif text-[2.75rem] leading-[1.03] tracking-[-0.02em] text-cream sm:text-[3.75rem] md:text-[4.5rem] lg:text-[5rem]">
              <MaskedReveal delay={0.08}>Operational friction costs more</MaskedReveal>
              <MaskedReveal delay={0.18}>than most businesses realize.</MaskedReveal>
            </h1>

            <CalmFade delay={0.28}>
              <p className="mt-7 max-w-2xl text-base leading-relaxed text-cream/85 sm:text-lg">
                We find where enquiries stall, stock drifts, quoting slows, and teams retype the
                same work—then design practical improvements using clearer processes, software,
                integrations, and AI only where it truly fits.
              </p>
            </CalmFade>

            <CalmFade delay={0.36}>
              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/business-assessment"
                  className={cn(buttonVariants({ variant: "onDark", size: "lg" }))}
                >
                  Start Business Assessment
                </Link>
                <Link
                  href="/solutions"
                  className={cn(buttonVariants({ variant: "outlineOnDark", size: "lg" }))}
                >
                  Explore Solutions Lab
                </Link>
              </div>
            </CalmFade>
          </div>

          <div className="lg:col-span-4 lg:border-l lg:border-cream/20 lg:pl-8">
            <CalmFade delay={0.42}>
              <p className="font-serif text-2xl italic leading-snug text-pine">
                {siteConfig.tagline}
              </p>
              <dl className="mt-6 space-y-4 border-t border-cream/15 pt-5 text-sm">
                <div>
                  <dt className="font-medium text-cream">Diagnose before prescribing</dt>
                  <dd className="mt-0.5 text-cream/75">
                    No template pitch. Not every problem needs custom software or AI.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-cream">Demonstrate before selling</dt>
                  <dd className="mt-0.5 text-cream/75">
                    Bounded prototypes and honest status labels—never overstated claims.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-cream">Measure after implementing</dt>
                  <dd className="mt-0.5 text-cream/75">
                    Agreed baselines and practical adoption review with your team.
                  </dd>
                </div>
              </dl>
            </CalmFade>
          </div>
        </div>
      </section>

      {/* Problem areas — asymmetric editorial index */}
      <section className="border-b border-border bg-cream">
        <div className="mx-auto max-w-[1240px] px-5 py-18 md:px-10 md:py-24">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-pine-ink">What we look for</p>
              <h2 className="mt-3 font-serif text-3xl leading-[1.1] text-burgundy sm:text-4xl md:text-[2.75rem]">
                Recurring bottlenecks across real business functions.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm leading-relaxed text-muted-foreground lg:ml-auto lg:max-w-sm">
                Whether you run retail counters, vehicle sales, property, distribution, or a
                service team, operational friction follows recognizable patterns.
              </p>
              <Link
                href="/what-we-solve"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4 hover:text-burgundy-deep"
              >
                View all 10 problem areas
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid divide-y divide-border border-t border-b border-border md:grid-cols-2 md:divide-y-0">
            {featuredProblems.map((problem, idx) => (
              <Link
                key={problem.id}
                href={`/what-we-solve#${problem.slug}`}
                className={cn(
                  "group flex flex-col justify-between gap-4 py-8 transition-colors hover:bg-cream-deep/40 md:px-6",
                  idx % 2 === 0 ? "md:border-r md:border-border md:pl-0" : "md:pr-0",
                  idx >= 2 ? "md:border-t md:border-border" : "",
                )}
              >
                <div>
                  <span className="text-xs font-medium text-pine-ink">{problem.shortLabel}</span>
                  <h3 className="mt-2 font-serif text-2xl leading-snug text-burgundy group-hover:underline decoration-pine underline-offset-4">
                    {problem.title}
                  </h3>
                  <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-muted-foreground">
                    {problem.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground/80 group-hover:text-burgundy">
                  See symptoms &amp; approach
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Six-step operating method (genuine sequence -> numbered) */}
      <section className="border-b border-border bg-cream-deep/45">
        <div className="mx-auto max-w-[1240px] px-5 py-18 md:px-10 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-pine-ink">How engagements move</p>
              <h2 className="mt-3 font-serif text-3xl leading-[1.1] text-burgundy sm:text-4xl">
                Six disciplined steps from friction to reliable operations.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                You do not have to buy a large build on day one. Most engagements begin with a
                focused assessment, a short discovery call, and a bounded pilot when evidence
                justifies it.
              </p>
              <Link
                href="/how-we-work"
                className={cn(buttonVariants({ variant: "outline" }), "mt-7")}
              >
                Read how we work
              </Link>
            </div>

            <ol className="grid gap-px bg-border sm:grid-cols-2 lg:col-span-8">
              {METHOD_STEPS.map((step) => (
                <li key={step.number} className="bg-surface p-6 sm:p-7">
                  <span className="font-sans text-xs font-semibold tabular-nums text-pine-ink">
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl text-burgundy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Solutions Lab preview — honest status labels */}
      <section className="border-b border-border bg-cream">
        <div className="mx-auto max-w-[1240px] px-5 py-18 md:px-10 md:py-24">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-pine-ink">Solutions lab</p>
              <h2 className="mt-3 font-serif text-3xl leading-[1.1] text-burgundy sm:text-4xl">
                Explorations &amp; prototypes—labelled honestly.
              </h2>
            </div>
            <Link
              href="/solutions"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4 hover:text-burgundy-deep"
            >
              Browse Solutions Lab
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Every entry states whether it is a concept, prototype, internal tool, pilot, or live
            deployment. Sample studio concepts are clearly marked and never presented as client
            case studies.
          </p>

          <div className="mt-10 divide-y divide-border border-t border-b border-border">
            {featuredSolutions.map((solution) => (
              <Link
                key={solution.slug}
                href={`/solutions/${solution.slug}`}
                className="group grid gap-5 py-7 transition-colors hover:bg-cream-deep/35 md:grid-cols-12 md:items-center md:px-4"
              >
                <div className="md:col-span-3">
                  <ProjectStatusBadge status={solution.status} />
                  <p className="mt-2 text-xs text-muted-foreground">{solution.problemCategory}</p>
                </div>
                <div className="md:col-span-7">
                  <h3 className="font-serif text-2xl leading-snug text-burgundy group-hover:underline decoration-pine underline-offset-4">
                    {solution.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {solution.shortProblem}
                  </p>
                </div>
                <div className="flex md:col-span-2 md:justify-end">
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-burgundy">
                    Inspect
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Insights preview */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[1240px] px-5 py-18 md:px-10 md:py-24">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-medium text-pine-ink">Studio notes &amp; research</p>
              <h2 className="mt-3 font-serif text-3xl leading-[1.1] text-burgundy sm:text-4xl">
                Plain-language thinking on operations.
              </h2>
            </div>
            <Link
              href="/insights"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4 hover:text-burgundy-deep"
            >
              Read all insights
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {recentInsights.map((article) => (
              <article
                key={article.slug}
                className="flex flex-col justify-between border-t border-border-strong pt-5"
              >
                <div>
                  <p className="text-xs font-medium text-pine-ink">{article.category}</p>
                  <h3 className="mt-2.5 font-serif text-2xl leading-snug text-burgundy">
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
                  {formatUtcDate(article.publishedAt)} — {article.readingTime}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
