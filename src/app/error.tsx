"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] Unhandled error boundary digest:", error.digest ?? "none");
  }, [error]);

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[75vh] max-w-[1240px] flex-col items-start justify-center px-6 py-24 md:px-10"
    >
      <p className="text-sm font-medium text-status-danger-fg">Unexpected error</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight text-burgundy md:text-5xl">
        Something interrupted this view.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
        Try reloading this section. If the problem continues, email us at{" "}
        <a href="mailto:vectoroneke@gmail.com" className="underline underline-offset-4">
          vectoroneke@gmail.com
        </a>
        .
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className={cn(buttonVariants({ variant: "default" }))}
        >
          Try again
        </button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Return home
        </Link>
      </div>
    </main>
  );
}
