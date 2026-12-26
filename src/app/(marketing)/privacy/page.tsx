import type { Metadata } from "next";
import { PageIntro } from "@/components/marketing/page-intro";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy & Data Handling",
  description:
    "Plain-language explanation of what information Vector One collects, how it is protected, and how to request correction or deletion.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageIntro
        label="Privacy & data handling"
        title="How Vector One handles your enquiry and assessment data."
        description="This notice explains what information this website collects today, why we collect it, and how you can ask us to correct or remove it. It is an operational summary—not formal legal advice—and should be reviewed periodically as services evolve."
      />

      <section className="bg-cream">
        <div className="mx-auto max-w-[820px] space-y-10 px-5 py-16 text-sm leading-relaxed text-foreground/90 md:px-10 md:py-22">
          <div>
            <h2 className="font-serif text-2xl text-burgundy">1. Information you choose to send</h2>
            <p className="mt-3">
              When you submit the Business Assessment or Contact form, we store the details you
              voluntarily provide: your name, optional business name, email address and/or phone
              number, sector, problem description, workflow context, desired outcomes, and consent
              preferences.
            </p>
            <p className="mt-2">
              Please do not submit passwords, payment details, national identity numbers, customer
              lists, or confidential contracts through public website forms.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-burgundy">2. Why we use this information</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
              <li>To review your enquiry or assessment and follow up using your chosen route.</li>
              <li>To generate a deterministic preliminary summary immediately after submission.</li>
              <li>To record internal follow-up status and notes inside our protected admin area.</li>
              <li>
                To send occasional studio updates only if you explicitly ticked the separate
                optional marketing consent box.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-burgundy">
              3. External services and AI processing
            </h2>
            <p className="mt-3">
              Submissions are stored in Supabase Postgres with Row Level Security restricting access
              to authorized Vector One administrators only. Public visitors and unprivileged
              accounts cannot read enquiries or assessment answers.
            </p>
            <p className="mt-2">
              In Release 1, assessment summaries are generated deterministically on our server. Your
              business assessment answers are <strong>not</strong> sent to any external AI provider
              by default. If optional AI-assisted summary enrichment is explicitly enabled by an
              operator in the future after vendor privacy review, identifying fields (your name,
              business name, email, and phone) are stripped first and only operational context is
              shared. If email notifications are configured, only basic notification details are
              forwarded to alert our team to review the full record in the protected admin inbox.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl text-burgundy">
              4. Access, correction, and deletion requests
            </h2>
            <p className="mt-3">
              You may request a copy, correction, or permanent deletion of your submitted enquiry or
              assessment at any time by contacting us directly at{" "}
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="font-medium text-burgundy underline underline-offset-4"
              >
                {siteConfig.contact.email}
              </a>{" "}
              or{" "}
              <a
                href={siteConfig.contact.phoneHref}
                className="font-medium text-burgundy underline underline-offset-4"
              >
                {siteConfig.contact.phoneDisplay}
              </a>
              . We retain enquiries only as long as reasonably needed for active follow-up, project
              scoping, or legal record-keeping.
            </p>
          </div>

          <div className="border-t border-border pt-6 text-xs text-muted-foreground">
            <p>
              <strong>Operator:</strong> {siteConfig.name} ({siteConfig.location}) —{" "}
              {siteConfig.contact.email}
            </p>
            <p className="mt-1">Last updated: 26 December 2026</p>
          </div>
        </div>
      </section>
    </>
  );
}
