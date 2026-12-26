import Image from "next/image";
import { RollingLinkButton } from "@/components/motion/editorial-reveal";

interface CtaBandProps {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function CtaBand({
  title = "Let's Build Something That Moves Your Business Forward.",
  description = "Start a structured assessment, explore our Solutions Lab, or talk directly with our Nairobi studio.",
  primaryLabel = "Contact Us",
  primaryHref = "/contact",
}: CtaBandProps) {
  return (
    <section className="dark-band relative overflow-hidden bg-espresso text-cream md:min-h-[260px]">
      <Image
        src="/images/cta-studio-wall.jpg"
        alt="Evening view of a calm fluted-timber studio wall lit by a warm sconce beside a potted pine and olive planter"
        fill
        sizes="100vw"
        className="object-cover object-[center_52%]"
      />
      {/* Subtle natural directional darkening on the left for text legibility — zero harsh white fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(95deg,rgba(20,16,15,0.78)_0%,rgba(20,16,15,0.52)_52%,rgba(20,16,15,0.18)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-cream/12"
      />

      <div className="relative z-10 mx-auto flex min-h-[230px] max-w-[1320px] flex-col items-start justify-between gap-7 px-5 py-16 md:min-h-[260px] md:flex-row md:items-center md:px-10 md:py-18">
        <div className="max-w-2xl">
          <h2 className="text-[1.95rem] font-semibold leading-[1.15] tracking-[-0.02em] text-cream sm:text-[2.45rem]">
            {title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-cream/85 sm:text-[15px]">
            {description}
          </p>
        </div>

        <RollingLinkButton
          href={primaryHref}
          label={primaryLabel}
          variant="cream"
          className="shrink-0 px-8"
        />
      </div>
    </section>
  );
}
