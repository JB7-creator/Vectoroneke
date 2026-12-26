"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { EDITORIAL_EASE } from "@/components/motion/editorial-reveal";
import { cn } from "@/lib/utils";

export interface BarDatum {
  label: string;
  value: number;
  displayValue?: string;
  tone?: "burgundy" | "pine" | "neutral";
  hint?: string;
}

/**
 * Accessible horizontal bar chart rendered purely with semantic markup & brand tokens.
 * Respects prefers-reduced-motion and provides a screen-reader data summary.
 */
export function HorizontalBarChart({
  title,
  subtitle,
  data,
  unitLabel = "records",
  emptyText = "No real records yet in this period.",
}: {
  title: string;
  subtitle?: string;
  data: BarDatum[];
  unitLabel?: string;
  emptyText?: string;
}) {
  const reduced = useReducedMotion();
  const total = data.reduce((acc, d) => acc + d.value, 0);
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <figure className="rounded-[10px] border border-border bg-surface p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div>
          <h3 className="font-serif text-lg text-burgundy">{title}</h3>
          {subtitle ? <p className="text-[11px] text-muted-foreground">{subtitle}</p> : null}
        </div>
        <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
          {total.toLocaleString()} {unitLabel}
        </span>
      </figcaption>

      {total === 0 ? (
        <p className="py-8 text-center text-xs text-muted-foreground">{emptyText}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {data.map((item, idx) => {
            const widthPct = item.value > 0 ? Math.max(3, (item.value / max) * 100) : 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-foreground">{item.label}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {item.displayValue ?? item.value.toLocaleString()}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-deep/65">
                  <motion.div
                    initial={reduced ? { width: `${widthPct}%` } : { width: "0%" }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{
                      duration: reduced ? 0 : 0.55,
                      delay: reduced ? 0 : idx * 0.04,
                      ease: EDITORIAL_EASE,
                    }}
                    className={cn(
                      "h-full rounded-full",
                      item.tone === "pine"
                        ? "bg-pine-ink"
                        : item.tone === "neutral"
                          ? "bg-border-strong"
                          : "bg-burgundy",
                    )}
                    role="presentation"
                  />
                </div>
                {item.hint ? <p className="text-[10.5px] text-muted-foreground">{item.hint}</p> : null}
              </div>
            );
          })}
        </div>
      )}
    </figure>
  );
}

export interface TrendBucket {
  label: string;
  count: number;
}

/**
 * Compact vertical column trend chart backed strictly by actual timestamp buckets.
 */
export function TrendColumnChart({
  title,
  subtitle,
  buckets,
  emptyText = "No submissions recorded in this period yet.",
}: {
  title: string;
  subtitle?: string;
  buckets: TrendBucket[];
  emptyText?: string;
}) {
  const reduced = useReducedMotion();
  const total = buckets.reduce((acc, b) => acc + b.count, 0);
  const max = Math.max(1, ...buckets.map((b) => b.count));

  return (
    <figure className="rounded-[10px] border border-border bg-surface p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
        <div>
          <h3 className="font-serif text-lg text-burgundy">{title}</h3>
          {subtitle ? <p className="text-[11px] text-muted-foreground">{subtitle}</p> : null}
        </div>
        <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
          {total} total
        </span>
      </figcaption>

      {total === 0 ? (
        <p className="py-10 text-center text-xs text-muted-foreground">{emptyText}</p>
      ) : (
        <>
          <div className="mt-5 flex h-36 items-end gap-2" aria-hidden="true">
            {buckets.map((bucket, idx) => {
              const heightPct = bucket.count > 0 ? Math.max(8, (bucket.count / max) * 100) : 2;
              return (
                <div key={bucket.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                    {bucket.count}
                  </span>
                  <motion.div
                    initial={reduced ? { height: `${heightPct}%` } : { height: "2%" }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{
                      duration: reduced ? 0 : 0.45,
                      delay: reduced ? 0 : idx * 0.03,
                      ease: EDITORIAL_EASE,
                    }}
                    title={`${bucket.label}: ${bucket.count}`}
                    className={cn(
                      "w-full max-w-[36px] rounded-t-[4px] transition-colors",
                      bucket.count > 0
                        ? "bg-burgundy group-hover:bg-burgundy-soft"
                        : "bg-cream-deep/80",
                    )}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-2 border-t border-border pt-2">
            {buckets.map((bucket) => (
              <span
                key={bucket.label}
                className="flex-1 truncate text-center text-[10px] text-muted-foreground"
              >
                {bucket.label}
              </span>
            ))}
          </div>
          <div className="sr-only">
            <table>
              <caption>{title}</caption>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {buckets.map((b) => (
                  <tr key={b.label}>
                    <td>{b.label}</td>
                    <td>{b.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </figure>
  );
}
