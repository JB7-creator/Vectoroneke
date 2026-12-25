import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Solutions", href: "/what-we-solve" },
  { label: "Projects", href: "/solutions" },
  { label: "How we work", href: "/how-we-work" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
] as const;

export function SiteFooter() {
  const currentYear = new Date().getUTCFullYear();

  return (
    <footer className="dark-band border-t border-cream/10 bg-[#0f0b0a] text-cream">
      <div className="mx-auto max-w-[1320px] px-5 py-12 md:px-10 md:py-14">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
            aria-label={`${siteConfig.name} home`}
          >
            <Image
              src="/brand/vector-one-compact-light.png"
              alt="Vector One — Business Growth & Technology"
              width={1159}
              height={282}
              unoptimized
              className="h-[36px] w-auto sm:h-[40px]"
            />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[13px] text-cream/75"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-cream hover:underline underline-offset-4"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={`mailto:${siteConfig.contact.email}`}
              aria-label={`Email ${siteConfig.contact.email}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream/18 text-cream/80 transition-colors hover:border-pine hover:text-pine"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={siteConfig.contact.phoneHref}
              aria-label={`Call ${siteConfig.contact.phoneDisplay}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream/18 text-cream/80 transition-colors hover:border-pine hover:text-pine"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={siteConfig.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Vector One on WhatsApp"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream/18 text-cream/80 transition-colors hover:border-pine hover:text-pine"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-9 flex flex-col justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/55 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-pine" aria-hidden="true" />
              {siteConfig.location}
            </span>
            <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-cream">
              {siteConfig.contact.email}
            </a>
            <a href={siteConfig.contact.phoneHref} className="hover:text-cream">
              {siteConfig.contact.phoneDisplay}
            </a>
          </div>
          <p>
            © {currentYear} {siteConfig.name}. {siteConfig.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
