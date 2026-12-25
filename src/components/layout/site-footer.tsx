import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  const currentYear = new Date().getUTCFullYear();

  return (
    <footer className="dark-band border-t border-burgundy-soft bg-burgundy text-cream">
      <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-10 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-block rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
              aria-label={`${siteConfig.name} home`}
            >
              <Image
                src="/brand/vector-one-lockup-dark.svg"
                alt="Vector One — Business Growth & Technology Studio"
                width={310}
                height={72}
                className="h-auto w-[260px] sm:w-[300px]"
              />
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/85">
              {siteConfig.positioning}
            </p>
            <p className="mt-4 font-serif text-lg italic text-pine">{siteConfig.tagline}</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-4">
            <div>
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine">Explore</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/what-we-solve" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    What we solve
                  </Link>
                </li>
                <li>
                  <Link href="/solutions" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    Solutions lab
                  </Link>
                </li>
                <li>
                  <Link href="/how-we-work" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    How we work
                  </Link>
                </li>
                <li>
                  <Link href="/insights" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    Insights
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    About
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-[0.06em] text-pine">Get started</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/business-assessment"
                    className="text-cream/85 hover:text-cream hover:underline underline-offset-4"
                  >
                    Business assessment
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    Contact us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                    Privacy &amp; data handling
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold tracking-[0.06em] text-pine">Direct contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-cream/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
                <span>{siteConfig.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="break-all hover:text-cream hover:underline underline-offset-4"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
                <a
                  href={siteConfig.contact.phoneHref}
                  className="hover:text-cream hover:underline underline-offset-4"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
                <a
                  href={siteConfig.contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cream hover:underline underline-offset-4"
                >
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-4 border-t border-cream/15 pt-6 text-xs text-cream/75 sm:flex-row sm:items-center">
          <p>
            © {currentYear} {siteConfig.name}. {siteConfig.descriptor}.
          </p>
          <p>{siteConfig.operatingPrinciple}</p>
        </div>
      </div>
    </footer>
  );
}
