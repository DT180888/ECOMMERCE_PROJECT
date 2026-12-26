import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Coins,
  CreditCard,
  Lightning,
  Money,
  NotePencil,
  QrCode,
  ShoppingCart,
  Storefront,
  Truck,
} from "@phosphor-icons/react";
import { Button, EmptyState, Skeleton } from "@/components/ui";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { useSmartCart } from "@/features/cart";
import {
  AddressSelector,
  OrderSummaryPanel,
  VietQRWidget,
  VoucherPicker,
  useCheckoutPreview,
  useCreateOrder,
  type PaymentMethod,
  type ShippingMethod,
} from "@/features/checkout";
import { cn } from "@/lib/cn";
import { formatVND } from "@/lib/format";
import { toast } from "@/lib/toast";

interface ActiveVietQrOrder {
  orderId: number;
  orderNumber: string;
  totalMinor: number;
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const {
    selectedItems,
    selectedSubtotal,
    isLoading: isCartLoading,
  } = useSmartCart();

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null
  );
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("EXPRESS");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("vietqr");
  const [notes, setNotes] = useState("");
  const [activeVietQrOrder, setActiveVietQrOrder] =
    useState<ActiveVietQrOrder | null>(null);

  const previewQuery = useCheckoutPreview(
    selectedAddressId,
    couponCode,
    pointsToRedeem,
    shippingMethod
  );
  const createOrderMutation = useCreateOrder();

  if (activeVietQrOrder) {
    return (
      <div className="store-container flex flex-col gap-3 py-0 pb-12 sm:gap-5 sm:py-4 md:py-5 lg:py-6">
        <PageBreadcrumb
          items={[
            { label: "Giỏ hàng", to: "/cart" },
            { label: "Thanh toán" },
          ]}
        />
        <VietQRWidget
          orderId={activeVietQrOrder.orderId}
          orderNumber={activeVietQrOrder.orderNumber}
          totalMinor={activeVietQrOrder.totalMinor}
        />
      </div>
    );
  }

  if (isCartLoading) {
    return (
      <div className="store-container flex flex-col gap-3 py-0 pb-12 sm:gap-5 sm:py-4 md:py-5 lg:py-6">
        <Skeleton className="h-16 w-full rounded-none sm:rounded-lg" />
        <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
          <div className="space-y-5">
            <Skeleton className="h-56 w-full rounded-none sm:rounded-lg" />
            <Skeleton className="h-40 w-full rounded-none sm:rounded-lg" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-48 w-full rounded-none sm:rounded-lg" />
            <Skeleton className="h-72 w-full rounded-none sm:rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="store-container py-8 pb-12">
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8" />}
          title="Chưa có sản phẩm nào được chọn"
          description="Vui lòng chọn ít nhất một sản phẩm trong giỏ hàng trước khi tiến hành thanh toán."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild variant="outline">
                <Link to="/cart">Quay lại giỏ hàng</Link>
              </Button>
              <Button asChild>
                <Link to="/catalog">Khám phá sản phẩm</Link>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    const isPickup = shippingMethod === "PICKUP";
    if (!isPickup && !selectedAddressId) {
      toast.error("Vui lòng chọn địa chỉ giao hàng.");
      return;
    }

    const preview = previewQuery.data;
    const validCoupon = preview?.appliedCoupon ?? null;

    const orderNotes =
      paymentMethod === "cod"
        ? [notes.trim(), "[COD] Thanh toán khi nhận hàng"]
            .filter(Boolean)
            .join(" — ")
        : notes.trim() || null;

    try {
      const created = await createOrderMutation.mutateAsync({
        shipToAddressId: isPickup ? null : selectedAddressId,
        billToAddressId: isPickup ? null : selectedAddressId,
        notes: orderNotes,
        couponCode: validCoupon,
        pointsToRedeem: preview?.pointsRedeemed ?? pointsToRedeem,
        shippingMethod,
        paymentMethod: paymentMethod === "cod" ? "COD" : "VIETQR",
      });

      if (paymentMethod === "cod") {
        navigate(`/payment-result?orderId=${created.orderId}&status=cod`, {
          replace: true,
        });
        return;
      }

      setActiveVietQrOrder({
        orderId: created.orderId,
        orderNumber: created.orderNumber,
        totalMinor: preview?.totalMinor ?? selectedSubtotal,
      });
    } catch {
      // Error toast is already handled by useCreateOrder
    }
  };

  return (
    <div className="store-container flex flex-col gap-3 py-0 pb-12 sm:gap-5 sm:py-4 md:py-5 lg:py-6">
      <PageBreadcrumb
        items={[
          { label: "Giỏ hàng", to: "/cart" },
          { label: "Thanh toán" },
        ]}
      />

      <div className="mobile-bleed-surface px-4 py-4 sm:px-5">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Thanh toán đơn hàng
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Kiểm tra địa chỉ nhận hàng, phương thức thanh toán và xác nhận đặt hàng.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_420px] lg:items-start">
        <div className="space-y-5">
          {shippingMethod === "PICKUP" ? (
            <section className="mobile-bleed-surface p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Storefront className="h-5 w-5 text-primary" weight="duotone" />
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Nhận trực tiếp tại cửa hàng (Click &amp; Collect)
                </h2>
              </div>
              <p className="mt-1.5 text-xs text-foreground-muted">
                Không cần chọn địa chỉ giao hàng. Đơn hàng sẽ được chuẩn bị sẵn tại quầy sau khoảng 15 phút.
              </p>
            </section>
          ) : (
            <AddressSelector
              selectedAddressId={selectedAddressId}
              onSelectAddress={setSelectedAddressId}
            />
          )}

          <section className="mobile-bleed-surface p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <Truck className="h-5 w-5 text-primary" weight="duotone" />
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Phương thức giao hàng
              </h2>
            </div>

            <div
              className="grid gap-3 sm:grid-cols-3"
              role="radiogroup"
              aria-label="Chọn phương thức giao hàng"
            >
              {(
                [
                  {
                    id: "EXPRESS" as ShippingMethod,
                    title: "Giao hỏa tốc",
                    desc: "30 - 60 phút nội thành",
                    Icon: Lightning,
                  },
                  {
                    id: "STANDARD" as ShippingMethod,
                    title: "Giao tiêu chuẩn",
                    desc: "1 - 3 ngày làm việc",
                    Icon: Truck,
                  },
                  {
                    id: "PICKUP" as ShippingMethod,
                    title: "Nhận tại cửa hàng",
                    desc: "Miễn phí • Lấy sau 15 phút",
                    Icon: Storefront,
                  },
                ] as const
              ).map(({ id, title, desc, Icon }) => {
                const selected = shippingMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setShippingMethod(id)}
                    className={cn(
                      "flex items-start justify-between gap-2 rounded-md border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary bg-primary-soft"
                        : "border-border bg-surface hover:border-border-strong hover:bg-surface-subtle"
                    )}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Icon
                          className={cn(
                            "h-4 w-4",
                            selected ? "text-primary" : "text-foreground"
                          )}
                        />
                        <span className="text-sm font-semibold text-foreground">
                          {title}
                        </span>
                      </div>
                      <p className="text-xs text-foreground-muted">{desc}</p>
                    </div>
                    {selected ? (
                      <CheckCircle
                        className="h-4 w-4 shrink-0 text-primary"
                        weight="fill"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mobile-bleed-surface p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" weight="duotone" />
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                Phương thức thanh toán
              </h2>
            </div>

            <div
              className="grid gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Chọn phương thức thanh toán"
            >
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === "vietqr"}
                onClick={() => setPaymentMethod("vietqr")}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-md border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  paymentMethod === "vietqr"
                    ? "border-primary bg-primary-soft"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-subtle"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <QrCode
                      className={cn(
                        "h-4 w-4",
                        paymentMethod === "vietqr"
                          ? "text-primary"
                          : "text-foreground"
                      )}
                    />
                    <span className="text-sm font-semibold text-foreground">
                      Chuyển khoản VietQR
                    </span>
                  </div>
                  <p className="text-xs text-foreground-muted">
                    Quét mã QR ngân hàng, xác nhận tự động 24/7.
                  </p>
                </div>
                {paymentMethod === "vietqr" ? (
                  <CheckCircle
                    className="h-5 w-5 shrink-0 text-primary"
                    weight="fill"
                  />
                ) : (
                  <span className="h-5 w-5 shrink-0 rounded-full border border-border-strong bg-surface" />
                )}
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === "cod"}
                onClick={() => setPaymentMethod("cod")}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-md border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  paymentMethod === "cod"
                    ? "border-primary bg-primary-soft"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-subtle"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Money
                      className={cn(
                        "h-4 w-4",
                        paymentMethod === "cod"
                          ? "text-primary"
                          : "text-foreground"
                      )}
                    />
                    <span className="text-sm font-semibold text-foreground">
                      Thanh toán khi nhận hàng (COD)
                    </span>
                  </div>
                  <p className="text-xs text-foreground-muted">
                    Thanh toán tiền mặt cho nhân viên giao hàng.
                  </p>
                </div>
                {paymentMethod === "cod" ? (
                  <CheckCircle
                    className="h-5 w-5 shrink-0 text-primary"
                    weight="fill"
                  />
                ) : (
                  <span className="h-5 w-5 shrink-0 rounded-full border border-border-strong bg-surface" />
                )}
              </button>
            </div>
          </section>

          <section className="mobile-bleed-surface p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <NotePencil className="h-5 w-5 text-primary" weight="duotone" />
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                <label htmlFor="checkout-order-notes">Ghi chú đơn hàng</label>
              </h2>
            </div>
            <textarea
              id="checkout-order-notes"
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ví dụ: Giao hàng giờ hành chính, gọi trước khi giao..."
              className="w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <VoucherPicker
            couponCode={couponCode}
            appliedCoupon={previewQuery.data?.appliedCoupon}
            isPreviewLoading={
              previewQuery.isLoading || previewQuery.isFetching
            }
            onApplyCoupon={setCouponCode}
          />

          {(previewQuery.data?.availablePoints ?? 0) > 0 && (
            <section className="mobile-bleed-surface p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-primary" weight="duotone" />
                  <h3 className="text-sm font-bold tracking-tight text-foreground">
                    Dùng điểm thưởng Loyalty
                  </h3>
                </div>
                <span className="text-xs font-medium text-foreground-muted">
                  Hiện có:{" "}
                  <strong className="price-text font-semibold text-foreground">
                    {(previewQuery.data?.availablePoints ?? 0).toLocaleString(
                      "vi-VN"
                    )}
                  </strong>{" "}
                  điểm
                </span>
              </div>
              <p className="price-text mt-1 text-xs text-foreground-subtle">
                1 điểm ={" "}
                {formatVND(previewQuery.data?.pointValueMinor ?? 1000)} · Tối đa{" "}
                {(
                  previewQuery.data?.maxRedeemablePoints ?? 0
                ).toLocaleString("vi-VN")}{" "}
                điểm cho đơn này (tối đa 50% giá trị hàng).
              </p>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={previewQuery.data?.maxRedeemablePoints ?? 0}
                  value={pointsToRedeem}
                  onChange={(e) => {
                    const max = previewQuery.data?.maxRedeemablePoints ?? 0;
                    const parsed = Math.max(
                      0,
                      Math.floor(Number(e.target.value) || 0)
                    );
                    setPointsToRedeem(Math.min(parsed, max));
                  }}
                  aria-label="Số điểm muốn sử dụng"
                  className="price-text h-9 w-full rounded-md border border-border bg-surface px-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setPointsToRedeem(
                      previewQuery.data?.maxRedeemablePoints ?? 0
                    )
                  }
                >
                  Dùng tối đa
                </Button>
                {pointsToRedeem > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setPointsToRedeem(0)}
                  >
                    Bỏ
                  </Button>
                )}
              </div>
            </section>
          )}

          <OrderSummaryPanel
            cartItems={selectedItems}
            selectedSubtotal={selectedSubtotal}
            preview={previewQuery.data}
            isPreviewLoading={previewQuery.isLoading}
            isPreviewFetching={previewQuery.isFetching}
            hasAddress={
              shippingMethod === "PICKUP" || Boolean(selectedAddressId)
            }
            paymentMethod={paymentMethod}
            isSubmitting={createOrderMutation.isPending}
            onPlaceOrder={() => void handlePlaceOrder()}
          />
        </aside>
      </div>
    </div>
  );
}
