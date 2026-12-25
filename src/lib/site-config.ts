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

export function getSiteUrl(): string {
  const raw = process.env.SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
