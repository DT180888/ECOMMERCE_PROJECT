import { useNavigate } from "react-router-dom";
import { Handbag } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatVND } from "@/lib/format";
import { useCartDrawerStore } from "../drawerStore";
import { useSmartCart } from "../useSmartCart";
import { CartItemRow } from "./CartItemRow";
import { FreeshipBar } from "./FreeshipBar";

export function CartDrawer() {
  const navigate = useNavigate();
  const { isOpen, setOpen, closeDrawer } = useCartDrawerStore();
  const {
    items,
    selectedItems,
    totalQuantity,
    selectedSubtotal,
    allSelected,
    isLoading,
    updateItem,
    toggleAll,
    removeItem,
  } = useSmartCart();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        title={`Giỏ hàng (${totalQuantity})`}
        className="max-w-md"
      >
        {items.length > 0 && (
          <div className="border-b border-border bg-surface-subtle px-5 py-3 space-y-2.5">
            <FreeshipBar subtotalMinor={selectedSubtotal} />
            <div className="flex items-center justify-between pt-0.5 text-xs text-foreground-muted">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(checked) => toggleAll(checked)}
                  aria-label="Chọn tất cả sản phẩm trong giỏ"
                />
                <span>Chọn tất cả ({items.length})</span>
              </label>
              <span>Đã chọn {selectedItems.length} sản phẩm</span>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {isLoading ? (
            <div className="space-y-4 py-3">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
            </div>
          ) : items.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={<Handbag className="h-6 w-6" />}
                title="Giỏ hàng đang trống"
                description="Khám phá các thiết kế tối giản mới nhất và thêm sản phẩm bạn yêu thích vào giỏ."
                action={
                  <Button
                    variant="primary"
                    onClick={() => {
                      closeDrawer();
                      navigate("/catalog");
                    }}
                  >
                    Khám phá sản phẩm
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-border-subtle">
              {items.map((item) => (
                <CartItemRow
                  key={`${item.id}-${item.skuId}`}
                  item={item}
                  compact
                  onNavigate={closeDrawer}
                  onUpdate={(patch) => updateItem(item, patch)}
                  onRemove={() => removeItem(item)}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-surface px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground-muted">
                Tạm tính ({selectedItems.length} sản phẩm)
              </span>
              <span className="price-text text-base font-semibold text-foreground">
                {formatVND(selectedSubtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                onClick={() => {
                  closeDrawer();
                  navigate("/cart");
                }}
              >
                Xem giỏ hàng
              </Button>
              <Button
                variant="primary"
                disabled={selectedItems.length === 0}
                onClick={() => {
                  closeDrawer();
                  navigate("/checkout");
                }}
              >
                Thanh toán
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
