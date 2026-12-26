import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageIntro } from "@/components/marketing/page-intro";
import { PROBLEM_AREAS } from "@/features/problems/data";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SECTION_VISUALS: Record<
  string,
  { src: string; alt: string; caption: string }
> = {
  "lead-capture": {
    src: "/images/workflow-review.jpg",
    alt: "Walnut desk with open burgundy notebook sketches, laptop, coffee mug, and pen in afternoon daylight",
    caption: "Mapping enquiries, quotes, and handoffs clearly before choosing software.",
  },
  "inventory-visibility": {
    src: "/images/solution-retail-inventory.jpg",
    alt: "Organized warm-lit retail distribution warehouse shelving aisle",
    caption: "Clean stock routines prevent surprises at the counter and unnecessary ERP spend.",
  },
  "staff-handoffs": {
    src: "/images/operations-whiteboard.jpg",
    alt: "Timber studio strategy room with notebooks, closed laptop, and process notes on a calm cream wall",
    caption: "Visible approval limits and handoff checklists free owners from constant routing.",
  },
};

export const metadata: Metadata = {
  title: "What We Solve",
  description:
    "Ten operational problem categories where process clarity, integrations, software, or targeted automation can reduce friction.",
  alternates: { canonical: "/what-we-solve" },
};

export default function WhatWeSolvePage() {
  return (
    <>
      <PageIntro
        label="What we solve"
        title="Practical operational problems—explained in plain business language."
        description="Not every business experiences every problem below. Use these categories to recognize where time, enquiries, or clarity are slipping—and remember that the right fix may be a simpler process rather than new software."
      >
        <div className="flex flex-wrap gap-2">
          {PROBLEM_AREAS.map((area) => (
            <a
              key={area.id}
              href={`#${area.slug}`}
              className="rounded-full border border-cream/25 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-cream/90 backdrop-blur-sm transition-colors hover:border-pine hover:bg-pine/20 hover:text-cream"
            >
              {area.shortLabel}
            </a>
          ))}
        </div>
      </PageIntro>

      <section className="bg-cream">
        <div className="mx-auto max-w-[1240px] divide-y divide-border px-5 md:px-10">
          {PROBLEM_AREAS.map((area) => (
            <article
              key={area.id}
              id={area.slug}
              className="scroll-mt-24 grid gap-8 py-14 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-pine-ink">{area.shortLabel}</p>
                <h2 className="mt-2 font-serif text-3xl leading-tight text-burgundy">
                  {area.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-foreground/90">{area.symptom}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  <strong className="font-medium text-foreground">Why it matters: </strong>
                  {area.whyItMatters}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/business-assessment?area=${encodeURIComponent(area.id)}`}
                    className={cn(buttonVariants({ variant: "default", size: "sm" }))}
                  >
                    Assess this area
                  </Link>
                  {area.relatedSolutionSlug ? (
                    <Link
                      href={`/solutions/${area.relatedSolutionSlug}`}
                      className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-burgundy underline decoration-pine underline-offset-4"
                    >
                      Related concept
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7 lg:pl-8">
                <div className="border-t border-border-strong pt-4">
                  <h3 className="text-xs font-semibold tracking-[0.05em] text-burgundy">
                    What to investigate first
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                    {area.whatToInvestigate.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span aria-hidden="true" className="text-pine-ink">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-border-strong pt-4">
                  <h3 className="text-xs font-semibold tracking-[0.05em] text-burgundy">
                    Possible solution types
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                    {area.potentialSolutions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span aria-hidden="true" className="text-pine-ink">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {SECTION_VISUALS[area.id] ? (
                <figure className="lg:col-span-12">
                  <div className="relative aspect-[21/9] w-full overflow-hidden rounded-[12px] border border-border bg-espresso sm:aspect-[24/9]">
                    <Image
                      src={SECTION_VISUALS[area.id]!.src}
                      alt={SECTION_VISUALS[area.id]!.alt}
                      fill
                      sizes="(max-width: 1240px) 100vw, 1160px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 text-xs text-muted-foreground">
                    {SECTION_VISUALS[area.id]!.caption}
                  </figcaption>
                </figure>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
