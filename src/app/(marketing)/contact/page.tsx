import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageIntro } from "@/components/marketing/page-intro";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a conversation with Vector One in Nairobi, Kenya via form, email, phone, or WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageIntro
        label="Contact"
        title="Start a practical conversation with Vector One."
        description="Use the form below to request a discovery call or ask a question. If you already have a specific operational bottleneck in mind, the Business Assessment captures fuller context."
      />

      <section className="bg-cream">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <aside className="space-y-8 lg:col-span-5 lg:pl-8">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] border border-border bg-espresso">
                <Image
                  src="/images/hero-studio-desk.jpg"
                  alt="Vector One Nairobi studio desk with laptop, branded coffee mug, and notebooks"
                  fill
                  sizes="(max-width: 1024px) 50vw, 220px"
                  className="object-cover object-[75%_center]"
                />
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] border border-border bg-espresso">
                <Image
                  src="/images/studio-collaboration.jpg"
                  alt="Two colleagues collaborating over notes and coffee inside a sunlit studio"
                  fill
                  sizes="(max-width: 1024px) 50vw, 220px"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="border-t border-border-strong pt-5">
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine-ink">
                Direct channels
              </h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="font-medium text-burgundy underline underline-offset-4"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="font-medium text-burgundy underline underline-offset-4"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">WhatsApp</p>
                    <a
                      href={siteConfig.contact.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-burgundy underline underline-offset-4"
                    >
                      Message {siteConfig.contact.phoneDisplay}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-muted-foreground">Studio location</p>
                    <p className="font-medium text-foreground">{siteConfig.location}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="border-t border-border pt-5">
              <h2 className="font-serif text-xl text-burgundy">Prefer a structured diagnostic?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The Business Assessment takes roughly 3–4 minutes and gives you an immediate
                preliminary summary of risks and open questions.
              </p>
              <Link
                href="/business-assessment"
                className="mt-3 inline-block text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4"
              >
                Open Business Assessment
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
