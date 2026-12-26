export const siteConfig = {
  name: "Vector One",
  descriptor: "Business Growth & Technology Studio",
  tagline: "Discover. Engineer. Grow.",
  operatingPrinciple:
    "Diagnose before prescribing. Demonstrate before selling. Measure after implementing.",
  positioning:
    "Vector One finds expensive, overlooked workflow and operational problems in real businesses, then designs and implements practical improvements.",
  location: "Nairobi, Kenya",
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "vectoroneke@gmail.com",
    phoneDisplay: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+254716356483",
    phoneHref: `tel:${(process.env.NEXT_PUBLIC_CONTACT_PHONE || "+254716356483").replace(/\s+/g, "")}`,
    whatsappDigits: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "254716356483").replace(/\D/g, ""),
    get whatsappHref() {
      return `https://wa.me/${this.whatsappDigits}?text=${encodeURIComponent(
        "Hello Vector One, I would like to discuss an operational challenge in my business.",
      )}`;
    },
  },
  navItems: [
    { label: "What we solve", href: "/what-we-solve" },
    { label: "Solutions lab", href: "/solutions" },
    { label: "How we work", href: "/how-we-work" },
    { label: "Insights", href: "/insights" },
    { label: "About", href: "/about" },
  ] as const,
} as const;

function normalizeOrigin(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;

  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.startsWith("localhost") || trimmed.startsWith("127.0.0.1")
      ? `http://${trimmed}`
      : `https://${trimmed}`;

  try {
    const parsed = new URL(withScheme);
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical public origin safely across local dev, Vercel Preview,
 * Vercel Production (before custom domain is attached), and custom production domains.
 */
export function getSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  const isVercelProd = process.env.VERCEL_ENV === "production";

  // Ignore localhost SITE_URL when deployed on Vercel so canonicals/sitemaps never point to localhost.
  if (explicit) {
    const normalized = normalizeOrigin(explicit);
    const isLocal = normalized?.includes("localhost") || normalized?.includes("127.0.0.1");
    if (normalized && (!process.env.VERCEL || !isLocal)) {
      return normalized;
    }
  }

  if (isVercelProd && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    const prod = normalizeOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
    if (prod) return prod;
  }

  if (process.env.VERCEL_URL) {
    const preview = normalizeOrigin(process.env.VERCEL_URL);
    if (preview) return preview;
  }

  return "http://localhost:3000";
}

export function isCustomProductionDomainSet(): boolean {
  const url = getSiteUrl();
  return !url.includes("localhost") && !url.includes("127.0.0.1") && !url.endsWith(".vercel.app");
}
