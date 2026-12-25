import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[75vh] max-w-[1240px] flex-col items-start justify-center px-6 py-24 md:px-10"
    >
      <p className="text-sm font-medium text-pine-ink">404 — Page not found</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight text-burgundy md:text-6xl">
        We could not find that page.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
        The link may be outdated or the page may have moved. Head back to the overview or start a
        short business assessment directly.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={cn(buttonVariants({ variant: "default" }))}>
          Return home
        </Link>
        <Link href="/business-assessment" className={cn(buttonVariants({ variant: "outline" }))}>
          Start assessment
        </Link>
      </div>
    </main>
  );
}
