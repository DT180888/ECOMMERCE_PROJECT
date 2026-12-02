import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { ActiveFilterChip } from "./types";

export interface ActiveFilterChipsProps {
  chips: ActiveFilterChip[];
  onResetFilters?: () => void;
  className?: string;
}

/**
 * Renders active filter chips with remove triggers and clear-all action
 */
export function ActiveFilterChips({
  chips,
  onResetFilters,
  className,
}: ActiveFilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs",
        className,
      )}
    >
      <span className="font-semibold text-foreground-muted">Đang lọc:</span>
      {chips.map((chip) => (
        <span
          key={chip.id}
          className="inline-flex items-center gap-1 rounded-pill border border-border bg-surface-subtle px-2.5 py-0.5 font-medium text-foreground"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={chip.onRemove}
            className="rounded p-0.5 text-foreground-subtle hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            aria-label={`Xóa điều kiện ${chip.label}`}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>
      ))}
      {onResetFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="ml-auto text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded"
        >
          Xóa tất cả
        </button>
      )}
    </div>
  );
}
