import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-[6px] border border-input bg-surface px-3.5 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground/75 focus-visible:border-burgundy focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-burgundy/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-status-danger-fg",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
