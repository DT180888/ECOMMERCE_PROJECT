import * as React from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type RowSelectionState,
  type SortingState,
  type Table as TanStackTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { WarningCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import { CardView } from "./card-view";
import { ActiveFilterChips } from "./filter-chips";
import { DataTablePagination } from "./pagination";
import { TableView } from "./table-view";
import {
  DataViewToolbar,
  type FilterableColumnItem,
  type SortableColumnItem,
} from "./toolbar";
import type {
  ActiveFilterChip,
  CardRenderContext,
  DataViewMode,
  DataViewRootProps,
} from "./types";

function buildActiveFilterChips<TData>(
  columns: Column<TData, unknown>[],
  filterValues?: Record<string, string | undefined>,
  onFilterChange?: (patch: Record<string, string | undefined>) => void,
): ActiveFilterChip[] {
  if (!filterValues || !onFilterChange) return [];
  const chips: ActiveFilterChip[] = [];

  for (const col of columns) {
    const filter = col.columnDef.meta?.filter;
    if (!filter) continue;
    const title =
      typeof col.columnDef.header === "string" ? col.columnDef.header : col.id;

    if (filter.type === "text") {
      const val = filterValues[filter.key]?.trim();
      if (val) {
        chips.push({
          id: filter.key,
          label: `${title}: ${val}`,
          onRemove: () => onFilterChange({ [filter.key]: undefined }),
        });
      }
    } else if (filter.type === "number-range") {
      const min = filterValues[filter.minKey]?.trim();
      const max = filterValues[filter.maxKey]?.trim();
      if (min || max) {
        chips.push({
          id: `${filter.minKey}-${filter.maxKey}`,
          label: `${title}: ${min || "0"} → ${max || "∞"}`,
          onRemove: () =>
            onFilterChange({
              [filter.minKey]: undefined,
              [filter.maxKey]: undefined,
            }),
        });
      }
    } else if (filter.type === "date-range") {
      const from = filterValues[filter.fromKey]?.trim();
      const to = filterValues[filter.toKey]?.trim();
      if (from || to) {
        chips.push({
          id: `${filter.fromKey}-${filter.toKey}`,
          label: `${title}: ${from || "..."} → ${to || "..."}`,
          onRemove: () =>
            onFilterChange({
              [filter.fromKey]: undefined,
              [filter.toKey]: undefined,
            }),
        });
      }
    } else if (filter.type === "select") {
      const val = filterValues[filter.key]?.trim();
      if (val) {
        const opt = filter.options.find((o) => o.value === val);
        chips.push({
          id: filter.key,
          label: `${title}: ${opt?.label ?? val}`,
          onRemove: () => onFilterChange({ [filter.key]: undefined }),
        });
      }
    } else if (filter.type === "multi-select") {
      const val = filterValues[filter.key]?.trim();
      if (val) {
        const parts = val.split(",").filter(Boolean);
        const labels = parts.map(
          (p) => filter.options.find((o) => o.value === p)?.label ?? p,
        );
        chips.push({
          id: filter.key,
          label: `${title}: ${labels.join(", ")}`,
          onRemove: () => onFilterChange({ [filter.key]: undefined }),
        });
      }
    }
  }

  return chips;
}

function resolveMaxHeightClass(maxHeight?: boolean | string): string | undefined {
  if (maxHeight === true) return "sm:max-h-[460px]";
  if (typeof maxHeight === "string" && maxHeight.trim()) return maxHeight;
  return undefined;
}

/* ── Context ─────────────────────────────────────────────── */
interface DataViewContextValue<TData> {
  table: TanStackTable<TData>;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  effectiveSearch: string;
  handleSearchChange: (val: string) => void;
  effectiveView: DataViewMode;
  canSwitchView: boolean;
  handleViewChange: (mode: DataViewMode) => void;
  setHasCardRenderer: (has: boolean) => void;
  filterableColumns: FilterableColumnItem[];
  sortableColumns: SortableColumnItem[];
  currentSortValue: string;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilters?: (keys?: string[]) => void;
  effectiveChips: ActiveFilterChip[];
  fillHeight: boolean;
  maxHeight: boolean | string;
  totalRows: number;
  currentPageIndex: number;
  currentPageSize: number;
  pageCount: number;
  canPrev: boolean;
  canNext: boolean;
  handlePrev: () => void;
  handleNext: () => void;
  handlePageSizeChange: (nextSize: number) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DataViewContext = React.createContext<DataViewContextValue<any> | null>(
  null,
);

function useDataViewContext<TData = unknown>(): DataViewContextValue<TData> {
  const ctx = React.useContext(DataViewContext);
  if (!ctx) {
    throw new Error("DataView sub-components must be used inside <DataView.Root>.");
  }
  return ctx as DataViewContextValue<TData>;
}

/* ── Root ────────────────────────────────────────────────── */
export function DataViewRoot<TData>({
  data,
  columns,
  isLoading = false,
  isFetching = false,
  isError = false,
  errorMessage,
  onRetry,
  searchValue,
  onSearchChange,
  manualPagination = false,
  page = 1,
  pageSize = 20,
  total = 0,
  initialPageSize = 10,
  onPageChange,
  onPageSizeChange,
  manualSorting = false,
  sorting: controlledSorting,
  onSortingChange: onControlledSortingChange,
  enableRowSelection = false,
  rowSelection: controlledRowSelection,
  onRowSelectionChange: onControlledRowSelectionChange,
  getRowId,
  filterValues,
  onFilterChange,
  onResetFilters,
  activeFilterChips,
  defaultView = "table",
  viewStorageKey,
  fillHeight = false,
  maxHeight = false,
  className,
  children,
}: DataViewRootProps<TData>) {
  const [internalGlobalFilter, setInternalGlobalFilter] = React.useState("");
  const [internalSorting, setInternalSorting] = React.useState<SortingState>([]);
  const [internalRowSelection, setInternalRowSelection] =
    React.useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [hasCardRenderer, setHasCardRenderer] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<DataViewMode>(() => {
    if (viewStorageKey && typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem(viewStorageKey);
        if (saved === "table" || saved === "card") return saved;
      } catch {
        // ignore
      }
    }
    return defaultView;
  });

  const isControlledSearch = onSearchChange !== undefined;
  const effectiveSearch = isControlledSearch
    ? (searchValue ?? "")
    : internalGlobalFilter;

  const handleSearchChange = React.useCallback(
    (val: string) => {
      if (isControlledSearch) {
        onSearchChange(val);
      } else {
        setInternalGlobalFilter(val);
      }
    },
    [isControlledSearch, onSearchChange],
  );

  const sorting = controlledSorting ?? internalSorting;
  const setSorting = onControlledSortingChange ?? setInternalSorting;

  const rowSelection = controlledRowSelection ?? internalRowSelection;
  const setRowSelection =
    onControlledRowSelectionChange ?? setInternalRowSelection;

  const canSwitchView = hasCardRenderer;
  const effectiveView: DataViewMode = canSwitchView ? viewMode : "table";

  const handleViewChange = React.useCallback(
    (mode: DataViewMode) => {
      setViewMode(mode);
      if (viewStorageKey && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(viewStorageKey, mode);
        } catch {
          // ignore
        }
      }
    },
    [viewStorageKey],
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter: isControlledSearch ? undefined : internalGlobalFilter,
      rowSelection,
      columnVisibility,
    },
    initialState: {
      pagination: {
        pageSize: manualPagination ? pageSize : initialPageSize,
      },
    },
    enableRowSelection,
    getRowId,
    manualPagination,
    manualSorting,
    pageCount: manualPagination
      ? Math.max(1, Math.ceil(total / Math.max(1, pageSize)))
      : undefined,
    onSortingChange: setSorting,
    onGlobalFilterChange: setInternalGlobalFilter,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: isControlledSearch ? undefined : getFilteredRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getPaginationRowModel: manualPagination
      ? undefined
      : getPaginationRowModel(),
  });

  const currentPageIndex = manualPagination
    ? Math.max(0, page - 1)
    : table.getState().pagination.pageIndex;
  const currentPageSize = manualPagination
    ? pageSize
    : table.getState().pagination.pageSize;
  const totalRows = manualPagination
    ? total
    : table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(
    1,
    Math.ceil(totalRows / Math.max(1, currentPageSize)),
  );

  const canPrev = currentPageIndex > 0;
  const canNext = currentPageIndex + 1 < pageCount;

  const handlePrev = React.useCallback(() => {
    if (!canPrev) return;
    if (manualPagination) {
      onPageChange?.(page - 1);
    } else {
      table.previousPage();
    }
  }, [canPrev, manualPagination, onPageChange, page, table]);

  const handleNext = React.useCallback(() => {
    if (!canNext) return;
    if (manualPagination) {
      onPageChange?.(page + 1);
    } else {
      table.nextPage();
    }
  }, [canNext, manualPagination, onPageChange, page, table]);

  const handlePageSizeChange = React.useCallback(
    (nextSize: number) => {
      if (manualPagination) {
        onPageSizeChange?.(nextSize);
      } else {
        table.setPageSize(nextSize);
      }
    },
    [manualPagination, onPageSizeChange, table],
  );

  const filterableColumns = React.useMemo(
    () =>
      table
        .getAllLeafColumns()
        .filter((col) => Boolean(col.columnDef.meta?.filter))
        .map((col) => ({
          id: col.id,
          title:
            typeof col.columnDef.header === "string"
              ? col.columnDef.header
              : col.id,
          filter: col.columnDef.meta!.filter!,
        })),
    [table],
  );

  const sortableColumns = React.useMemo(
    () =>
      table
        .getAllLeafColumns()
        .filter(
          (col) =>
            col.getCanSort() &&
            typeof col.columnDef.header === "string" &&
            col.columnDef.header.trim() !== "",
        )
        .map((col) => ({
          id: col.id,
          title: col.columnDef.header as string,
        })),
    [table],
  );

  const currentSortValue =
    sorting.length > 0
      ? `${sorting[0].id}:${sorting[0].desc ? "desc" : "asc"}`
      : "";

  const effectiveChips = React.useMemo(
    () =>
      activeFilterChips ??
      buildActiveFilterChips(table.getAllColumns(), filterValues, onFilterChange),
    [activeFilterChips, filterValues, onFilterChange, table],
  );

  const ctxValue: DataViewContextValue<TData> = {
    table,
    isLoading,
    isFetching,
    isError,
    errorMessage,
    onRetry,
    effectiveSearch,
    handleSearchChange,
    effectiveView,
    canSwitchView,
    handleViewChange,
    setHasCardRenderer,
    filterableColumns,
    sortableColumns,
    currentSortValue,
    setSorting,
    filterValues,
    onFilterChange,
    onResetFilters,
    effectiveChips,
    fillHeight,
    maxHeight,
    totalRows,
    currentPageIndex,
    currentPageSize,
    pageCount,
    canPrev,
    canNext,
    handlePrev,
    handleNext,
    handlePageSizeChange,
  };

  return (
    <DataViewContext.Provider value={ctxValue}>
      <div
        className={cn(
          "rounded-xl bg-surface shadow-card p-3 sm:p-4 flex flex-col gap-3 sm:gap-4",
          fillHeight && "sm:flex sm:flex-1 sm:min-h-0 sm:flex-col",
          className,
        )}
      >
        {children}
      </div>
    </DataViewContext.Provider>
  );
}

