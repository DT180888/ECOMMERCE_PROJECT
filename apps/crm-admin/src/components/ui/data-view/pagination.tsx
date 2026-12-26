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
  className?: string;
}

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
  className,
}: DataTablePaginationProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-between gap-3 text-xs text-foreground-muted",
        className,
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
        / {Math.max(1, pageCount)}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline">Hiển thị</span>
          <Select
            value={String(currentPageSize)}
            onValueChange={(val) => onPageSizeChange(Number(val))}
          >
            <SelectTrigger
              aria-label="Số dòng mỗi trang"
              className="h-8 w-[68px] px-2.5 text-xs"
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
