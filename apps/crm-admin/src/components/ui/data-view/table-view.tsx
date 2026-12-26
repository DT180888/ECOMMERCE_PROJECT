import type * as React from "react";
import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowsDownUp } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { Skeleton } from "../skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../table";
import { HeaderColumnFilterPopover } from "./filter-popover";

export interface TableViewProps<TData> {
  table: TanStackTable<TData>;
  isLoading: boolean;
  emptyMessage: string;
  onRowClick?: (row: TData) => void;
  fillHeight?: boolean;
  maxHeight?: boolean | string;
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilters?: (keys?: string[]) => void;
  hasActiveFilters?: boolean;
  onClearAllFilters?: () => void;
  emptyAction?: React.ReactNode;
}

export function TableView<TData>({
  table,
  isLoading,
  emptyMessage,
  onRowClick,
  fillHeight = false,
  maxHeight = false,
  filterValues,
  onFilterChange,
  onResetFilters,
  hasActiveFilters = false,
  onClearAllFilters,
  emptyAction,
}: TableViewProps<TData>) {
  const visibleColumns = table.getVisibleLeafColumns();
  const maxHeightClass =
    maxHeight === true
      ? "sm:max-h-[460px]"
      : typeof maxHeight === "string"
        ? maxHeight
        : undefined;
  const stickyHeader = fillHeight || Boolean(maxHeightClass);

  return (
    <Table
      wrapperClassName={cn(
        "rounded-md border border-border",
        fillHeight
          ? "overflow-auto sm:flex-1 sm:min-h-0"
          : maxHeightClass
            ? cn("overflow-x-auto sm:overflow-y-auto", maxHeightClass)
            : "overflow-x-auto",
      )}
    >
      <TableHeader
        className={cn(
          "bg-surface-subtle shadow-[0_1px_0_0_var(--color-border)]",
          stickyHeader && "sticky top-0 z-10",
        )}
      >
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="hover:bg-surface-subtle">
            {headerGroup.headers.map((header) => {
              const canSort = header.column.getCanSort();
              const sorted = header.column.getIsSorted();
              const filterConfig = header.column.columnDef.meta?.filter;
              const headerTitle =
                typeof header.column.columnDef.header === "string"
                  ? header.column.columnDef.header
                  : header.id;

              return (
                <TableHead
                  key={header.id}
                  aria-sort={
                    canSort
                      ? sorted === "asc"
                        ? "ascending"
                        : sorted === "desc"
                          ? "descending"
                          : "none"
                      : undefined
                  }
                >
                  <div className="inline-flex items-center gap-1">
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1.5 rounded-md font-semibold uppercase tracking-wide text-foreground-muted hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {sorted === "asc" ? (
                          <ArrowUp
                            className="h-3.5 w-3.5 text-primary"
                            weight="bold"
                            aria-hidden="true"
                          />
                        ) : sorted === "desc" ? (
                          <ArrowDown
                            className="h-3.5 w-3.5 text-primary"
                            weight="bold"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowsDownUp
                            className="h-3.5 w-3.5 text-foreground-subtle"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )
                    )}

                    {filterConfig && (
                      <HeaderColumnFilterPopover
                        filter={filterConfig}
                        title={headerTitle}
                        filterValues={filterValues}
                        onFilterChange={onFilterChange}
                        onResetFilter={
                          onResetFilters
                            ? (keys) => onResetFilters(keys)
                            : undefined
                        }
                      />
                    )}
                  </div>
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>

      <TableBody>
        {isLoading ? (
          Array.from({ length: 6 }).map((_, rIdx) => (
            <TableRow key={`sk-${rIdx}`} className="hover:bg-transparent">
              {visibleColumns.map((col) => (
                <TableCell key={col.id}>
                  <Skeleton className="h-4 w-full max-w-[160px]" />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : table.getRowModel().rows.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={Math.max(1, visibleColumns.length)}
              className="h-32 text-center text-xs text-foreground-subtle"
            >
              <div className="flex flex-col items-center justify-center gap-2.5">
                <span>{emptyMessage}</span>
                {hasActiveFilters && onClearAllFilters ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onClearAllFilters}
                  >
                    Xóa bộ lọc &amp; tìm kiếm
                  </Button>
                ) : (
                  emptyAction
                )}
              </div>
            </TableCell>
          </TableRow>
        ) : (
          table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              data-state={row.getIsSelected() ? "selected" : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={
                onRowClick
                  ? (e) => {
                      const target = e.target as HTMLElement | null;
                      if (
                        target &&
                        target !== e.currentTarget &&
                        target.closest(
                          'a, button, input, select, textarea, [role="button"], [role="checkbox"], [role="menuitem"]',
                        )
                      ) {
                        return;
                      }
                      onRowClick(row.original);
                    }
                  : undefined
              }
              onKeyDown={
                onRowClick
                  ? (e) => {
                      if (e.key !== "Enter" && e.key !== " ") return;
                      const target = e.target as HTMLElement | null;
                      if (
                        target &&
                        target !== e.currentTarget &&
                        target.closest(
                          'a, button, input, select, textarea, [role="button"], [role="checkbox"], [role="menuitem"]',
                        )
                      ) {
                        return;
                      }
                      e.preventDefault();
                      onRowClick(row.original);
                    }
                  : undefined
              }
              className={cn(
                onRowClick &&
                  "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40",
                row.getIsSelected() && "bg-primary-soft/40",
              )}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
