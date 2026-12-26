import type * as React from "react";
import type {
  ColumnDef,
  OnChangeFn,
  RowData,
  RowSelectionState,
  SortingState,
} from "@tanstack/react-table";

export type DataViewMode = "table" | "card";

export interface CardRenderContext<TData> {
  row: TData;
  index: number;
  isSelected: boolean;
  toggleSelected: () => void;
}

export interface ColumnFilterSelectOption {
  label: string;
  value: string;
}

export interface ColumnFilterTextConfig {
  type: "text";
  key: string;
  placeholder?: string;
}

export interface ColumnFilterNumberRangeConfig {
  type: "number-range";
  minKey: string;
  maxKey: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
}

export interface ColumnFilterDateRangeConfig {
  type: "date-range";
  fromKey: string;
  toKey: string;
}

export interface ColumnFilterSelectConfig {
  type: "select";
  key: string;
  options: ColumnFilterSelectOption[];
}

export interface ColumnFilterMultiSelectConfig {
  type: "multi-select";
  key: string;
  options: ColumnFilterSelectOption[];
}

export type ColumnFilterConfig =
  | ColumnFilterTextConfig
  | ColumnFilterNumberRangeConfig
  | ColumnFilterDateRangeConfig
  | ColumnFilterSelectConfig
  | ColumnFilterMultiSelectConfig;

export interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    filter?: ColumnFilterConfig;
  }
}

export interface DataViewRootProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  isLoading?: boolean;
  isFetching?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;

  /* Search */
  searchValue?: string;
  onSearchChange?: (value: string) => void;

  /* Pagination */
  manualPagination?: boolean;
  page?: number;
  pageSize?: number;
  total?: number;
  initialPageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;

  /* Sorting */
  manualSorting?: boolean;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;

  /* Selection */
  enableRowSelection?: boolean;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  getRowId?: (originalRow: TData, index: number) => string;

  /* Column Filters & Chips */
  filterValues?: Record<string, string | undefined>;
  onFilterChange?: (patch: Record<string, string | undefined>) => void;
  onResetFilters?: (keys?: string[]) => void;
  activeFilterChips?: ActiveFilterChip[];

  /* View Mode */
  defaultView?: DataViewMode;
  viewStorageKey?: string;

  /* Layout */
  fillHeight?: boolean;
  /** Giới hạn chiều cao vùng cuộn bảng trên desktop (mặc định sm:max-h-[460px] khi true) */
  maxHeight?: boolean | string;
  className?: string;

  children: React.ReactNode;
}
