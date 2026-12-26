import {
  DataViewRoot,
  DataViewHeader,
  DataViewToolbarSlot,
  DataViewFilterChips,
  DataViewContent,
  DataViewPaginationSlot,
} from "./data-view";

export const DataView = {
  Root: DataViewRoot,
  Header: DataViewHeader,
  Toolbar: DataViewToolbarSlot,
  FilterChips: DataViewFilterChips,
  Content: DataViewContent,
  Pagination: DataViewPaginationSlot,
};

export {
  DataViewRoot,
  DataViewHeader,
  DataViewToolbarSlot,
  DataViewFilterChips,
  DataViewContent,
  DataViewPaginationSlot,
};
export type {
  DataViewHeaderProps,
  DataViewToolbarSlotProps,
  DataViewContentProps,
} from "./data-view";
export { HeaderColumnFilterPopover } from "./filter-popover";
export type { HeaderColumnFilterPopoverProps } from "./filter-popover";
export { ActiveFilterChips } from "./filter-chips";
export type { ActiveFilterChipsProps } from "./filter-chips";
export { DataTablePagination, DataViewPagination } from "./pagination";
export type { DataTablePaginationProps } from "./pagination";
export type {
  DataViewMode,
  CardRenderContext,
  ColumnFilterSelectOption,
  ColumnFilterTextConfig,
  ColumnFilterNumberRangeConfig,
  ColumnFilterDateRangeConfig,
  ColumnFilterSelectConfig,
  ColumnFilterMultiSelectConfig,
  ColumnFilterConfig,
  ActiveFilterChip,
  DataViewRootProps,
} from "./types";
