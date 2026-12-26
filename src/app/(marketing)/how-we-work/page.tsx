import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageIntro } from "@/components/marketing/page-intro";

export const metadata: Metadata = {
  title: "How We Work",
  description:
    "Vector One's six-stage engagement method: Discover, Diagnose, Design, Pilot, Implement, and Improve.",
  alternates: { canonical: "/how-we-work" },
};

const STAGES = [
  {
    number: "01",
    title: "Discover",
    summary: "Understand the business, users, tools, and day-to-day constraints.",
    details:
      "We begin by listening to the people who live with the workflow—owners, managers, and frontline staff—so we understand how enquiries, orders, approvals, or reports actually happen on a busy day.",
    output: "Plain-language workflow notes and agreed list of open questions.",
  },
  {
    number: "02",
    title: "Diagnose",
    summary: "Identify the real cause and prioritize what is worth fixing first.",
    details:
      "Surface symptoms often hide simpler root causes. We distinguish verified facts from assumptions and rank friction by frequency, risk, and how practical it is to test an improvement.",
    output: "Clear problem statement, likely consequences, and prioritized next focus.",
  },
  {
    number: "03",
    title: "Design",
    summary: "Compare solution options and define a realistic target.",
    details:
      "We explicitly consider non-software options first—process rules, clearer handoffs, spreadsheet fixes, or settings inside tools you already own—alongside custom software, integrations, or targeted AI.",
    output: "Recommended approach, boundaries, and agreed baseline to compare against.",
  },
  {
    number: "04",
    title: "Pilot",
    summary: "Demonstrate the improvement on a bounded, low-risk scope.",
    details:
      "Rather than launching a disruptive company-wide overhaul, we test the approach on one team, branch, or workflow. That reveals edge cases early and confirms staff adoption before scaling.",
    output: "Working pilot or prototype evaluated against real daily scenarios.",
  },
  {
    number: "05",
    title: "Implement",
    summary: "Deliver the agreed process or technology cleanly.",
    details:
      "Once the pilot proves fit, we harden permissions, validation, documentation, and handoff training so your team can run the workflow confidently without relying on guesswork.",
    output: "Deployed process or system, practical guide, and clear ownership.",
  },
  {
    number: "06",
    title: "Improve",
    summary: "Review adoption, evidence, and worthwhile next refinements.",
    details:
      "After real use, we revisit what actually changed—what saved effort, what still gets bypassed, and whether additional integration or automation is now justified.",
    output: "Honest post-launch review and recommended next priorities (if any).",
  },
] as const;

export default function HowWeWorkPage() {
  return (
    <>
      <PageIntro
        label="How we work"
        title="A calm, evidence-first sequence before committing to any build."
        description="Some problems are solved without custom software or AI. Our method keeps technology proportional to the problem and makes every next step easy to evaluate."
      />

      <section className="bg-cream">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-10 md:py-22">
          <div className="mb-14 grid gap-6 md:grid-cols-2">
            <figure>
              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[12px] border border-border bg-espresso">
                <Image
                  src="/images/studio-collaboration.jpg"
                  alt="Two business colleagues discussing operational notes with a laptop and coffee cups"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-xs text-muted-foreground">
                Stages 01–02 (Discover &amp; Diagnose): listen to the people living with the
                workflow first.
              </figcaption>
            </figure>
            <figure>
              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[12px] border border-border bg-espresso">
                <Image
                  src="/images/operations-whiteboard.jpg"
                  alt="Modern timber conference room with a laptop, linen notebooks, and process cards on the wall"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-xs text-muted-foreground">
                Stages 03–06 (Design, Pilot, Implement &amp; Improve): test bounded improvements
                before scaling.
              </figcaption>
            </figure>
          </div>

          <ol className="divide-y divide-border border-t border-b border-border">
            {STAGES.map((stage) => (
              <li key={stage.number} className="grid gap-6 py-10 lg:grid-cols-12">
                <div className="flex items-baseline gap-4 lg:col-span-4">
                  <span className="font-sans text-sm font-semibold tabular-nums text-pine-ink">
                    {stage.number}
                  </span>
                  <h2 className="font-serif text-3xl text-burgundy">{stage.title}</h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-base font-medium text-foreground">{stage.summary}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {stage.details}
                  </p>
                </div>
                <div className="lg:col-span-3 lg:border-l lg:border-border lg:pl-6">
                  <p className="text-xs font-semibold text-pine-ink">What you leave with</p>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/85">{stage.output}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-16 grid gap-10 border-t border-border pt-14 md:grid-cols-2">
            <div>
              <h2 className="font-serif text-2xl text-burgundy">
                What happens after you submit an assessment
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                You immediately receive a preliminary summary based solely on your submitted
                answers, flagging missing details that matter before scoping. Our team reviews the
                submission directly and follows up using your preferred contact route to clarify
                context—never with an automated sales pitch.
              </p>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-burgundy">
                What is helpful for a first conversation
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                One recent real example of where a workflow slowed down, which tools or spreadsheets
                are involved today, and who handles the handoffs. Please never share passwords,
                payment details, national ID numbers, or confidential customer lists in the initial
                assessment form.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
