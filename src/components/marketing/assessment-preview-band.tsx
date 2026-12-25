"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const QUICK_AREAS = [
  {
    id: "lead-capture",
    label: "Scattered enquiries",
    prompt: "Enquiries arrive on WhatsApp, calls, and email—and some get answered late or missed.",
    nextStep: "Map entry channels, ownership, and response rules.",
  },
  {
    id: "quoting-orders",
    label: "Slow quoting",
    prompt: "Quotes take too long to assemble or pricing differs across staff members.",
    nextStep: "Audit recent quotes and standardize pricing checks.",
  },
  {
    id: "inventory-visibility",
    label: "Stock mismatches",
    prompt: "Recorded stock disagrees with what is physically on shelves at the counter.",
    nextStep: "Design a light cycle-count log before adding software.",
  },
  {
    id: "manual-admin",
    label: "Repetitive admin",
    prompt: "Staff retype the same figures between messages, invoices, and spreadsheets.",
    nextStep: "Separate rule-based steps suitable for clean automation.",
  },
] as const;

export function AssessmentPreviewBand() {
  const [selectedId, setSelectedId] = React.useState<string>(QUICK_AREAS[0].id);
  const selected = QUICK_AREAS.find((item) => item.id === selectedId) ?? QUICK_AREAS[0];

  return (
    <section className="relative overflow-hidden border-t border-border bg-[#ebe3d4]">
      <div className="mx-auto grid max-w-[1320px] items-stretch gap-10 px-5 pt-16 md:px-10 md:pt-20 lg:grid-cols-12 lg:gap-8 lg:pt-0">
        {/* Left copy + CTA */}
        <div className="flex flex-col justify-center lg:col-span-4 lg:py-20">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-pine-ink uppercase">
            Guided business assessment
          </p>
          <h2 className="mt-3 text-[2rem] font-semibold leading-[1.12] tracking-[-0.025em] text-burgundy sm:text-[2.35rem]">
            Not Sure Where Your Business Is Losing Momentum?
          </h2>
          <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-foreground/75">
            Walk through our 4-step structured diagnostic to pinpoint bottlenecks and receive a
            clear, deterministic preliminary summary—reviewed by a human, never a generic chatbot.
          </p>
          <div className="mt-7">
            <Link
              href={`/business-assessment?area=${encodeURIComponent(selected.id)}`}
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-burgundy/40 bg-transparent px-6 text-[13.5px] font-medium text-burgundy transition-colors duration-300 hover:bg-burgundy hover:text-cream"
            >
              <span>Start Your Assessment</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Center interactive frosted diagnostic preview card */}
        <div className="flex items-center lg:col-span-5 lg:py-16">
          <div className="w-full rounded-[16px] border border-white/60 bg-[#dfd6c6]/90 p-5 shadow-[0_24px_60px_-24px_rgba(31,23,24,0.28)] backdrop-blur-md sm:p-6">
            <div className="flex items-center gap-3 border-b border-burgundy/10 pb-4">
              <Image
                src="/brand/vector-one-app-icon.png"
                alt=""
                width={38}
                height={38}
                unoptimized
                className="h-9 w-9 shrink-0 rounded-[9px]"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">Diagnostic Intake</p>
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-pine-ink">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Structured 4-step review · Private
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs font-medium text-muted-foreground">
              Choose a common bottleneck to pre-fill your assessment:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_AREAS.map((area) => {
                const isActive = area.id === selected.id;
                return (
                  <button
                    key={area.id}
                    type="button"
                    onClick={() => setSelectedId(area.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer",
                      isActive
                        ? "border-burgundy bg-burgundy text-cream"
                        : "border-burgundy/20 bg-white/70 text-foreground hover:border-burgundy/50 hover:bg-white",
                    )}
                  >
                    {area.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-[12px] border border-white/70 bg-white/75 p-4">
              <p className="text-sm font-medium leading-relaxed text-foreground">
                “{selected.prompt}”
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                <strong className="font-semibold text-burgundy">First check: </strong>
                {selected.nextStep}
              </p>
            </div>

            <Link
              href={`/business-assessment?area=${encodeURIComponent(selected.id)}`}
              className="mt-4 flex h-11 w-full items-center justify-between rounded-[10px] border border-burgundy/15 bg-cream px-4 text-sm font-medium text-foreground transition-all hover:border-burgundy/40 hover:bg-white"
            >
              <span>Open assessment for {selected.label.toLowerCase()}</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-espresso text-cream">
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>

        {/* Right authentic portrait */}
        <div className="relative mx-auto flex w-full max-w-[360px] items-end justify-center lg:col-span-3 lg:max-w-none">
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[18px] lg:h-full lg:min-h-[420px] lg:aspect-auto lg:rounded-none">
            <Image
              src="/images/assessment-portrait.jpg"
              alt="Smiling East African business leader in a deep burgundy shirt inside a sunlit modern office"
              fill
              sizes="(max-width: 1024px) 360px, 28vw"
              className="object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#ebe3d4] to-transparent lg:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 hidden w-12 bg-gradient-to-l from-[#ebe3d4] to-transparent lg:block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
