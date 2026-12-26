import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageIntro } from "@/components/marketing/page-intro";
import { SolutionsCatalog } from "@/components/marketing/solutions-catalog";
import { getPublishedSolutions } from "@/features/projects/repository";
import { PROJECT_STATUSES, STATUS_DESCRIPTIONS } from "@/features/projects/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Solutions Lab",
  description:
    "Explore Vector One concepts, prototypes, and workflow designs with honest implementation status labels.",
  alternates: { canonical: "/solutions" },
};

export default async function SolutionsPage() {
  const solutions = await getPublishedSolutions();
  return (
    <>
      <PageIntro
        label="Solutions lab"
        title="Working explorations, clearly separated from live client deployments."
        description="Every entry documents a real operational bottleneck, a proposed approach, explicit boundaries, and what is not yet implemented. Release 1 launches with clearly labelled studio concepts and one platform prototype."
      >
        <div className="grid gap-4 border-t border-cream/15 pt-6 sm:grid-cols-2 lg:grid-cols-5">
          {PROJECT_STATUSES.map((status) => (
            <div key={status}>
              <p className="text-xs font-semibold text-pine">{status}</p>
              <p className="mt-1 text-xs leading-relaxed text-cream/70">
                {STATUS_DESCRIPTIONS[status]}
              </p>
            </div>
          ))}
        </div>
      </PageIntro>

      <section className="bg-cream">
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-10 md:py-20">
          <SolutionsCatalog items={solutions} />
        </div>
      </section>

      <CtaBand
        title="See a workflow close to yours?"
        description="Never assume a concept fits your business as-is. Tell us how your team works today so we can validate what needs to change first."
      />
    </>
  );
}
