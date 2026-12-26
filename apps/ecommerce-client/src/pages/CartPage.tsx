import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Handbag } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { FREE_SHIPPING_THRESHOLD_MINOR, formatVND } from "@/lib/format";
import { toast } from "@/lib/toast";
import { CartItemRow, FreeshipBar, useSmartCart } from "@/features/cart";

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    selectedItems,
    totalQuantity,
    selectedQuantity,
    selectedSubtotal,
    allSelected,
    isLoading,
    updateItem,
    toggleAll,
    removeItem,
    clearCart,
  } = useSmartCart();

  const qualifiesFreeShip =
    selectedSubtotal >= FREE_SHIPPING_THRESHOLD_MINOR;

  return (
    <div className="store-container flex flex-col gap-5 py-4 pb-12 md:py-5 lg:py-6">
      <PageBreadcrumb items={[{ label: "Giỏ hàng" }]} />

      <div className="mobile-gutter flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Giỏ hàng (<span className="price-text">{totalQuantity}</span>)
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Chọn các sản phẩm bạn muốn thanh toán trong đợt đặt hàng này.
          </p>
        </div>

        {items.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await clearCart();
              toast.info("Đã làm trống giỏ hàng.");
            }}
          >
            Làm trống giỏ hàng
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-32 w-full rounded-none sm:rounded-lg" />
            <Skeleton className="h-32 w-full rounded-none sm:rounded-lg" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-none sm:rounded-lg" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Handbag className="h-6 w-6" />}
          title="Chưa có sản phẩm trong giỏ"
          description="Khám phá các sản phẩm chính hãng tại Mart24 và thêm mặt hàng bạn cần vào giỏ hàng."
          action={
            <Button asChild>
              <Link to="/catalog">Tiếp tục mua sắm</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <section className="lg:col-span-8">
            <div className="mobile-bleed-surface px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between border-b border-border pb-3.5 text-sm">
                <label className="inline-flex items-center gap-2.5 font-medium text-foreground cursor-pointer select-none">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) => toggleAll(checked)}
                    aria-label="Chọn tất cả sản phẩm"
                  />
                  <span className="price-text">
                    Chọn tất cả ({items.length} sản phẩm)
                  </span>
                </label>
                <span className="price-text text-xs text-foreground-muted">
                  Đã chọn {selectedItems.length} dòng ({selectedQuantity} món)
                </span>
              </div>

              <div className="divide-y divide-border">
                {items.map((item) => (
                  <CartItemRow
                    key={`${item.id}-${item.skuId}`}
                    item={item}
                    onUpdate={(patch) => updateItem(item, patch)}
                    onRemove={() => removeItem(item)}
                  />
                ))}
              </div>
            </div>
          </section>

          <aside className="lg:col-span-4">
            <div className="mobile-bleed-surface sticky top-24 space-y-5 p-4 sm:p-5">
              <FreeshipBar subtotalMinor={selectedSubtotal} />

              <div className="space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="price-text text-foreground-muted">
                    Tạm tính ({selectedQuantity} sản phẩm)
                  </span>
                  <span className="price-text font-medium text-foreground">
                    {formatVND(selectedSubtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-foreground-muted">Vận chuyển dự kiến</span>
                  <span className="price-text text-foreground">
                    {selectedItems.length === 0
                      ? "—"
                      : qualifiesFreeShip
                        ? "Miễn phí"
                        : "Tính khi thanh toán"}
                  </span>
                </div>

                <div className="flex items-baseline justify-between border-t border-border pt-3">
                  <span className="font-semibold text-foreground">Tổng cộng</span>
                  <span className="price-text text-lg font-bold text-primary">
                    {formatVND(selectedSubtotal)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <Button
                  size="lg"
                  disabled={selectedItems.length === 0}
                  onClick={() => navigate("/checkout")}
                  className="w-full"
                >
                  Tiến hành thanh toán
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <p className="text-center text-xs text-foreground-subtle">
                  Mã giảm giá sẽ được chọn ở bước thanh toán tiếp theo.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
