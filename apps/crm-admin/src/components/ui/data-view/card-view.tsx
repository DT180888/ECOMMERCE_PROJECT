import type * as React from "react";
import { flexRender, type Row, type Table as TanStackTable } from "@tanstack/react-table";
import { cn } from "@/lib/cn";
import type { CardRenderContext } from "./types";

export interface CardViewProps<TData> {
  table: TanStackTable<TData>;
  renderCard?: (item: TData, ctx: CardRenderContext) => React.ReactNode;
  renderCardSkeleton?: () => React.ReactNode;
  cardGridClassName?: string;
  isLoading: boolean;
  emptyMessage: string;
  onRowClick?: (row: TData) => void;
}

function DefaultRowCard<TData>({ row }: { row: Row<TData> }) {
  const cells = row.getVisibleCells();
  const selectCell = cells.find((c) => c.column.id === "select");
  const actionCell = cells.find(
    (c) =>
      c.column.id === "actions" ||
      (c.column.id !== "select" &&
        (c.column.columnDef.header === undefined ||
          c.column.columnDef.header === "")),
  );
  const dataCells = cells.filter((c) => c !== selectCell && c !== actionCell);
  const primaryCell = dataCells[0];
  const detailCells = dataCells.slice(1);

  return (
    <div className="rounded-lg border border-border bg-surface p-3.5 shadow-sm space-y-2.5">
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-start gap-2.5">
          {selectCell && (
            <div
              className="pt-0.5 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              {flexRender(
                selectCell.column.columnDef.cell,
                selectCell.getContext(),
              )}
            </div>
          )}
          {primaryCell && (
            <div className="min-w-0 text-sm font-medium text-foreground">
              {flexRender(
                primaryCell.column.columnDef.cell,
                primaryCell.getContext(),
              )}
            </div>
          )}
        </div>
        {actionCell && (
          <div
            className="shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {flexRender(
              actionCell.column.columnDef.cell,
              actionCell.getContext(),
            )}
          </div>
        )}
      </div>

      {detailCells.length > 0 && (
        <div className="space-y-1.5 border-t border-border-subtle pt-2.5">
          {detailCells.map((cell) => {
            const label =
              typeof cell.column.columnDef.header === "string"
                ? cell.column.columnDef.header
                : cell.column.id;
            return (
              <div
                key={cell.id}
                className="flex items-baseline justify-between gap-3 text-xs"
              >
                <span className="shrink-0 text-foreground-subtle">{label}</span>
                <div className="min-w-0 text-right text-foreground">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Responsive Card grid rendering mode for DataView
 */
export function CardView<TData>({
  table,
  renderCard,
  renderCardSkeleton,
  cardGridClassName,
  isLoading,
  emptyMessage,
  onRowClick,
}: CardViewProps<TData>) {
  const gridClass = cn(
    "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
    cardGridClassName,
  );

  if (isLoading) {
    return (
      <div className={gridClass} aria-busy="true" aria-label="Đang tải dữ liệu">
        {Array.from({ length: 6 }).map((_, idx) =>
          renderCardSkeleton ? (
            <div key={idx}>{renderCardSkeleton()}</div>
          ) : (
            <div
              key={idx}
              className="h-36 rounded-lg border border-border bg-surface p-4 animate-pulse"
            >
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 shrink-0 rounded-md bg-surface-subtle" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-surface-subtle" />
                  <div className="h-3 w-1/2 rounded bg-surface-subtle" />
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-surface-subtle" />
                <div className="h-5 w-16 rounded-pill bg-surface-subtle" />
              </div>
            </div>
          ),
        )}
      </div>
    );
  }

  const rows = table.getRowModel().rows;

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-surface py-12 text-center text-sm text-foreground-subtle">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {rows.map((row, index) => {
        const ctx: CardRenderContext = {
          isSelected: row.getIsSelected(),
          onToggleSelect: () => row.toggleSelected(),
          index,
        };

        return (
          <div
            key={row.id}
            onClick={onRowClick ? () => onRowClick(row.original) : undefined}
            className={cn(
              onRowClick && "cursor-pointer",
            )}
          >
            {renderCard ? renderCard(row.original, ctx) : <DefaultRowCard row={row} />}
          </div>
        );
      })}
    </div>
  );
}
