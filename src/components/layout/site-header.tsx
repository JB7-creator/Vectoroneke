"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const HEADER_NAV = [
  { label: "Home", href: "/" },
  { label: "Solutions", href: "/what-we-solve" },
  { label: "Projects", href: "/solutions" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  const isHome = pathname === "/";

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solidHeader = !isHome || scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        solidHeader
          ? "border-b border-cream/10 bg-espresso/92 backdrop-blur-md shadow-[0_12px_36px_-24px_rgba(0,0,0,0.9)]"
          : "bg-gradient-to-b from-espresso/80 via-espresso/35 to-transparent",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between gap-6 px-5 md:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-[4px] py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
          aria-label={`${siteConfig.name} home`}
        >
          <Image
            src="/brand/vector-one-compact-light.png"
            alt="Vector One — Business Growth & Technology"
            width={1159}
            height={282}
            priority
            unoptimized
            className="h-[34px] w-auto sm:h-[38px]"
          />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {HEADER_NAV.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative py-1 text-[13.5px] font-medium transition-colors",
                  isActive ? "text-cream" : "text-cream/72 hover:text-cream",
                )}
              >
                {item.label}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-cream"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center lg:flex">
          <Link
            href="/business-assessment"
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-cream/20 bg-burgundy px-5 text-[13px] font-medium text-cream shadow-[0_8px_24px_-10px_rgba(75,14,30,0.9)] transition-all duration-300 hover:border-cream/40 hover:bg-burgundy-soft"
          >
            <span>Start Assessment</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <button
              type="button"
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream/25 bg-espresso/60 text-cream backdrop-blur-sm transition-colors hover:border-cream/50 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </Dialog.Trigger>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm" />
            <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[340px] flex-col justify-between border-l border-cream/12 bg-espresso p-6 text-cream shadow-2xl focus:outline-none">
              <div>
                <div className="flex items-center justify-between border-b border-cream/12 pb-5">
                  <Dialog.Title className="sr-only">Vector One Navigation</Dialog.Title>
                  <Dialog.Description className="sr-only">
                    Site navigation links and direct contact details
                  </Dialog.Description>
                  <Image
                    src="/brand/vector-one-compact-light.png"
                    alt="Vector One"
                    width={1159}
                    height={282}
                    unoptimized
                    className="h-[30px] w-auto"
                  />
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close navigation menu"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream hover:bg-white/10"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-1">
                  {HEADER_NAV.map((item) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "rounded-[8px] px-3.5 py-3 text-base font-medium transition-colors",
                          isActive
                            ? "bg-burgundy text-cream"
                            : "text-cream/80 hover:bg-white/[0.06] hover:text-cream",
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="/how-we-work"
                    onClick={() => setOpen(false)}
                    className="rounded-[8px] px-3.5 py-3 text-base font-medium text-cream/80 transition-colors hover:bg-white/[0.06] hover:text-cream"
                  >
                    How we work
                  </Link>
                </nav>
              </div>

              <div className="space-y-4 border-t border-cream/12 pt-5">
                <Link
                  href="/business-assessment"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-burgundy text-sm font-medium text-cream hover:bg-burgundy-soft"
                >
                  Start Business Assessment
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <div className="space-y-1 text-xs text-cream/65">
                  <p>{siteConfig.location}</p>
                  <p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="underline underline-offset-2 hover:text-cream"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </p>
                  <p>
                    <a href={siteConfig.contact.phoneHref} className="hover:text-cream">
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
