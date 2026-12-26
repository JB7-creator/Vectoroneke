import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageIntro } from "@/components/marketing/page-intro";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description:
    "How Vector One approaches business growth and operational improvement from Nairobi, Kenya.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageIntro
        label="About Vector One"
        title="A business growth and technology studio built around practical diagnosis."
        description="Based in Nairobi, Kenya, Vector One studies how real businesses operate, identifies avoidable friction, and builds grounded improvements across processes, software, integrations, and carefully applied AI."
      />

      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-16 md:px-10 md:py-22 lg:grid-cols-12">
          <div className="space-y-6 text-base leading-relaxed text-foreground/90 lg:col-span-7">
            <h2 className="font-serif text-3xl text-burgundy">Why we work this way</h2>
            <p>
              Too many technology projects start with a tool—a new dashboard, a generic CRM, or an
              AI chatbot—before anyone has clearly traced the real bottleneck. When the underlying
              workflow stays messy, new software only adds subscriptions and frustration.
            </p>
            <p>
              Vector One takes the opposite sequence. We sit with how enquiries actually arrive,
              how quotes get prepared, how stock moves, and where work waits for someone&apos;s
              approval. Sometimes the honest recommendation is a simpler checklist or better use of
              a tool you already pay for. When custom software, integrations, or AI genuinely fit,
              we demonstrate a bounded version before recommending a larger rollout.
            </p>
            <p>
              We work across sectors rather than locking ourselves into a single industry. Retail,
              hardware, vehicle sales, property, distribution, and service teams all look
              different on the surface—yet the patterns behind missed follow-ups, duplicated entry,
              and slow reporting repeat everywhere.
            </p>
            <figure className="pt-2">
              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[12px] border border-border bg-espresso">
                <Image
                  src="/images/studio-collaboration.jpg"
                  alt="Two East African colleagues reviewing operational workflow notes together over coffee and a laptop in a sunlit Nairobi studio"
                  fill
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 text-xs text-muted-foreground">
                Illustrative studio photography — we trace real daily workflows alongside owners
                and frontline teams before proposing tools.
              </figcaption>
            </figure>
          </div>

          <aside className="space-y-8 border-t border-border-strong pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-border lg:pt-0 lg:pl-10">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-espresso">
              <Image
                src="/images/studio-architecture.jpg"
                alt="Modern glass and timber architectural studio exterior surrounded by pine trees"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine-ink">
                Operating principles
              </h2>
              <ul className="mt-4 space-y-5 text-sm leading-relaxed text-muted-foreground">
                <li>
                  <strong className="block font-medium text-burgundy">
                    Diagnose before prescribing
                  </strong>
                  Clarify ownership, frequency, and root causes before choosing a technical stack.
                </li>
                <li>
                  <strong className="block font-medium text-burgundy">
                    Demonstrate before selling
                  </strong>
                  Label concepts and prototypes honestly. Prove fit on a small scope before asking
                  for full commitment.
                </li>
                <li>
                  <strong className="block font-medium text-burgundy">
                    Measure after implementing
                  </strong>
                  Distinguish observed facts from assumptions and track real adoption after launch.
                </li>
              </ul>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine-ink">
                Studio details
              </h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="font-medium text-foreground">{siteConfig.location}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="font-medium text-burgundy underline underline-offset-4"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Phone / WhatsApp</dt>
                  <dd>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="font-medium text-burgundy underline underline-offset-4"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </dl>
              <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                We intentionally publish no invented client counts, testimonials, or unverified
                savings percentages. Work appears publicly only when approved and honestly
                labelled.
              </p>
              <Link
                href="/solutions"
                className="mt-4 inline-block text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4"
              >
                Explore the Solutions Lab
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
