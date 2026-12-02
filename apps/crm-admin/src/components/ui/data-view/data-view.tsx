import * as React from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  Funnel,
  List,
  MagnifyingGlass,
  SlidersHorizontal,
  SquaresFour,
} from "@phosphor-icons/react";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { Input } from "../input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select";
import { cn } from "@/lib/cn";
import type { ActiveFilterChip, DataViewMode, DataViewProps } from "./types";
import { HeaderColumnFilterPopover } from "./filter-popover";
import { ActiveFilterChips } from "./filter-chips";
import { DataTablePagination } from "./pagination";
import { TableView } from "./table-view";
import { CardView } from "./card-view";

/**
 * Reusable semantic DataView supporting TableView & CardView modes,
 * server/client pagination, sorting, search, column visibility, row selection,
 * in-header / toolbar column filters, and active filter chips.
 */
export function DataView<TData>({
  data,
  columns,
  searchPlaceholder = "Tìm kiếm...",
  emptyMessage = "Không có dữ liệu phù hợp.",
  toolbarFilters,
  toolbarActions,
  onRowClick,
  initialPageSize = 10,
  manualPagination = false,
  page = 1,
  pageSize: controlledPageSize = 20,
  total,
  onPageChange,
  onPageSizeChange,
  manualSorting = false,
  sorting: controlledSorting,
  onSortingChange: controlledOnSortingChange,
  searchValue,
  onSearchChange,
  hideSearch = false,
  isLoading = false,
  enableRowSelection = false,
  rowSelection: controlledRowSelection,
  onRowSelectionChange: controlledOnRowSelectionChange,
  getRowId,
  filterValues,
  onFilterChange,
  onResetFilters,
  activeFilterChips,
  viewMode: controlledViewMode,
  defaultView = "table",
  onViewModeChange,
  renderCard,
  renderCardSkeleton,
  cardGridClassName,
}: DataViewProps<TData>) {
  const [internalSorting, setInternalSorting] = React.useState<SortingState>([]);
  const [internalGlobalFilter, setInternalGlobalFilter] = React.useState("");
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [internalRowSelection, setInternalRowSelection] =
    React.useState<RowSelectionState>({});
  const [internalViewMode, setInternalViewMode] =
    React.useState<DataViewMode>(defaultView);

  const canSwitchView = renderCard !== undefined;
  const effectiveView: DataViewMode = canSwitchView
    ? (controlledViewMode ?? internalViewMode)
    : "table";

  const handleViewChange = (nextMode: DataViewMode) => {
    if (onViewModeChange) {
      onViewModeChange(nextMode);
    } else {
      setInternalViewMode(nextMode);
    }
  };

  const sorting = controlledSorting ?? internalSorting;
  const setSorting = controlledOnSortingChange ?? setInternalSorting;
  const rowSelection = controlledRowSelection ?? internalRowSelection;
  const setRowSelection =
    controlledOnRowSelectionChange ?? setInternalRowSelection;

  const isControlledSearch = onSearchChange !== undefined;
  const effectiveSearch = isControlledSearch
    ? (searchValue ?? "")
    : internalGlobalFilter;

  const serverPageCount = manualPagination
    ? Math.max(1, Math.ceil((total ?? 0) / Math.max(1, controlledPageSize)))
    : undefined;

  const table = useReactTable({
    data,
    columns,
    getRowId,
    enableRowSelection,
    manualPagination,
    manualSorting,
    manualFiltering: isControlledSearch,
    pageCount: serverPageCount,
    state: {
      sorting,
      globalFilter: isControlledSearch ? undefined : internalGlobalFilter,
      columnVisibility,
      rowSelection,
      ...(manualPagination
        ? {
            pagination: {
              pageIndex: Math.max(0, page - 1),
              pageSize: controlledPageSize,
            },
          }
        : {}),
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: isControlledSearch
      ? undefined
      : setInternalGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    ...(manualSorting ? {} : { getSortedRowModel: getSortedRowModel() }),
    ...(isControlledSearch
      ? {}
      : { getFilteredRowModel: getFilteredRowModel() }),
    ...(manualPagination
      ? {}
      : { getPaginationRowModel: getPaginationRowModel() }),
    initialState: {
      pagination: {
        pageSize: initialPageSize,
      },
    },
  });

  const totalRows = manualPagination
    ? (total ?? data.length)
    : table.getFilteredRowModel().rows.length;
  const currentPageIndex = manualPagination
    ? Math.max(0, page - 1)
    : table.getState().pagination.pageIndex;
  const currentPageSize = manualPagination
    ? controlledPageSize
    : table.getState().pagination.pageSize;
  const pageCount = manualPagination
    ? Math.max(1, serverPageCount ?? 1)
    : Math.max(1, table.getPageCount());

  const canPrev = manualPagination ? page > 1 : table.getCanPreviousPage();
  const canNext = manualPagination
    ? page < pageCount
    : table.getCanNextPage();

  const handlePrev = () => {
    if (manualPagination) {
      onPageChange?.(Math.max(1, page - 1));
    } else {
      table.previousPage();
    }
  };

  const handleNext = () => {
    if (manualPagination) {
      onPageChange?.(Math.min(pageCount, page + 1));
    } else {
      table.nextPage();
    }
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (manualPagination) {
      onPageSizeChange?.(nextSize);
    } else {
      table.setPageSize(nextSize);
    }
  };

  // Columns with meta.filter or sorting for CardView Toolbar fallback
  const filterableColumns = React.useMemo(() => {
    return table
      .getAllLeafColumns()
      .filter((col) => col.columnDef.meta?.filter !== undefined)
      .map((col) => {
        const filterConfig = col.columnDef.meta!.filter!;
        const title =
          filterConfig.label ??
          (typeof col.columnDef.header === "string"
            ? col.columnDef.header
            : col.id);
        return { id: col.id, title, filter: filterConfig };
      });
  }, [table]);

  const sortableColumns = React.useMemo(() => {
    return table
      .getAllLeafColumns()
      .filter((col) => col.getCanSort())
      .map((col) => ({
        id: col.id,
        title:
          typeof col.columnDef.header === "string"
            ? col.columnDef.header
            : col.id,
      }));
  }, [table]);

  const currentSortValue =
    sorting.length > 0
      ? `${sorting[0].id}:${sorting[0].desc ? "desc" : "asc"}`
      : "";

  const effectiveChips: ActiveFilterChip[] = React.useMemo(() => {
    if (activeFilterChips) return activeFilterChips;
    if (!filterValues) return [];

    const chips: ActiveFilterChip[] = [];

    table.getAllColumns().forEach((col) => {
      const filterConfig = col.columnDef.meta?.filter;
      if (!filterConfig) return;

      const title =
        filterConfig.label ??
        (typeof col.columnDef.header === "string"
          ? col.columnDef.header
          : col.id);

      switch (filterConfig.type) {
        case "text": {
          const val = filterValues[filterConfig.paramKey];
          if (val) {
            chips.push({
              id: filterConfig.paramKey,
              label: `${title}: "${val}"`,
              onRemove: () =>
                onFilterChange?.({ [filterConfig.paramKey]: undefined }),
            });
          }
          break;
        }
        case "number-range": {
          const min = filterValues[filterConfig.minParamKey];
          const max = filterValues[filterConfig.maxParamKey];
          if (min || max) {
            const unit = filterConfig.unit ? ` ${filterConfig.unit}` : "";
            const rangeStr =
              min && max
                ? `${min} – ${max}${unit}`
                : min
                  ? `≥ ${min}${unit}`
                  : `≤ ${max}${unit}`;
            chips.push({
              id: `${filterConfig.minParamKey}-${filterConfig.maxParamKey}`,
              label: `${title}: ${rangeStr}`,
              onRemove: () =>
                onFilterChange?.({
                  [filterConfig.minParamKey]: undefined,
                  [filterConfig.maxParamKey]: undefined,
                }),
            });
          }
          break;
        }
        case "date-range": {
          const from = filterValues[filterConfig.fromParamKey];
          const to = filterValues[filterConfig.toParamKey];
          if (from || to) {
            const rangeStr =
              from && to
                ? `${from} – ${to}`
                : from
                  ? `Từ ${from}`
                  : `Đến ${to}`;
            chips.push({
              id: `${filterConfig.fromParamKey}-${filterConfig.toParamKey}`,
              label: `${title}: ${rangeStr}`,
              onRemove: () =>
                onFilterChange?.({
                  [filterConfig.fromParamKey]: undefined,
                  [filterConfig.toParamKey]: undefined,
                }),
            });
          }
          break;
        }
        case "select": {
          const val = filterValues[filterConfig.paramKey];
          if (val) {
            const opt = filterConfig.options.find((o) => o.value === val);
            chips.push({
              id: filterConfig.paramKey,
              label: `${title}: ${opt?.label ?? val}`,
              onRemove: () =>
                onFilterChange?.({ [filterConfig.paramKey]: undefined }),
            });
          }
          break;
        }
        case "multi-select": {
          const val = filterValues[filterConfig.paramKey];
          if (val) {
            const delimiter = filterConfig.delimiter ?? ",";
            const selectedVals = val
              .split(delimiter)
              .map((s) => s.trim())
              .filter(Boolean);
            if (selectedVals.length > 0) {
              const labels = selectedVals.map((v) => {
                const opt = filterConfig.options.find((o) => o.value === v);
                return opt?.label ?? v;
              });
              chips.push({
                id: filterConfig.paramKey,
                label: `${title}: ${labels.join(", ")}`,
                onRemove: () =>
                  onFilterChange?.({ [filterConfig.paramKey]: undefined }),
              });
            }
          }
          break;
        }
      }
    });

    return chips;
  }, [activeFilterChips, filterValues, onFilterChange, table]);

  return (
    <div className="rounded-lg bg-surface">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-lg bg-surface p-3 sm:sticky sm:top-0 sm:z-10 sm:bg-surface/95 sm:backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          {!hideSearch && (
            <div className="relative w-full sm:w-72">
              <MagnifyingGlass
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-subtle"
                aria-hidden="true"
              />
              <Input
                value={effectiveSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  if (isControlledSearch) {
                    onSearchChange(val);
                  } else {
                    setInternalGlobalFilter(val);
                  }
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="pl-9"
              />
            </div>
          )}
          {toolbarFilters}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* CardView / Mobile fallback: Toolbar Filters Popover & Sort Select */}
          {filterableColumns.length > 0 && (
            <div className={effectiveView === "card" ? undefined : "sm:hidden"}>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="md">
                    <Funnel className="h-4 w-4" aria-hidden="true" />
                    Bộ lọc
                    {effectiveChips.length > 0 && (
                      <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center rounded-pill bg-primary-soft px-1 text-[10px] font-semibold text-primary tabular-nums">
                        {effectiveChips.length}
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-64 rounded-lg">
                  <div className="mb-2 flex items-center justify-between border-b border-border pb-1.5">
                    <span className="text-xs font-semibold text-foreground">
                      Bộ lọc dữ liệu
                    </span>
                    {onResetFilters && effectiveChips.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onResetFilters()}
                        className="text-[11px] font-medium text-primary hover:underline"
                      >
                        Xóa tất cả
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {filterableColumns.map((col) => (
                      <div
                        key={col.id}
                        className="flex items-center justify-between rounded-sm px-2 py-1 text-xs text-foreground hover:bg-surface-hover"
                      >
                        <span className="truncate">{col.title}</span>
                        <HeaderColumnFilterPopover
                          filter={col.filter}
                          title={col.title}
                          filterValues={filterValues}
                          onFilterChange={onFilterChange}
                          onResetFilter={
                            onResetFilters
                              ? (keys) => onResetFilters(keys)
                              : undefined
                          }
                        />
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          )}

          {sortableColumns.length > 0 && (
            <div className={effectiveView === "card" ? undefined : "sm:hidden"}>
              <Select
                value={currentSortValue || "__default__"}
                onValueChange={(val) => {
                  if (val === "__default__") {
                    setSorting([]);
                  } else {
                    const [id, dir] = val.split(":");
                    setSorting([{ id, desc: dir === "desc" }]);
                  }
                }}
              >
                <SelectTrigger
                  aria-label="Sắp xếp"
                  className="h-9 w-auto min-w-[160px] text-xs"
                >
                  <SelectValue placeholder="Sắp xếp: Mặc định" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__default__">Sắp xếp: Mặc định</SelectItem>
                  {sortableColumns.map((col) => (
                    <React.Fragment key={col.id}>
                      <SelectItem value={`${col.id}:asc`}>
                        {col.title} (Tăng dần)
                      </SelectItem>
                      <SelectItem value={`${col.id}:desc`}>
                        {col.title} (Giảm dần)
                      </SelectItem>
                    </React.Fragment>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* TableView only (hidden on mobile where CardView is always used): Column Visibility toggle */}
          {effectiveView === "table" && (
            <div className="hidden sm:block">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="md">
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    Cột hiển thị
                  </Button>
                </PopoverTrigger>
              <PopoverContent align="end" className="w-56 rounded-lg p-2.5">
                <div className="mb-2 px-1.5 text-xs font-semibold text-foreground-muted">
                  Ẩn / hiện cột
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {table
                    .getAllLeafColumns()
                    .filter((col) => col.getCanHide())
                    .map((col) => (
                      <label
                        key={col.id}
                        className="flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground hover:bg-surface-hover cursor-pointer"
                      >
                        <Checkbox
                          checked={col.getIsVisible()}
                          onCheckedChange={(checked) => col.toggleVisibility(checked)}
                        />
                        <span className="truncate">
                          {typeof col.columnDef.header === "string"
                            ? col.columnDef.header
                            : col.id}
                        </span>
                      </label>
                    ))}
                </div>
              </PopoverContent>
            </Popover>
            </div>
          )}

          {/* Segmented View Switcher (only when renderCard is provided, desktop/tablet) */}
          {canSwitchView && (
            <div
              role="group"
              aria-label="Chế độ hiển thị"
              className="hidden sm:inline-flex items-center h-9 rounded-md border border-border bg-surface-subtle p-0.5"
            >
              <button
                type="button"
                onClick={() => handleViewChange("table")}
                aria-pressed={effectiveView === "table"}
                className={cn(
                  "inline-flex items-center h-full gap-1.5 rounded-sm px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                  effectiveView === "table"
                    ? "bg-surface text-foreground font-medium shadow-sm"
                    : "text-foreground-muted hover:text-foreground",
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                Bảng
              </button>
              <button
                type="button"
                onClick={() => handleViewChange("card")}
                aria-pressed={effectiveView === "card"}
                className={cn(
                  "inline-flex items-center h-full gap-1.5 rounded-sm px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                  effectiveView === "card"
                    ? "bg-surface text-foreground font-medium shadow-sm"
                    : "text-foreground-muted hover:text-foreground",
                )}
              >
                <SquaresFour className="h-3.5 w-3.5" aria-hidden="true" />
                Thẻ
              </button>
            </div>
          )}

          {toolbarActions}
        </div>
      </div>

      {/* Active Filter Chips bar */}
      <ActiveFilterChips
        chips={effectiveChips}
        onResetFilters={onResetFilters ? () => onResetFilters() : undefined}
        className="rounded-none px-3.5 sm:px-4"
      />

      {/* Active View Body: Always CardView on mobile (<640px); Table/Card on >=640px */}
      <div className="bg-surface-subtle/50 p-3 sm:hidden">
        <CardView
          table={table}
          renderCard={renderCard}
          renderCardSkeleton={renderCardSkeleton}
          cardGridClassName={cardGridClassName}
          isLoading={isLoading}
          emptyMessage={emptyMessage}
          onRowClick={onRowClick}
        />
      </div>

      <div className="hidden px-3 sm:block">
        {effectiveView === "card" && renderCard ? (
          <div className="">
            <CardView
              table={table}
              renderCard={renderCard}
              renderCardSkeleton={renderCardSkeleton}
              cardGridClassName={cardGridClassName}
              isLoading={isLoading}
              emptyMessage={emptyMessage}
              onRowClick={onRowClick}
            />
          </div>
        ) : (
          <TableView
            table={table}
            isLoading={isLoading}
            emptyMessage={emptyMessage}
            onRowClick={onRowClick}
            filterValues={filterValues}
            onFilterChange={onFilterChange}
            onResetFilters={onResetFilters}
          />
        )}
      </div>

      {/* Pagination Footer */}
      <DataTablePagination
        embedded
        totalRows={totalRows}
        currentPageIndex={currentPageIndex}
        currentPageSize={currentPageSize}
        pageCount={pageCount}
        canPrev={canPrev}
        canNext={canNext}
        onPrev={handlePrev}
        onNext={handleNext}
        onPageSizeChange={handlePageSizeChange}
      />
    </div>
  );
}

export { DataView as DataTable };
