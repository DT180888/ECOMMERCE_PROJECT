import type * as React from "react";
import type {
  ColumnDef,
  OnChangeFn,
  RowSelectionState,
  SortingState,
} from "@tanstack/react-table";

/* ── View Mode & Card Render Context ───────────────────── */

export type DataViewMode = "table" | "card";

export interface CardRenderContext {
  isSelected: boolean;
  onToggleSelect: () => void;
  index: number;
}

/* ── Filter Types & Module Augmentation ────────────────── */

export interface ColumnFilterSelectOption {
  label: string;
  value: string;
}

export interface ColumnFilterTextConfig {
  type: "text";
  paramKey: string;
  placeholder?: string;
  label?: string;
}

export interface ColumnFilterNumberRangeConfig {
  type: "number-range";
  minParamKey: string;
  maxParamKey: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  label?: string;
  unit?: string;
}

export interface ColumnFilterDateRangeConfig {
  type: "date-range";
  fromParamKey: string;
  toParamKey: string;
  label?: string;
}

export interface ColumnFilterSelectConfig {
  type: "select";
  paramKey: string;
  options: ColumnFilterSelectOption[];
  placeholder?: string;
  label?: string;
}

export interface ColumnFilterMultiSelectConfig {
  type: "multi-select";
  paramKey: string;
  options: ColumnFilterSelectOption[];
  placeholder?: string;
  label?: string;
  delimiter?: string;
}

export type ColumnFilterConfig =
  | ColumnFilterTextConfig
  | ColumnFilterNumberRangeConfig
  | ColumnFilterDateRangeConfig
  | ColumnFilterSelectConfig
  | ColumnFilterMultiSelectConfig;

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    filter?: ColumnFilterConfig;
  }
}

/* ── Active Filter Chip Spec ───────────────────────────── */

export interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

/* ── DataView / DataTable Props ────────────────────────── */

export interface DataViewProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  toolbarFilters?: React.ReactNode;
  toolbarActions?: React.ReactNode;
  onRowClick?: (row: TData) => void;
  initialPageSize?: number;

  /* Server-side optional controls */
  manualPagination?: boolean;
  page?: number;
  pageSize?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;

  manualSorting?: boolean;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;

  searchValue?: string;
  onSearchChange?: (value: string) => void;
  hideSearch?: boolean;

  isLoading?: boolean;

  enableRowSelection?: boolean;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  getRowId?: (originalRow: TData, index: number) => string;

  /* URL Filter synchronization & Popover integration */
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilters?: (keys?: string[]) => void;
  activeFilterChips?: ActiveFilterChip[];

  /* CardView & ViewMode switcher */
  viewMode?: DataViewMode;
  defaultView?: DataViewMode;
  onViewModeChange?: (mode: DataViewMode) => void;
  renderCard?: (item: TData, ctx: CardRenderContext) => React.ReactNode;
  renderCardSkeleton?: () => React.ReactNode;
  cardGridClassName?: string;
}

export type DataTableProps<TData> = DataViewProps<TData>;
