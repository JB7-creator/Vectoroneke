import * as React from "react";
import { FilmGrainOverlay } from "@/components/motion/editorial-reveal";

interface PageIntroProps {
  label?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageIntro({ label, title, description, children }: PageIntroProps) {
  return (
    <section className="dark-band relative overflow-hidden border-b border-cream/10 bg-espresso text-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(75,14,30,0.45),transparent_62%)]"
      />
      <FilmGrainOverlay opacity={0.22} />
      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-32 pb-16 md:px-10 md:pt-36 md:pb-22">
        {label ? (
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-pine uppercase">
            <span>{label}</span>
            <span className="h-px w-10 bg-pine/55" aria-hidden="true" />
          </p>
        ) : null}
        <h1 className="mt-4 max-w-4xl font-serif text-4xl leading-[1.06] tracking-[-0.015em] text-cream sm:text-5xl md:text-[3.75rem]">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/75 sm:text-lg">
          {description}
        </p>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
