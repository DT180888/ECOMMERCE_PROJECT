import * as React from "react";
import { cn } from "@/lib/cn";

export interface KpiCardProps {
  label: string;
  value: React.ReactNode;
  subValue?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: "default" | "primary" | "success" | "warning" | "danger";
  onClick?: () => void;
  className?: string;
}

const toneIconStyles: Record<NonNullable<KpiCardProps["tone"]>, string> = {
  default: "bg-surface-subtle text-foreground-muted",
  primary: "bg-primary-soft text-primary-ink",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
};

export function KpiCard({
  label,
  value,
  subValue,
  icon,
  tone = "default",
  onClick,
  className,
}: KpiCardProps) {
  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        "flex items-start justify-between gap-3 rounded-xl bg-surface p-4 shadow-card transition-colors",
        onClick && "cursor-pointer hover:bg-surface-hover/50",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="text-xs font-medium text-foreground-muted">{label}</div>
        <div className="mt-1.5 font-mono text-xl font-bold tracking-tight text-foreground tabular-nums">
          {value}
        </div>
        {subValue && (
          <div className="mt-1 text-xs text-foreground-subtle">{subValue}</div>
        )}
      </div>
      {icon && (
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            toneIconStyles[tone],
          )}
        >
          {icon}
        </div>
      )}
    </div>
  );
}
