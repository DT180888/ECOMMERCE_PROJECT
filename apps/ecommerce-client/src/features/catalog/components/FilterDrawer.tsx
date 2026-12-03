import { Sheet, SheetContent } from "@/components/ui/sheet";
import { FilterSidebar } from "./FilterSidebar";
import type { CatalogQueryParams } from "../types";

export interface FilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  params: CatalogQueryParams;
  onChange: (patch: Partial<CatalogQueryParams>) => void;
  onReset: () => void;
}

export function FilterDrawer({
  open,
  onOpenChange,
  params,
  onChange,
  onReset,
}: FilterDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        title="Bộ lọc sản phẩm"
        className="max-w-xs"
      >
        <div className="p-5">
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
      </SheetContent>
    </Sheet>
  );
}
