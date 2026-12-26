import { useMemo } from "react";
import { ShoppingBag, SpinnerGap, Truck } from "@phosphor-icons/react";
import { Button, Skeleton } from "@/components/ui";
import type { SmartCartItem } from "@/features/cart";
import { formatVND } from "@/lib/format";
import { buildImgSrc, FALLBACK_PRODUCT_IMAGE } from "@/lib/media";
import type { CheckoutPreviewResponse, PaymentMethod } from "../types";

interface OrderSummaryPanelProps {
  cartItems: SmartCartItem[];
  selectedSubtotal: number;
  preview: CheckoutPreviewResponse | undefined;
  isPreviewLoading: boolean;
  isPreviewFetching: boolean;
  hasAddress: boolean;
  paymentMethod: PaymentMethod;
  isSubmitting: boolean;
  onPlaceOrder: () => void;
}

interface SummaryDisplayItem {
  skuId: number;
  productName: string;
  skuLabel: string;
  quantity: number;
  lineTotalMinor: number;
  imageUrl?: string | null;
}

export function OrderSummaryPanel({
  cartItems,
  selectedSubtotal,
  preview,
  isPreviewLoading,
  isPreviewFetching,
  hasAddress,
  paymentMethod,
  isSubmitting,
  onPlaceOrder,
}: OrderSummaryPanelProps) {
  const imageBySkuId = useMemo(() => {
    const map = new Map<number, string | null | undefined>();
    for (const item of cartItems) {
      map.set(item.skuId, item.imageUrl);
    }
    return map;
  }, [cartItems]);

  const displayItems = useMemo<SummaryDisplayItem[]>(() => {
    if (preview?.items && preview.items.length > 0) {
      return preview.items.map((item) => ({
        skuId: item.skuId,
        productName: item.productName,
        skuLabel: item.skuCode,
        quantity: item.quantity,
        lineTotalMinor: item.lineTotalMinor,
        imageUrl: imageBySkuId.get(item.skuId),
      }));
    }

    return cartItems.map((item) => ({
      skuId: item.skuId,
      productName: item.productName,
      skuLabel: item.skuLabel,
      quantity: item.quantity,
      lineTotalMinor: item.unitPrice * item.quantity,
      imageUrl: item.imageUrl,
    }));
  }, [preview?.items, cartItems, imageBySkuId]);

  const subtotalMinor = preview?.subtotalMinor ?? selectedSubtotal;
  const discountMinor = preview?.discountMinor ?? 0;
  const loyaltyDiscountMinor = preview?.loyaltyDiscountMinor ?? 0;
  const shippingMinor = preview?.shippingMinor ?? null;
  const totalMinor =
    preview?.totalMinor ??
    Math.max(0, subtotalMinor - discountMinor - loyaltyDiscountMinor);

  const canPlaceOrder =
    hasAddress && displayItems.length > 0 && !isSubmitting && !isPreviewLoading;

  return (
    <section className="mobile-bleed-surface p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-primary" weight="duotone" />
          <h3 className="price-text text-sm font-bold tracking-tight text-foreground">
            Tóm tắt đơn hàng ({displayItems.length})
          </h3>
        </div>
        {isPreviewFetching ? (
          <span className="inline-flex items-center gap-1 text-xs text-foreground-subtle">
            <SpinnerGap className="h-3.5 w-3.5 animate-spin" />
            Đang tính...
          </span>
        ) : null}
      </div>

      <div className="divide-y divide-border">
        {displayItems.map((item) => (
          <div key={item.skuId} className="flex items-start gap-3 py-3 first:pt-0">
            <div className="relative h-14 w-14 shrink-0">
              <div className="h-full w-full overflow-hidden rounded-md border border-border bg-surface">
                <img
                  src={buildImgSrc(item.imageUrl)}
                  alt={item.productName}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                />
              </div>
              <span className="price-text absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {item.quantity}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium text-foreground">
                {item.productName}
              </p>
              {item.skuLabel ? (
                <p className="mt-0.5 text-xs text-foreground-subtle">
                  {item.skuLabel}
                </p>
              ) : null}
            </div>

            <span className="price-text shrink-0 text-sm font-semibold text-foreground">
              {formatVND(item.lineTotalMinor)}
            </span>
          </div>
        ))}
      </div>

      {preview?.shippingTier || preview?.estimatedDelivery ? (
        <div className="mt-3 flex items-center gap-2 rounded-md border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground-muted">
          <Truck className="h-4 w-4 shrink-0 text-primary" />
          <span>
            {preview.shippingTier ?? "Giao hàng tiêu chuẩn"}
            {preview.estimatedDelivery
              ? ` · Dự kiến ${preview.estimatedDelivery}`
              : ""}
          </span>
        </div>
      ) : null}

      <div className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between text-foreground-muted">
          <span>Tạm tính</span>
          <span className="font-medium text-foreground price-text">
            {formatVND(subtotalMinor)}
          </span>
        </div>

        <div className="flex items-center justify-between text-foreground-muted">
          <span>Phí vận chuyển</span>
          {!hasAddress ? (
            <span className="text-xs text-foreground-subtle">
              Chọn địa chỉ để tính
            </span>
          ) : isPreviewLoading ? (
            <Skeleton className="h-4 w-16" />
          ) : (
            <span className="font-medium text-foreground price-text">
              {shippingMinor === 0 ? "Miễn phí" : formatVND(shippingMinor)}
            </span>
          )}
        </div>

        {discountMinor > 0 ? (
          <div className="flex items-center justify-between text-success">
            <span>
              {preview?.appliedAutoPromotionName
                ? `Ưu đãi tự động (${preview.appliedAutoPromotionName})`
                : "Giảm giá mã ưu đãi"}
            </span>
            <span className="font-medium price-text">
              -{formatVND(discountMinor)}
            </span>
          </div>
        ) : null}

        {loyaltyDiscountMinor > 0 ? (
          <div className="flex items-center justify-between text-success">
            <span className="price-text">
              Giảm từ điểm thưởng ({preview?.pointsRedeemed ?? 0} điểm)
            </span>
            <span className="price-text font-medium">
              -{formatVND(loyaltyDiscountMinor)}
            </span>
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="text-base font-semibold text-foreground">
            Tổng cộng
          </span>
          {isPreviewLoading && hasAddress ? (
            <Skeleton className="h-6 w-28 rounded-sm" />
          ) : (
            <span className="price-text text-lg font-bold text-primary">
              {formatVND(totalMinor)}
            </span>
          )}
        </div>
      </div>

      <Button
        type="button"
        size="lg"
        className="mt-5 w-full"
        disabled={!canPlaceOrder}
        onClick={onPlaceOrder}
      >
        {isSubmitting ? (
          <>
            <SpinnerGap className="h-4 w-4 animate-spin" />
            Đang xử lý đơn hàng...
          </>
        ) : paymentMethod === "vietqr" ? (
          "Đặt hàng & Tạo mã VietQR"
        ) : (
          "Đặt hàng (Thanh toán COD)"
        )}
      </Button>

      {!hasAddress ? (
        <p className="mt-2 text-center text-xs text-foreground-subtle">
          Vui lòng chọn hoặc thêm địa chỉ giao hàng để tiếp tục.
        </p>
      ) : null}
    </section>
  );
}
