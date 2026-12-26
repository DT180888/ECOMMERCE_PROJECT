import * as React from "react";
import type { SortingState, Table as TanStackTable } from "@tanstack/react-table";
import {
  Funnel,
  List,
  MagnifyingGlass,
  SlidersHorizontal,
  SquaresFour,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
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
import { HeaderColumnFilterPopover } from "./filter-popover";
import type {
  ActiveFilterChip,
  ColumnFilterConfig,
  DataViewMode,
} from "./types";

export interface FilterableColumnItem {
  id: string;
  title: string;
  filter: ColumnFilterConfig;
}

export interface SortableColumnItem {
  id: string;
  title: string;
}

export interface DataViewToolbarProps<TData> {
  table: TanStackTable<TData>;
  hideSearch: boolean;
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (val: string) => void;
  toolbarFilters?: React.ReactNode;
  toolbarActions?: React.ReactNode;
  effectiveView: DataViewMode;
  canSwitchView: boolean;
  onViewChange: (mode: DataViewMode) => void;
  filterableColumns: FilterableColumnItem[];
  sortableColumns: SortableColumnItem[];
  currentSortValue: string;
  onSortingChange: (sorting: SortingState) => void;
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilters?: (keys?: string[]) => void;
  activeChips: ActiveFilterChip[];
}

export function DataViewToolbar<TData>({
  table,
  hideSearch,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  toolbarFilters,
  toolbarActions,
  effectiveView,
  canSwitchView,
  onViewChange,
  filterableColumns,
  sortableColumns,
  currentSortValue,
  onSortingChange,
  filterValues,
  onFilterChange,
  onResetFilters,
  activeChips,
}: DataViewToolbarProps<TData>) {
  const [localSearch, setLocalSearch] = React.useState(searchValue);
  const onSearchChangeRef = React.useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;

  React.useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  React.useEffect(() => {
    if (localSearch === searchValue) return;
    const timer = window.setTimeout(() => {
      onSearchChangeRef.current(localSearch);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [localSearch, searchValue]);

  const hideableColumns = table
    .getAllLeafColumns()
    .filter((col) => col.getCanHide() && typeof col.columnDef.header === "string" && col.columnDef.header.trim() !== "");
  const visibleHideableCount = hideableColumns.filter((col) =>
    col.getIsVisible(),
  ).length;
  const hasHiddenColumns = visibleHideableCount < hideableColumns.length;

  const hasLeftControls = !hideSearch || Boolean(toolbarFilters);
  const hasRightControls =
    filterableColumns.length > 0 ||
    sortableColumns.length > 0 ||
    hideableColumns.length > 0 ||
    canSwitchView ||
    Boolean(toolbarActions);

  if (!hasLeftControls && !hasRightControls) return null;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-[220px] flex-1 flex-wrap items-center gap-2.5">
        {!hideSearch && (
          <div className="relative w-full sm:w-72">
            <MagnifyingGlass
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-subtle"
              aria-hidden="true"
            />
            <Input
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className={cn("pl-9", localSearch && "pr-8")}
            />
            {localSearch && (
              <button
                type="button"
                aria-label="Xóa tìm kiếm"
                onClick={() => {
                  setLocalSearch("");
                  onSearchChange("");
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-foreground-subtle transition-colors hover:bg-surface-hover hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        {toolbarFilters}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filterableColumns.length > 0 && (
          <div className={effectiveView === "card" ? undefined : "sm:hidden"}>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="md" className="text-xs">
                  <Funnel className="h-3.5 w-3.5" aria-hidden="true" />
                  Bộ lọc
                  {activeChips.length > 0 && (
                    <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-soft px-1 text-[10px] font-semibold text-primary-ink tabular-nums">
                      {activeChips.length}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 space-y-2 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Bộ lọc dữ liệu
                  </span>
                  {onResetFilters && activeChips.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onResetFilters()}
                      className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      Xóa tất cả
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  {filterableColumns.map((col) => (
                    <div
                      key={col.id}
                      className="flex items-center justify-between rounded-lg px-2 py-1 text-xs text-foreground hover:bg-surface-subtle"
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
                  onSortingChange([]);
                } else {
                  const [id, dir] = val.split(":");
                  onSortingChange([{ id, desc: dir === "desc" }]);
                }
              }}
            >
              <SelectTrigger
                aria-label="Sắp xếp"
                className="h-9 w-auto min-w-[152px] text-xs"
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

        {effectiveView === "table" && hideableColumns.length > 0 && (
          <div className="hidden sm:block">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="md" className="text-xs">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Cột hiển thị
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-56 p-3">
                <div className="mb-2 flex items-center justify-between px-1.5">
                  <span className="text-xs font-semibold text-foreground-muted">
                    Ẩn / hiện cột
                  </span>
                  {hasHiddenColumns && (
                    <button
                      type="button"
                      onClick={() => {
                        for (const c of hideableColumns) {
                          c.toggleVisibility(true);
                        }
                      }}
                      className="cursor-pointer rounded text-[11px] font-medium text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    >
                      Hiện tất cả
                    </button>
                  )}
                </div>
                <div className="max-h-60 space-y-1 overflow-y-auto">
                  {hideableColumns.map((col) => {
                    const isVisible = col.getIsVisible();
                    const isLastVisible = isVisible && visibleHideableCount <= 1;
                    return (
                      <label
                        key={col.id}
                        className={cn(
                          "flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-foreground",
                          isLastVisible
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer hover:bg-surface-subtle",
                        )}
                      >
                        <Checkbox
                          checked={isVisible}
                          disabled={isLastVisible}
                          onCheckedChange={(checked) => {
                            if (!checked && isLastVisible) return;
                            col.toggleVisibility(checked);
                          }}
                        />
                        <span className="truncate">
                          {typeof col.columnDef.header === "string"
                            ? col.columnDef.header
                            : col.id}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}

        {canSwitchView && (
          <div
            role="group"
            aria-label="Chế độ hiển thị"
            className="hidden h-9 items-center gap-0.5 rounded-md border border-border bg-surface-subtle p-1 sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => onViewChange("table")}
              aria-pressed={effectiveView === "table"}
              className={cn(
                "inline-flex h-full items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                effectiveView === "table"
                  ? "bg-primary-soft font-semibold text-primary-ink"
                  : "text-foreground-muted hover:text-foreground",
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              Bảng
            </button>
            <button
              type="button"
              onClick={() => onViewChange("card")}
              aria-pressed={effectiveView === "card"}
              className={cn(
                "inline-flex h-full items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                effectiveView === "card"
                  ? "bg-primary-soft font-semibold text-primary-ink"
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
  );
}
