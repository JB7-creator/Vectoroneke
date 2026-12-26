import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CtaBand } from "@/components/marketing/cta-band";
import { getPublishedInsightBySlug } from "@/features/insights/repository";
import { getPublishedSolutionBySlug } from "@/features/projects/repository";
import { formatUtcDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedInsightBySlug(slug);
  if (!article) return { title: "Insight not found" };

  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/insights/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      publishedTime: article.publishedAt,
      authors: [article.author],
    },
  };
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedInsightBySlug(slug);
  if (!article) {
    notFound();
  }

  const relatedSolution = article.relatedSolutionSlug
    ? await getPublishedSolutionBySlug(article.relatedSolutionSlug)
    : null;

  return (
    <>
      <article className="bg-cream">
        <header className="dark-band border-b border-cream/10 bg-espresso text-cream">
          <div className="mx-auto max-w-[820px] px-5 pt-32 pb-14 md:px-10 md:pt-36 md:pb-20">
            <Link
              href="/insights"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-cream/80 hover:text-cream hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4 text-pine" aria-hidden="true" />
              All insights
            </Link>

            <p className="mt-7 text-xs font-semibold tracking-[0.12em] text-pine uppercase">
              {article.category}
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.08] text-cream sm:text-5xl">
              {article.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-cream/78 sm:text-lg">
              {article.summary}
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-cream/15 pt-4 text-xs text-cream/65">
              <span>
                <strong className="font-medium text-cream">{article.author}</strong> —{" "}
                {article.authorRole}
              </span>
              <span>Published {formatUtcDate(article.publishedAt)}</span>
              {article.updatedAt ? <span>Updated {formatUtcDate(article.updatedAt)}</span> : null}
              <span>{article.readingTime}</span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[820px] space-y-10 px-5 py-14 md:px-10 md:py-18">
          <figure>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-border bg-espresso">
              <Image
                src={article.imageSrc}
                alt={article.imageAlt}
                fill
                priority
                sizes="(max-width: 820px) 100vw, 740px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs text-muted-foreground">
              Illustrative studio photography accompanying this note.
            </figcaption>
          </figure>

          {article.content.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-2xl text-burgundy sm:text-3xl">{section.heading}</h2>
              <div className="mt-3 space-y-4 text-base leading-relaxed text-foreground/90">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.bullets ? (
                <ul className="mt-4 space-y-2.5 text-base leading-relaxed text-foreground/90">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2.5">
                      <span aria-hidden="true" className="text-pine-ink">
                        —
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <aside className="rounded-[6px] border border-border bg-surface p-5 text-xs leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">Editorial note: </strong>
            {article.editorialNote}
          </aside>

          {relatedSolution ? (
            <div className="grid gap-5 border-t border-border pt-8 sm:grid-cols-12 sm:items-center">
              {relatedSolution.imageSrc ? (
                <Link
                  href={`/solutions/${relatedSolution.slug}`}
                  className="group relative block aspect-[3/2] w-full overflow-hidden rounded-[10px] border border-border bg-espresso sm:col-span-4"
                >
                  <Image
                    src={relatedSolution.imageSrc}
                    alt={relatedSolution.imageAlt ?? relatedSolution.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 240px"
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </Link>
              ) : null}
              <div className={relatedSolution.imageSrc ? "sm:col-span-8" : "sm:col-span-12"}>
                <p className="text-xs font-medium text-pine-ink">Related Solutions Lab entry</p>
                <Link
                  href={`/solutions/${relatedSolution.slug}`}
                  className="mt-2 inline-block font-serif text-2xl text-burgundy underline decoration-pine decoration-2 underline-offset-4 hover:text-burgundy-deep"
                >
                  {relatedSolution.title}
                </Link>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {relatedSolution.shortProblem}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </article>

      <CtaBand />
    </>
  );
}
