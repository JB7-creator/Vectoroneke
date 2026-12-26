import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CtaBand } from "@/components/marketing/cta-band";
import { buttonVariants } from "@/components/ui/button";
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { getSolutionBySlug, SOLUTIONS } from "@/features/projects/data";
import { STATUS_DESCRIPTIONS } from "@/features/projects/types";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return SOLUTIONS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) {
    return { title: "Solution not found" };
  }
  return {
    title: solution.title,
    description: solution.shortProblem,
    alternates: { canonical: `/solutions/${solution.slug}` },
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) {
    notFound();
  }

  return (
    <>
      <section className="dark-band relative overflow-hidden border-b border-cream/10 bg-espresso text-cream">
        {solution.imageSrc ? (
          <Image
            src={solution.imageSrc}
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-28"
          />
        ) : null}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso via-espresso/85 to-espresso/75"
        />
        <div className="relative z-10 mx-auto max-w-[1240px] px-5 pt-32 pb-14 md:px-10 md:pt-36 md:pb-20">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cream/85 hover:text-cream hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4 text-pine" aria-hidden="true" />
            Back to Solutions Lab
          </Link>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ProjectStatusBadge status={solution.status} />
            <span className="text-xs font-medium text-pine">{solution.problemCategory}</span>
            <span className="text-xs text-cream/70">{solution.solutionType}</span>
          </div>

          <h1 className="mt-4 max-w-4xl font-serif text-4xl leading-[1.08] text-cream sm:text-5xl">
            {solution.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream/80 sm:text-lg">
            {solution.summary}
          </p>

          <div className="mt-7 rounded-[10px] border border-cream/15 bg-espresso-card/85 p-4 text-sm text-cream/90 backdrop-blur-sm">
            <p>
              <strong className="font-semibold text-pine">Honest status note: </strong>
              {STATUS_DESCRIPTIONS[solution.status]} {solution.statusNote}
            </p>
            <p className="mt-1.5 text-xs text-cream/65">{solution.sampleDataLabel}</p>
          </div>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {solution.imageSrc ? (
              <figure>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-border bg-espresso">
                  <Image
                    src={solution.imageSrc}
                    alt={solution.imageAlt ?? solution.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 65vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2 text-xs text-muted-foreground">
                  {solution.sampleDataLabel}
                </figcaption>
              </figure>
            ) : null}

            <div>
              <h2 className="font-serif text-3xl text-burgundy">Problem being explored</h2>
              <p className="mt-3 text-base leading-relaxed text-foreground/90">
                {solution.shortProblem}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                <strong className="font-medium text-foreground">Who experiences it: </strong>
                {solution.whoExperiencesIt}
              </p>
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="font-serif text-2xl text-burgundy">Existing situation</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {solution.existingSituation}
              </p>
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="font-serif text-2xl text-burgundy">Proposed approach</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-foreground/90">
                {solution.proposedApproach.map((step) => (
                  <li key={step} className="flex gap-2.5">
                    <span aria-hidden="true" className="text-pine-ink">
                      —
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
              <div>
                <h2 className="text-xs font-semibold tracking-[0.05em] text-burgundy">
                  Features &amp; boundaries
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                  {solution.boundaries.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-xs font-semibold tracking-[0.05em] text-burgundy">
                  Not yet implemented
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                  {solution.notYetImplemented.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-border pt-8">
              <h2 className="font-serif text-2xl text-burgundy">
                What a real business must validate first
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-foreground/90">
                {solution.validationChecklist.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="text-pine-ink">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-7 lg:col-span-4 lg:border-l lg:border-border lg:pl-8">
            <div>
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine-ink">
                Typical context
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {solution.intendedContext}
              </p>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine-ink">
                Tools / building blocks
              </h2>
              <ul className="mt-3 space-y-1.5 text-sm text-foreground/85">
                {solution.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                Secondary to the operational problem—stack choices stay flexible to your existing
                setup.
              </p>
            </div>

            <div className="space-y-3 border-t border-border pt-6">
              <Link
                href="/business-assessment"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
              >
                Assess your workflow
              </Link>
              <Link
                href={`/what-we-solve#${solution.problemAreaSlug}`}
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Related problem area
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
