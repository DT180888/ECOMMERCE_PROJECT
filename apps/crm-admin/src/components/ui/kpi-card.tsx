import { cn } from "@/lib/cn";

export interface KpiCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "positive" | "negative" | "neutral";
  targetLabel?: string;
  progressPercent?: number;
  className?: string;
}

export function KpiCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  targetLabel,
  progressPercent,
  className,
}: KpiCardProps) {
  const clamped =
    typeof progressPercent === "number"
      ? Math.max(0, Math.min(100, progressPercent))
      : undefined;

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between rounded-lg bg-surface p-4",
        className,
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="min-w-0 text-xs font-medium leading-snug text-foreground-muted">
            {label}
          </span>
          {delta && (
            <span
              className={cn(
                "shrink-0 whitespace-nowrap rounded-pill px-2 py-0.5 text-xs font-medium tabular-nums",
                deltaTone === "positive" && "bg-success-bg text-success",
                deltaTone === "negative" && "bg-danger-bg text-danger",
                deltaTone === "neutral" && "bg-surface-subtle text-foreground-muted",
              )}
            >
              {delta}
            </span>
          )}
        </div>
        <div className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {value}
        </div>
      </div>
      {clamped !== undefined && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-foreground-subtle">
            <span>{targetLabel ?? "Mục tiêu"}</span>
            <span className="font-mono tabular-nums">{clamped}%</span>
          </div>
          <div
            className="mt-1.5 h-2 w-full overflow-hidden rounded-pill bg-surface-subtle"
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={targetLabel ?? label}
          >
            <div
              className={cn(
                "h-full rounded-pill transition-all",
                clamped >= 85 ? "bg-cta" : "bg-primary",
              )}
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
