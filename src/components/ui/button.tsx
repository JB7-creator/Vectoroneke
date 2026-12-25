import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-burgundy text-cream hover:bg-burgundy-deep active:bg-burgundy-deep focus-visible:outline-burgundy",
        secondary:
          "bg-cream-deep text-burgundy border border-border-strong hover:bg-[#ead9be] focus-visible:outline-burgundy",
        outline:
          "border border-burgundy/35 bg-transparent text-burgundy hover:bg-burgundy hover:text-cream focus-visible:outline-burgundy",
        ghost:
          "bg-transparent text-foreground hover:bg-surface-muted hover:text-burgundy focus-visible:outline-burgundy",
        pine:
          "bg-pine text-foreground hover:bg-[#7fa17f] focus-visible:outline-burgundy",
        onDark:
          "bg-cream text-burgundy hover:bg-cream-deep focus-visible:outline-pine",
        outlineOnDark:
          "border border-cream/40 bg-transparent text-cream hover:bg-cream/10 hover:border-cream focus-visible:outline-pine",
        destructive:
          "bg-status-danger-fg text-white hover:bg-[#611515] focus-visible:outline-status-danger-fg",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
