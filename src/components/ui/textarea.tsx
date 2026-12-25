import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[112px] w-full rounded-[6px] border border-input bg-surface px-3.5 py-3 text-sm leading-relaxed text-foreground transition-colors placeholder:text-muted-foreground/75 focus-visible:border-burgundy focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-burgundy/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-status-danger-fg",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
