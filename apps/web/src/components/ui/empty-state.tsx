import * as React from "react";
import { cn } from "@/lib/cn";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl bg-surface-subtle/75 px-6 py-14 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-3.5 grid h-12 w-12 place-items-center rounded-full bg-surface text-primary">
          {icon}
        </div>
      )}
      <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg">
        {title}
      </h2>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-fg-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
