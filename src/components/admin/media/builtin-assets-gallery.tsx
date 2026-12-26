"use client";

import * as React from "react";
import Image from "next/image";
import { Check, Copy } from "lucide-react";

const BUILTIN_IMAGES = [
  { url: "/images/hero-studio-desk.jpg", label: "Hero Studio Desk" },
  { url: "/images/studio-architecture.jpg", label: "Studio Architecture" },
  { url: "/images/studio-collaboration.jpg", label: "Studio Collaboration" },
  { url: "/images/workflow-review.jpg", label: "Workflow Review" },
  { url: "/images/operations-whiteboard.jpg", label: "Operations Strategy Room" },
  { url: "/images/solution-operations.jpg", label: "Unified Enquiry Desk" },
  { url: "/images/solution-retail-inventory.jpg", label: "Retail Stock Operations" },
  { url: "/images/solution-property.jpg", label: "Cross-Team Handoffs" },
  { url: "/images/assessment-portrait.jpg", label: "Diagnostic Portrait" },
  { url: "/images/cta-studio-wall.jpg", label: "Studio Wall Dusk" },
] as const;

export function BuiltinAssetsGallery() {
  const [copiedUrl, setCopiedUrl] = React.useState<string | null>(null);

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl((cur) => (cur === url ? null : cur)), 1800);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <section className="space-y-3 border-t border-border pt-6">
      <div>
        <h2 className="font-serif text-xl text-burgundy">Built-in studio photography</h2>
        <p className="text-xs text-muted-foreground">
          Approved HD assets bundled in <code>public/images/</code> — click any card to copy its URL for projects or articles.
        </p>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {BUILTIN_IMAGES.map((img) => {
          const copied = copiedUrl === img.url;
          return (
            <button
              key={img.url}
              type="button"
              onClick={() => handleCopy(img.url)}
              className="group overflow-hidden rounded-[10px] border border-border bg-surface text-left transition-colors hover:border-burgundy/40 cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-espresso">
                <Image
                  src={img.url}
                  alt={img.label}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]">
                <span className="truncate font-medium text-burgundy">{img.label}</span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-pine-ink" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-burgundy" aria-hidden="true" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
