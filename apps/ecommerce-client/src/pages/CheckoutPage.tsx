import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle,
  CreditCard,
  Money,
  NotePencil,
  QrCode,
  ShoppingCart,
} from "@phosphor-icons/react";
import { Button, EmptyState, Skeleton } from "@/components/ui";
import { useSmartCart } from "@/features/cart";
import {
  AddressSelector,
  OrderSummaryPanel,
  VietQRWidget,
  VoucherPicker,
  useCheckoutPreview,
  useCreateOrder,
  type PaymentMethod,
} from "@/features/checkout";
import { cn } from "@/lib/cn";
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("vietqr");
  const [notes, setNotes] = useState("");
  const [activeVietQrOrder, setActiveVietQrOrder] =
    useState<ActiveVietQrOrder | null>(null);

  const previewQuery = useCheckoutPreview(selectedAddressId, couponCode);
  const createOrderMutation = useCreateOrder();

  if (activeVietQrOrder) {
    return (
      <div className="store-container">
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
      <div className="store-container space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <div className="space-y-6">
            <Skeleton className="h-56 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (selectedItems.length === 0) {
    return (
      <div className="store-container py-8">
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
    if (!selectedAddressId) {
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
        shipToAddressId: selectedAddressId,
        billToAddressId: selectedAddressId,
        notes: orderNotes,
        couponCode: validCoupon,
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
    <div className="store-container">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Thanh toán đơn hàng
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Kiểm tra địa chỉ nhận hàng, phương thức thanh toán và xác nhận đặt hàng.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
        <div className="space-y-6">
          <AddressSelector
            selectedAddressId={selectedAddressId}
            onSelectAddress={setSelectedAddressId}
          />

          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-foreground" weight="duotone" />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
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
                  "flex items-start justify-between gap-3 rounded-lg border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  paymentMethod === "vietqr"
                    ? "border-primary bg-surface-subtle/60"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover/50"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <QrCode className="h-4 w-4 text-foreground" />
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
                  "flex items-start justify-between gap-3 rounded-lg border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  paymentMethod === "cod"
                    ? "border-primary bg-surface-subtle/60"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover/50"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Money className="h-4 w-4 text-foreground" />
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

          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <NotePencil className="h-5 w-5 text-foreground" weight="duotone" />
              <label
                htmlFor="checkout-order-notes"
                className="text-base font-semibold tracking-tight text-foreground"
              >
                Ghi chú đơn hàng
              </label>
            </div>
            <textarea
              id="checkout-order-notes"
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ví dụ: Giao hàng giờ hành chính, gọi trước khi giao..."
              className="w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <VoucherPicker
            couponCode={couponCode}
            appliedCoupon={previewQuery.data?.appliedCoupon}
            isPreviewLoading={
              previewQuery.isLoading || previewQuery.isFetching
            }
            onApplyCoupon={setCouponCode}
          />

          <OrderSummaryPanel
            cartItems={selectedItems}
            selectedSubtotal={selectedSubtotal}
            preview={previewQuery.data}
            isPreviewLoading={previewQuery.isLoading}
            isPreviewFetching={previewQuery.isFetching}
            hasAddress={Boolean(selectedAddressId)}
            paymentMethod={paymentMethod}
            isSubmitting={createOrderMutation.isPending}
            onPlaceOrder={() => void handlePlaceOrder()}
          />
        </aside>
      </div>
    </div>
  );
}
