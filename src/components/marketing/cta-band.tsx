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
    <section className="dark-band relative overflow-hidden bg-burgundy-deep text-cream md:min-h-[240px]">
      <Image
        src="/images/cta-pine-botanical.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[center_42%] brightness-[1.18] contrast-[1.08] saturate-[1.35]"
      />
      {/* Keep edge botanical leaves crisp & vivid; gently deepen only the center band behind text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_95%_at_50%_50%,rgba(52,8,20,0.44)_0%,rgba(52,8,20,0.08)_68%,rgba(52,8,20,0)_100%)]"
      />

      <div className="relative z-10 mx-auto flex min-h-[210px] max-w-[1320px] flex-col items-start justify-between gap-7 px-5 py-14 md:min-h-[240px] md:flex-row md:items-center md:px-10 md:py-16">
        <div className="max-w-2xl">
          <h2 className="text-[1.95rem] font-semibold leading-[1.15] tracking-[-0.02em] text-cream sm:text-[2.45rem]">
            {title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-cream/82 sm:text-[15px]">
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
