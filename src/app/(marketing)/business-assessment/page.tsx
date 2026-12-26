import type { Metadata } from "next";
import Image from "next/image";
import { AssessmentWizard } from "@/components/assessment/assessment-wizard";
import { PageIntro } from "@/components/marketing/page-intro";

export const metadata: Metadata = {
  title: "Business Assessment",
  description:
    "A short guided assessment to describe an operational bottleneck and receive a preliminary, human-reviewed summary.",
  alternates: { canonical: "/business-assessment" },
};

export default async function BusinessAssessmentPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const { area } = await searchParams;

  return (
    <>
      <PageIntro
        label="Business assessment"
        title="Describe one bottleneck. Get a clear preliminary read."
        description="This is a structured diagnostic intake—not a chatbot or guaranteed financial audit. Your answers stay private to Vector One and generate a preliminary summary immediately after submission."
      />

      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AssessmentWizard initialArea={area} />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] border border-border bg-espresso">
                <Image
                  src="/images/assessment-portrait.jpg"
                  alt="Business leader portrait inside a modern sunlit studio"
                  fill
                  sizes="(max-width: 1024px) 50vw, 180px"
                  className="object-cover object-top"
                />
              </div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] border border-border bg-espresso">
                <Image
                  src="/images/workflow-review.jpg"
                  alt="Open burgundy notebook sketches beside a laptop and coffee cup on a sunlit desk"
                  fill
                  sizes="(max-width: 1024px) 50vw, 180px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="border-t border-border-strong pt-5">
              <h2 className="text-xs font-semibold tracking-[0.06em] text-burgundy">
                What you receive
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                <li>— A restatement of the operational issue in plain language.</li>
                <li>— Potential risks framed as hypotheses to verify, not promises.</li>
                <li>— Missing details that matter before proposing software or process changes.</li>
                <li>— A suggested first discovery step.</li>
              </ul>
            </div>

            <div className="border-t border-border pt-5">
              <h2 className="text-xs font-semibold tracking-[0.06em] text-burgundy">
                Privacy &amp; boundaries
              </h2>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                Do not enter passwords, payment details, national identity numbers, confidential
                contracts, or customer lists. Summaries are produced deterministically on our server
                without sending your answers to external AI models.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
