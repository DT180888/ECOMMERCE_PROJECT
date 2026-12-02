import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-1",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        cta: "bg-cta text-cta-foreground hover:bg-cta-hover",
        outline:
          "bg-surface text-foreground border border-border-strong hover:bg-surface-hover",
        ghost:
          "bg-transparent text-foreground-muted hover:bg-surface-subtle hover:text-foreground",
        danger:
          "bg-danger-bg text-danger border border-danger-border hover:border-danger",
      },
      size: {
        sm: "h-8 px-2.5 text-xs sm:h-7",
        md: "h-9 px-3.5 text-sm sm:h-8",
        lg: "h-11 px-4 text-sm sm:h-9",
        icon: "h-9 w-9 p-0 sm:h-8 sm:w-8",
        "icon-sm": "h-8 w-8 p-0 sm:h-7 sm:w-7",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
