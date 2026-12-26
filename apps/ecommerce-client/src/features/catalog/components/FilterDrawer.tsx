import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { CATALOG_SORT_OPTIONS } from "../filterParams";
import { FilterSidebar } from "./FilterSidebar";
import type { CatalogQueryParams } from "../types";

export interface FilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  params: CatalogQueryParams;
  onChange: (patch: Partial<CatalogQueryParams>) => void;
  onReset: () => void;
  totalCount?: number;
}

export function FilterDrawer({
  open,
  onOpenChange,
  params,
  onChange,
  onReset,
  totalCount,
}: FilterDrawerProps) {
  const normalizedSort =
    params.sortBy === "newest" ? "created_desc" : params.sortBy || "created_desc";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        title="Sắp xếp & Bộ lọc"
        className="max-w-xs p-0"
      >
        <div className="flex h-full flex-col">
          <div className="flex-1 overflow-y-auto p-4">
            {/* Mobile Sort Section */}
            <div className="mb-4 border-b border-border pb-4 md:hidden">
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-foreground">
                Sắp xếp theo
              </p>
              <div className="grid grid-cols-2 gap-2">
                {CATALOG_SORT_OPTIONS.map((opt) => {
                  const active = normalizedSort === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChange({ sortBy: opt.value })}
                      className={cn(
                        "inline-flex min-h-[36px] items-center justify-center rounded-md border px-2.5 py-1.5 text-center text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "border-primary/40 bg-primary-soft font-semibold text-primary"
                          : "border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <FilterSidebar
              params={params}
              onChange={(patch) => {
                onChange(patch);
              }}
              onReset={() => {
                onReset();
                onOpenChange(false);
              }}
            />
          </div>

          <div className="shrink-0 border-t border-border bg-surface p-3.5">
            <Button
              type="button"
              className="w-full"
              onClick={() => onOpenChange(false)}
            >
              {totalCount !== undefined
                ? `Xem ${totalCount} sản phẩm`
                : "Áp dụng bộ lọc"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
