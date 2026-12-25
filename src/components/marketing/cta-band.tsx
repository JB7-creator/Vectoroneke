import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CtaBandProps {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function CtaBand({
  title = "Start with the friction slowing your business down today.",
  description = "Complete the short Business Assessment or send a direct message. You will receive a clear preliminary summary grounded strictly in what you share—followed by human review before any proposal is made.",
  primaryLabel = "Start Business Assessment",
  primaryHref = "/business-assessment",
  secondaryLabel = "Contact the studio",
  secondaryHref = "/contact",
}: CtaBandProps) {
  return (
    <section className="border-t border-border bg-cream-deep/65">
      <div className="mx-auto grid max-w-[1240px] items-center gap-8 px-5 py-16 md:px-10 md:py-22 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-serif text-3xl leading-[1.12] text-burgundy sm:text-4xl md:text-[2.75rem]">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
          <Link href={primaryHref} className={cn(buttonVariants({ variant: "default", size: "lg" }))}>
            {primaryLabel}
          </Link>
          <Link
            href={secondaryHref}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
