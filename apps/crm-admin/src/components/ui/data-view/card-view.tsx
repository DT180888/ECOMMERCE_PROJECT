import * as React from "react";
import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Skeleton } from "../skeleton";
import type { CardRenderContext } from "./types";

export interface CardViewProps<TData> {
  table: TanStackTable<TData>;
  renderCard?: (row: TData, ctx: CardRenderContext<TData>) => React.ReactNode;
  renderCardSkeleton?: (index: number) => React.ReactNode;
  cardGridClassName?: string;
  isLoading: boolean;
  emptyMessage: string;
  onRowClick?: (row: TData) => void;
  hasActiveFilters?: boolean;
  onClearAllFilters?: () => void;
  emptyAction?: React.ReactNode;
}

function isNestedInteractiveTarget(e: React.SyntheticEvent<HTMLElement>): boolean {
  const target = e.target as HTMLElement | null;
  return Boolean(
    target &&
      target !== e.currentTarget &&
      target.closest(
        'a, button, input, select, textarea, [role="button"], [role="checkbox"], [role="menuitem"]',
      ),
  );
}

export function CardView<TData>({
  table,
  renderCard,
  renderCardSkeleton,
  cardGridClassName,
  isLoading,
  emptyMessage,
  onRowClick,
  hasActiveFilters = false,
  onClearAllFilters,
  emptyAction,
}: CardViewProps<TData>) {
  if (isLoading) {
    return (
      <div
        className={cn(
          "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3",
          cardGridClassName,
        )}
      >
        {Array.from({ length: 6 }).map((_, idx) =>
          renderCardSkeleton ? (
            <React.Fragment key={idx}>{renderCardSkeleton(idx)}</React.Fragment>
          ) : (
            <div key={idx} className="space-y-2.5 rounded-xl bg-surface-subtle/60 p-4">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-8 w-full" />
            </div>
          ),
        )}
      </div>
    );
  }

  const rows = table.getRowModel().rows;
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl bg-surface-subtle/50 py-10 text-center text-xs text-foreground-subtle">
        <span>{emptyMessage}</span>
        {hasActiveFilters && onClearAllFilters ? (
          <Button variant="outline" size="sm" onClick={onClearAllFilters}>
            Xóa bộ lọc &amp; tìm kiếm
          </Button>
        ) : (
          emptyAction
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        renderCard
          ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          : "space-y-2.5",
        cardGridClassName,
      )}
    >
      {rows.map((row, index) => {
        const interactiveProps = onRowClick
          ? {
              role: "button" as const,
              tabIndex: 0,
              onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                if (isNestedInteractiveTarget(e)) return;
                onRowClick(row.original);
              },
              onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                if (isNestedInteractiveTarget(e)) return;
                e.preventDefault();
                onRowClick(row.original);
              },
            }
          : {};

        if (renderCard) {
          return (
            <div
              key={row.id}
              {...interactiveProps}
              className={cn(
                onRowClick &&
                  "rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              )}
            >
              {renderCard(row.original, {
                row: row.original,
                index,
                isSelected: row.getIsSelected(),
                toggleSelected: () => row.toggleSelected(),
              })}
            </div>
          );
        }

        // Automatic mobile key-value fallback card when no custom renderCard is provided
        return (
          <div
            key={row.id}
            {...interactiveProps}
            className={cn(
              "space-y-2 rounded-xl bg-surface p-3.5 shadow-card",
              onRowClick &&
                "cursor-pointer hover:bg-surface-hover/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            )}
          >
            {row.getVisibleCells().map((cell) => {
              const header = cell.column.columnDef.header;
              const label = typeof header === "string" ? header : "";
              return (
                <div
                  key={cell.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  {label && (
                    <span className="shrink-0 font-medium text-foreground-muted">
                      {label}
                    </span>
                  )}
                  <div className="min-w-0 text-right">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
