import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Button } from "../button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../select";

export interface DataTablePaginationProps {
  totalRows: number;
  currentPageIndex: number;
  currentPageSize: number;
  pageCount: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onPageSizeChange: (size: number) => void;
  embedded?: boolean;
}

/**
 * Standard pagination footer shared between TableView and CardView
 */
export function DataTablePagination({
  totalRows,
  currentPageIndex,
  currentPageSize,
  pageCount,
  canPrev,
  canNext,
  onPrev,
  onNext,
  onPageSizeChange,
  embedded = false,
}: DataTablePaginationProps) {
  const stickyDesktop = currentPageSize > 10;

  return (
    <div
      className={cn(
        "sticky bottom-2 z-10 flex items-center justify-between gap-2 rounded-lg bg-surface/95 px-3 py-2 text-xs text-foreground-muted shadow-popover backdrop-blur-sm sm:px-4 sm:py-2.5",
        embedded &&
          "mx-2.5 mb-2.5 sm:mx-0 sm:mb-0 sm:rounded-none sm:rounded-b-lg sm:border-x-0",
        embedded && stickyDesktop && "sm:bottom-0 sm:shadow-sm",
        !stickyDesktop &&
          "sm:static sm:z-auto sm:bg-surface sm:shadow-none sm:backdrop-blur-none",
      )}
    >
      <div className="min-w-0 truncate tabular-nums">
        <span className="hidden sm:inline">Tổng </span>
        <span className="font-semibold text-foreground">{totalRows}</span>
        <span className="hidden sm:inline"> bản ghi</span>
        {" · "}
        <span className="hidden sm:inline">Trang </span>
        <span className="font-semibold text-foreground">
          {currentPageIndex + 1}
        </span>{" "}
        / {pageCount}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline">Hiển thị</span>
          <Select
            value={String(currentPageSize)}
            onValueChange={(val) => onPageSizeChange(Number(val))}
          >
            <SelectTrigger
              aria-label="Số dòng mỗi trang"
              className="h-8 w-[64px] px-2 text-xs sm:w-[72px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 50].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Trang trước"
        >
          <CaretLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Trang sau"
        >
          <CaretRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export { DataTablePagination as DataViewPagination };
