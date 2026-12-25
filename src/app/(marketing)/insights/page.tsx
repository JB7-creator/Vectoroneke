import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageIntro } from "@/components/marketing/page-intro";
import { INSIGHTS } from "@/features/insights/data";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Practical notes from Vector One on business operations, follow-up workflows, software decisions, and grounded automation.",
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  return (
    <>
      <PageIntro
        label="Insights & research"
        title="Practical breakdowns from observing how businesses work."
        description="Opinions are labelled as studio judgment. Facts and external figures are included only when verified and sourced—never invented."
      />

      <section className="bg-cream">
        <div className="mx-auto max-w-[1240px] divide-y divide-border px-5 py-12 md:px-10 md:py-16">
          {INSIGHTS.map((article) => (
            <article key={article.slug} className="grid gap-6 py-10 lg:grid-cols-12">
              <div className="text-xs text-muted-foreground lg:col-span-3">
                <p className="font-medium text-pine-ink">{article.category}</p>
                <p className="mt-2">{formatUtcDate(article.publishedAt)}</p>
                <p className="mt-1">{article.readingTime}</p>
              </div>
              <div className="lg:col-span-7">
                <h2 className="font-serif text-3xl leading-snug text-burgundy">
                  <Link
                    href={`/insights/${article.slug}`}
                    className="hover:underline decoration-pine underline-offset-4"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {article.summary}
                </p>
                <p className="mt-3 text-xs text-muted-foreground">
                  By {article.author} — {article.authorRole}
                </p>
              </div>
              <div className="flex items-start lg:col-span-2 lg:justify-end">
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4"
                >
                  Read note
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
