import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { ActiveFilterChip } from "./types";

export interface ActiveFilterChipsProps {
  chips: ActiveFilterChip[];
  onResetFilters?: () => void;
  className?: string;
}

export function ActiveFilterChips({
  chips,
  onResetFilters,
  className,
}: ActiveFilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 px-4 pb-2.5 text-xs",
        className,
      )}
    >
      <span className="font-medium text-foreground-muted">Đang lọc:</span>
      {chips.map((chip) => (
        <span
          key={chip.id}
          className="inline-flex items-center gap-1 rounded-full bg-surface-subtle px-2.5 py-1 font-medium text-foreground"
        >
          <span>{chip.label}</span>
          <button
            type="button"
            onClick={chip.onRemove}
            className="rounded-full p-0.5 text-foreground-subtle hover:bg-surface-hover hover:text-foreground cursor-pointer"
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
          className="ml-auto text-xs font-medium text-primary hover:underline cursor-pointer"
        >
          Xóa tất cả
        </button>
      )}
    </div>
  );
}
