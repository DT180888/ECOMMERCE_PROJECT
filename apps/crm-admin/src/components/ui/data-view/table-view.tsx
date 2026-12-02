import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowsDownUp } from "@phosphor-icons/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../table";
import { cn } from "@/lib/cn";
import { HeaderColumnFilterPopover } from "./filter-popover";

export interface TableViewProps<TData> {
  table: TanStackTable<TData>;
  isLoading: boolean;
  emptyMessage: string;
  onRowClick?: (row: TData) => void;
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilters?: (keys?: string[]) => void;
}

/**
 * Table rendering mode for DataView using semantic Table primitives
 */
export function TableView<TData>({
  table,
  isLoading,
  emptyMessage,
  onRowClick,
  filterValues,
  onFilterChange,
  onResetFilters,
}: TableViewProps<TData>) {
  return (
    <Table wrapperClassName="rounded-sm border border-border">
      <TableHeader>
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
                <TableHead key={header.id}>
                  <div className="inline-flex items-center gap-1">
                    {header.isPlaceholder ? null : canSort ? (
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide text-foreground-muted hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {sorted === "asc" ? (
                          <ArrowUp
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                        ) : sorted === "desc" ? (
                          <ArrowDown
                            className="h-3.5 w-3.5 text-primary"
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
          <TableRow className="hover:bg-surface">
            <TableCell
              colSpan={table.getVisibleLeafColumns().length}
              className="h-28 text-center text-foreground-subtle"
            >
              Đang tải dữ liệu...
            </TableCell>
          </TableRow>
        ) : table.getRowModel().rows.length === 0 ? (
          <TableRow className="hover:bg-surface">
            <TableCell
              colSpan={table.getVisibleLeafColumns().length}
              className="h-28 text-center text-foreground-subtle"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row.original) : undefined}
              className={cn(onRowClick && "cursor-pointer")}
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
