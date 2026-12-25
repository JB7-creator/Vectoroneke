import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "border-border-strong bg-surface-muted text-foreground",
        burgundy: "border-burgundy/20 bg-burgundy text-cream",
        pine: "border-pine-ink/25 bg-pine-tint text-pine-ink",
        warning: "border-[#d8bc8a] bg-status-warning-bg text-status-warning-fg",
        info: "border-[#b5cbd2] bg-status-info-bg text-status-info-fg",
        danger: "border-[#dfb6b6] bg-status-danger-bg text-status-danger-fg",
        muted: "border-border bg-transparent text-muted-foreground",
        onDark: "border-cream/25 bg-cream/10 text-cream",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
