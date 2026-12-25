"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-18 max-w-[1240px] items-center justify-between gap-6 px-5 md:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-[4px] py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-burgundy"
          aria-label={`${siteConfig.name} home`}
        >
          <Image
            src="/brand/vector-one-symbol.svg"
            alt=""
            width={34}
            height={34}
            priority
            className="h-8 w-8 shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-[0.06em] text-burgundy">
              VECTOR <span className="text-pine-ink">ONE</span>
            </span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.08em] text-muted-foreground sm:block">
              Business Growth &amp; Tech Studio
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {siteConfig.navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-burgundy",
                  isActive
                    ? "text-burgundy underline decoration-pine decoration-2 underline-offset-8"
                    : "text-foreground/80",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/contact"
            className="px-2 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:text-burgundy"
          >
            Contact
          </Link>
          <Link
            href="/business-assessment"
            className={cn(buttonVariants({ variant: "default", size: "sm" }), "h-10 px-4")}
          >
            Start assessment
          </Link>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button
              type="button"
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-border-strong text-burgundy transition-colors hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </Dialog.Trigger>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-burgundy-deep/50 backdrop-blur-[2px]" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[340px] flex-col justify-between bg-cream p-6 shadow-xl focus:outline-none">
              <div>
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <Dialog.Title className="flex items-center gap-2.5 text-sm font-semibold tracking-[0.06em] text-burgundy">
                    <Image
                      src="/brand/vector-one-symbol.svg"
                      alt=""
                      width={26}
                      height={26}
                      className="h-6 w-6"
                    />
                    <span>
                      VECTOR <span className="text-pine-ink">ONE</span>
                    </span>
                  </Dialog.Title>
                  <Dialog.Description className="sr-only">
                    Site navigation links and contact shortcuts
                  </Dialog.Description>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close navigation menu"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-border text-foreground hover:bg-surface-muted"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-1">
                  {siteConfig.navItems.map((item) => {
                    const isActive =
                      pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "rounded-[6px] px-3 py-3 text-base font-medium transition-colors",
                          isActive
                            ? "bg-cream-deep text-burgundy"
                            : "text-foreground hover:bg-surface-muted",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/contact"
                    onClick={() => setOpen(false)}
                    aria-current={pathname === "/contact" ? "page" : undefined}
                    className={cn(
                      "rounded-[6px] px-3 py-3 text-base font-medium transition-colors",
                      pathname === "/contact"
                        ? "bg-cream-deep text-burgundy"
                        : "text-foreground hover:bg-surface-muted",
                    )}
                  >
                    Contact
                  </Link>
                </nav>
              </div>

              <div className="space-y-4 border-t border-border pt-5">
                <Link
                  href="/business-assessment"
                  onClick={() => setOpen(false)}
                  className={cn(buttonVariants({ variant: "default" }), "w-full")}
                >
                  Start Business Assessment
                </Link>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p>{siteConfig.location}</p>
                  <p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="underline underline-offset-2 hover:text-burgundy"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </p>
                  <p>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="hover:text-burgundy"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </p>
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
