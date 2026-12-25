import * as React from "react";

interface PageIntroProps {
  label?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageIntro({ label, title, description, children }: PageIntroProps) {
  return (
    <section className="border-b border-border bg-cream-deep/45">
      <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-10 md:py-22">
        {label ? <p className="text-sm font-medium text-pine-ink">{label}</p> : null}
        <h1 className="mt-3 max-w-4xl font-serif text-4xl leading-[1.08] tracking-[-0.015em] text-burgundy sm:text-5xl md:text-6xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
