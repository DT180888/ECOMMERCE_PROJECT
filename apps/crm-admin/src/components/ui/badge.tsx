import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-surface-subtle text-foreground-muted border-border",
        primary: "bg-primary-soft text-primary-ink border-border-strong",
        success: "bg-success-bg text-success border-success-border",
        warning: "bg-warning-bg text-warning border-warning-border",
        danger: "bg-danger-bg text-danger border-danger-border",
        info: "bg-info-bg text-info border-info-border",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

const dotColors: Record<NonNullable<VariantProps<typeof badgeVariants>["variant"]>, string> = {
  neutral: "bg-foreground-subtle",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({
  className,
  variant = "neutral",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? "neutral";
  return (
    <span className={cn(badgeVariants({ variant: resolvedVariant }), className)} {...props}>
      {dot && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 rounded-pill shrink-0", dotColors[resolvedVariant])}
        />
      )}
      {children}
    </span>
  );
}

/**
 * Wraps chips naturally across lines and reveals overflow count when capped,
 * avoiding clipped single-row containers.
 */
export function ChipList({
  items,
  maxVisible = 3,
}: {
  items: string[];
  maxVisible?: number;
}) {
  const [expanded, setExpanded] = React.useState(false);

  if (items.length === 0) {
    return <span className="text-foreground-subtle">—</span>;
  }

  const visible = expanded ? items : items.slice(0, maxVisible);
  const hiddenCount = items.length - visible.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {visible.map((item) => (
        <Badge key={item} variant="neutral">
          {item}
        </Badge>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center rounded-pill border border-border-strong bg-surface px-2 py-0.5 text-xs font-medium text-primary-ink hover:bg-primary-soft cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          aria-label={`Hiển thị thêm ${hiddenCount} mục`}
        >
          +{hiddenCount}
        </button>
      )}
    </div>
  );
}