/* ── Header ──────────────────────────────────────────────── */
export interface DataViewHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function DataViewHeader({
  title,
  description,
  actions,
  className,
}: DataViewHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </div>
        {description && (
          <p className="mt-0.5 text-xs text-foreground-subtle">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

/* ── Toolbar Slot ────────────────────────────────────────── */
export interface DataViewToolbarSlotProps {
  hideSearch?: boolean;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function DataViewToolbarSlot({
  hideSearch = false,
  searchPlaceholder = "Tìm kiếm...",
  filters,
  actions,
  children,
}: DataViewToolbarSlotProps) {
  const ctx = useDataViewContext();
  return (
    <DataViewToolbar
      table={ctx.table}
      hideSearch={hideSearch}
      searchPlaceholder={searchPlaceholder}
      searchValue={ctx.effectiveSearch}
      onSearchChange={ctx.handleSearchChange}
      toolbarFilters={filters}
      toolbarActions={children ?? actions}
      effectiveView={ctx.effectiveView}
      canSwitchView={ctx.canSwitchView}
      onViewChange={ctx.handleViewChange}
      filterableColumns={ctx.filterableColumns}
      sortableColumns={ctx.sortableColumns}
      currentSortValue={ctx.currentSortValue}
      onSortingChange={(next) => ctx.setSorting(next)}
      filterValues={ctx.filterValues}
      onFilterChange={ctx.onFilterChange}
      onResetFilters={ctx.onResetFilters}
      activeChips={ctx.effectiveChips}
    />
  );
}

/* ── Filter Chips Slot ───────────────────────────────────── */
export function DataViewFilterChips() {
  const ctx = useDataViewContext();
  return (
    <ActiveFilterChips
      chips={ctx.effectiveChips}
      onResetFilters={
        ctx.onResetFilters ? () => ctx.onResetFilters?.() : undefined
      }
    />
  );
}

/* ── Content Slot (Mobile CardView + Desktop Table/Card) ─── */
export interface DataViewContentProps<TData> {
  fillHeight?: boolean;
  maxHeight?: boolean | string;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
  onRowClick?: (row: TData) => void;
  renderCard?: (row: TData, ctx: CardRenderContext<TData>) => React.ReactNode;
  renderCardSkeleton?: (index: number) => React.ReactNode;
  cardGridClassName?: string;
}

export function DataViewContent<TData>({
  fillHeight,
  maxHeight,
  emptyMessage = "Không có dữ liệu phù hợp.",
  emptyAction,
  onRowClick,
  renderCard,
  renderCardSkeleton,
  cardGridClassName,
}: DataViewContentProps<TData>) {
  const ctx = useDataViewContext<TData>();

  const hasCard = Boolean(renderCard);
  React.useEffect(() => {
    ctx.setHasCardRenderer(hasCard);
  }, [hasCard, ctx]);

  const effectiveFillHeight = fillHeight ?? ctx.fillHeight;
  const effectiveMaxHeight = maxHeight ?? ctx.maxHeight;
  const maxHeightClass = resolveMaxHeightClass(effectiveMaxHeight);
  const hasActiveFilters =
    ctx.effectiveChips.length > 0 || ctx.effectiveSearch.trim() !== "";
  const handleClearAllFilters = React.useCallback(() => {
    ctx.onResetFilters?.();
    if (ctx.effectiveSearch.trim() !== "") {
      ctx.handleSearchChange("");
    }
  }, [ctx]);

  if (ctx.isError && !ctx.isLoading) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 rounded-xl bg-danger-bg px-4 py-10 text-center text-sm text-danger"
      >
        <WarningCircle className="h-6 w-6" aria-hidden="true" />
        <div className="space-y-1">
          <div className="font-semibold">Không thể tải dữ liệu</div>
          <p className="text-xs opacity-90">
            {ctx.errorMessage ||
              "Đã xảy ra lỗi khi kết nối máy chủ. Vui lòng thử lại."}
          </p>
        </div>
        {ctx.onRetry && (
          <Button variant="outline" size="sm" onClick={ctx.onRetry}>
            Thử lại
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      {ctx.isFetching && !ctx.isLoading && (
        <div
          aria-live="polite"
          className="flex items-center gap-2 rounded-lg bg-surface-subtle px-3 py-1.5 text-xs text-foreground-muted"
        >
          <span
            className="h-2 w-2 animate-pulse rounded-full bg-primary"
            aria-hidden="true"
          />
          <span>Đang làm mới dữ liệu...</span>
        </div>
      )}

      <div
        className={cn(
          "px-3 pb-2 transition-opacity sm:hidden",
          ctx.isFetching && !ctx.isLoading && "opacity-65",
        )}
      >
        <CardView
          table={ctx.table}
          renderCard={renderCard}
          renderCardSkeleton={renderCardSkeleton}
          cardGridClassName={cardGridClassName}
          isLoading={ctx.isLoading}
          emptyMessage={emptyMessage}
          emptyAction={emptyAction}
          hasActiveFilters={hasActiveFilters}
          onClearAllFilters={
            ctx.onResetFilters || ctx.effectiveSearch.trim() !== ""
              ? handleClearAllFilters
              : undefined
          }
          onRowClick={onRowClick}
        />
      </div>

      <div
        className={cn(
          "hidden transition-opacity sm:block",
          effectiveFillHeight && "sm:flex sm:flex-1 sm:min-h-0 sm:flex-col",
          ctx.isFetching && !ctx.isLoading && "opacity-65",
        )}
      >
        {ctx.effectiveView === "card" && renderCard ? (
          <div
            className={cn(
              effectiveFillHeight &&
                "sm:flex-1 sm:min-h-0 sm:overflow-y-auto sm:pr-1",
              !effectiveFillHeight &&
                maxHeightClass &&
                cn("sm:overflow-y-auto sm:pr-1", maxHeightClass),
            )}
          >
            <CardView
              table={ctx.table}
              renderCard={renderCard}
              renderCardSkeleton={renderCardSkeleton}
              cardGridClassName={cardGridClassName}
              isLoading={ctx.isLoading}
              emptyMessage={emptyMessage}
              emptyAction={emptyAction}
              hasActiveFilters={hasActiveFilters}
              onClearAllFilters={
                ctx.onResetFilters || ctx.effectiveSearch.trim() !== ""
                  ? handleClearAllFilters
                  : undefined
              }
              onRowClick={onRowClick}
            />
          </div>
        ) : (
          <TableView
            table={ctx.table}
            isLoading={ctx.isLoading}
            emptyMessage={emptyMessage}
            emptyAction={emptyAction}
            hasActiveFilters={hasActiveFilters}
            onClearAllFilters={
              ctx.onResetFilters || ctx.effectiveSearch.trim() !== ""
                ? handleClearAllFilters
                : undefined
            }
            onRowClick={onRowClick}
            fillHeight={effectiveFillHeight}
            maxHeight={effectiveMaxHeight}
            filterValues={ctx.filterValues}
            onFilterChange={ctx.onFilterChange}
            onResetFilters={ctx.onResetFilters}
          />
        )}
      </div>
    </>
  );
}

/* ── Pagination Slot ─────────────────────────────────────── */
export function DataViewPaginationSlot() {
  const ctx = useDataViewContext();
  return (
    <DataTablePagination
      totalRows={ctx.totalRows}
      currentPageIndex={ctx.currentPageIndex}
      currentPageSize={ctx.currentPageSize}
      pageCount={ctx.pageCount}
      canPrev={ctx.canPrev}
      canNext={ctx.canNext}
      onPrev={ctx.handlePrev}
      onNext={ctx.handleNext}
      onPageSizeChange={ctx.handlePageSizeChange}
    />
  );
}

