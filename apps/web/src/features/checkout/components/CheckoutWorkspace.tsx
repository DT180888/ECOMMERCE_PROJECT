"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CreditCard,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkle,
  Ticket,
  Truck,
} from "@phosphor-icons/react";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/cn";
import { formatVND } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AddressFormDialog } from "@/features/account/components/AddressFormDialog";
import { useCheckoutOrchestrator } from "@/features/checkout/useCheckoutOrchestrator";
import { VietQrMonitor } from "@/features/checkout/components/VietQrMonitor";
import type { PaymentMethod, ShippingMethod } from "@/features/checkout/types";

export function CheckoutWorkspace() {
  const router = useRouter();
  const { user, initialized, isLoading } = useSession();
  const authLoading = !initialized || isLoading;
  const [addressDialogOpen, setAddressDialogOpen] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth/login?redirect=/checkout");
    }
  }, [authLoading, user, router]);

  const checkout = useCheckoutOrchestrator(Boolean(user));

  if (authLoading || !user) {
    return (
      <div className="store-container py-8">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_390px]">
          <div className="space-y-5">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (checkout.activeOrderId && checkout.paymentData) {
    return (
      <div className="store-container py-8">
        <VietQrMonitor
          orderId={checkout.activeOrderId}
          payment={checkout.paymentData}
          fallbackAmountMinor={
            checkout.preview?.totalMinor ??
            checkout.summary.selectedSubtotalMinor
          }
        />
      </div>
    );
  }

  if (checkout.selectedItems.length === 0) {
    return (
      <div className="store-container py-10">
        <EmptyState
          title="Chưa có món nào được chọn để thanh toán"
          description="Quay lại giỏ hàng để tích chọn ít nhất một sản phẩm trước khi chốt đơn."
          action={
            <Button asChild>
              <Link href="/cart">Quay lại giỏ hàng</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const loyaltyBalance =
    checkout.loyalty?.availablePoints ?? checkout.loyalty?.pointsBalance ?? 0;
  const subtotal =
    checkout.preview?.subtotalMinor ?? checkout.summary.selectedSubtotalMinor;
  const shippingFee = checkout.preview?.shippingFeeMinor ?? 0;
  const couponDiscount =
    checkout.preview?.couponDiscountMinor ??
    checkout.preview?.discountMinor ??
    0;
  const loyaltyDiscount = checkout.preview?.loyaltyDiscountMinor ?? 0;
  const total =
    checkout.preview?.totalMinor ??
    Math.max(0, subtotal + shippingFee - couponDiscount - loyaltyDiscount);

  return (
    <div className="store-container py-6 pb-28 md:py-8 lg:pb-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_390px] lg:items-start">
        {/* Left Open Workbench (Zero Stacked Card Boxes) */}
        <div className="space-y-8">
          {/* 1. Delivery Address */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
                Địa chỉ nhận hàng
              </h2>
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={() => setAddressDialogOpen(true)}
              >
                <Plus size={14} weight="bold" />
                Địa chỉ mới
              </Button>
            </div>

            {checkout.addressesLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : checkout.addresses.length === 0 ? (
              <div className="rounded-2xl bg-surface-subtle p-5 text-sm text-fg-muted">
                <p>Bạn chưa lưu địa chỉ giao hàng nào cho tài khoản này.</p>
                <Button
                  type="button"
                  size="sm"
                  className="mt-3"
                  onClick={() => setAddressDialogOpen(true)}
                >
                  Thêm địa chỉ nhận hàng
                </Button>
              </div>
            ) : (
              <div className="grid gap-2.5">
                {checkout.addresses.map((addr) => {
                  const selected = checkout.shipToAddressId === addr.id;
                  return (
                    <label
                      key={addr.id}
                      className={cn(
                        "flex cursor-pointer items-start justify-between gap-3 rounded-2xl p-4 transition-colors",
                        selected
                          ? "bg-primary-soft ring-1 ring-primary"
                          : "bg-surface hover:bg-surface-subtle/70",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="shipToAddressId"
                          checked={selected}
                          onChange={() => checkout.setShipToAddressId(addr.id)}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                            selected
                              ? "border-primary bg-primary text-white"
                              : "border-border-strong bg-surface",
                          )}
                        >
                          {selected && <Check size={12} weight="bold" />}
                        </span>
                        <div className="min-w-0 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-fg">
                              {addr.recipientName}
                            </span>
                            {addr.phone && (
                              <span className="tabular-nums text-fg-muted">
                                {addr.phone}
                              </span>
                            )}
                            {addr.label && (
                              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-fg-muted">
                                {addr.label}
                              </span>
                            )}
                            {addr.isDefault && (
                              <span className="rounded-full bg-shell px-2 py-0.5 text-[11px] font-semibold text-accent">
                                Mặc định
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                            {[addr.line1, addr.line2, addr.state, addr.city]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Shipping Method */}
          <section className="space-y-4 border-t border-border pt-7">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
              Phương thức giao nhận
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: "Express",
                    title: "Giao hỏa tốc 30–60 phút",
                    desc: "Ưu tiên đóng thùng giữ nhiệt & xuất lô FEFO ngay",
                  },
                  {
                    id: "Standard",
                    title: "Giao tiêu chuẩn trong ngày",
                    desc: "Miễn phí vận chuyển cho đơn từ 500.000₫",
                  },
                ] as const
              ).map((opt) => {
                const selected = checkout.shippingMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-2xl p-4 text-sm transition-colors",
                      selected
                        ? "bg-primary-soft ring-1 ring-primary"
                        : "bg-surface hover:bg-surface-subtle/70",
                    )}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={selected}
                      onChange={() =>
                        checkout.setShippingMethod(opt.id as ShippingMethod)
                      }
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                        selected
                          ? "border-primary bg-primary text-white"
                          : "border-border-strong bg-surface",
                      )}
                    >
                      {selected && <Check size={12} weight="bold" />}
                    </span>
                    <div>
                      <p className="font-bold text-fg">{opt.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                        {opt.desc}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="space-y-4 border-t border-border pt-7">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
              Hình thức thanh toán
            </h2>

            <div className="grid gap-2.5">
              {(
                [
                  {
                    id: "SePay",
                    title: "Chuyển khoản nhanh VietQR (SePay)",
                    desc: "Quét mã QR ngân hàng, hệ thống tự động xác nhận trong vài giây",
                    icon: QrCode,
                  },
                  {
                    id: "COD",
                    title: "Thanh toán khi nhận hàng (COD)",
                    desc: "Thanh toán tiền mặt trực tiếp cho nhân viên giao hàng",
                    icon: Truck,
                  },
                  {
                    id: "VNPay",
                    title: "Cổng thẻ ATM / Quốc tế VNPay",
                    desc: "Hỗ trợ thẻ nội địa Napas, Visa, Mastercard và ví VNPay",
                    icon: CreditCard,
                  },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const selected = checkout.paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3.5 rounded-2xl p-4 text-sm transition-colors",
                      selected
                        ? "bg-primary-soft ring-1 ring-primary"
                        : "bg-surface hover:bg-surface-subtle/70",
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selected}
                      onChange={() =>
                        checkout.setPaymentMethod(opt.id as PaymentMethod)
                      }
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                        selected
                          ? "border-primary bg-primary text-white"
                          : "border-border-strong bg-surface",
                      )}
                    >
                      {selected && <Check size={12} weight="bold" />}
                    </span>
                    <Icon
                      size={20}
                      weight="bold"
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    <div>
                      <p className="font-bold text-fg">{opt.title}</p>
                      <p className="mt-0.5 text-xs text-fg-muted">{opt.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 4. Order Manifest & Delivery Notes */}
          <section className="space-y-4 border-t border-border pt-7">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
              Bảng kê món đặt ({checkout.selectedItems.length})
            </h2>

            <ul className="divide-y divide-border">
              {checkout.selectedItems.map((item) => (
                <li
                  key={item.skuId}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-fg">
                      {item.productName}
                    </p>
                    <p className="text-xs text-fg-subtle">
                      {item.skuLabel} ×{" "}
                      <span className="tabular-nums font-bold text-fg">
                        {item.quantity}
                      </span>
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 font-bold text-fg">
                    {formatVND(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <label className="mb-1.5 block text-xs font-bold text-fg-muted">
                Lời nhắn cho quầy đóng gói / shipper
              </label>
              <Input
                value={checkout.notes}
                onChange={(e) => checkout.setNotes(e.target.value)}
                placeholder="Ví dụ: Giao sảnh lễ tân, thêm đá giữ lạnh..."
              />
            </div>
          </section>
        </div>

        {/* Right Column: Sticky Architectural Payment Receipt */}
        <aside className="overflow-hidden rounded-2xl bg-surface lg:sticky lg:top-24">
          <div className="bg-shell px-6 py-4 text-shell-fg">
            <h2 className="font-display text-base font-bold tracking-[-0.01em]">
              Phiếu thanh toán
            </h2>
          </div>

          <div className="space-y-5 p-6">
            {/* Voucher Box */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-fg-muted">
                <Ticket size={15} weight="bold" className="text-primary" />
                Mã giảm giá / Voucher
              </label>
              <div className="flex gap-2">
                <Input
                  value={checkout.couponInput}
                  onChange={(e) => checkout.setCouponInput(e.target.value)}
                  placeholder="Nhập mã ưu đãi"
                  className="font-mono uppercase"
                />
                <Button
                  type="button"
                  variant="soft"
                  onClick={() => checkout.applyCoupon()}
                >
                  Áp dụng
                </Button>
              </div>

              {checkout.vouchers.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {checkout.vouchers.slice(0, 4).map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => checkout.applyCoupon(v.code)}
                      className={cn(
                        "rounded-full px-2.5 py-1 font-mono text-[11px] font-bold transition-colors",
                        checkout.appliedCoupon === v.code
                          ? "bg-shell text-accent"
                          : "bg-surface-subtle text-fg-muted hover:bg-surface-hover",
                      )}
                    >
                      {v.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Loyalty Points */}
            {loyaltyBalance > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
                  <Sparkle size={14} weight="fill" className="text-warning" />
                  Điểm thưởng (
                  <span className="tabular-nums font-bold">
                    {loyaltyBalance}
                  </span>{" "}
                  điểm)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    checkout.setPointsToRedeem(
                      checkout.pointsToRedeem > 0 ? 0 : loyaltyBalance,
                    )
                  }
                  className="font-bold text-primary hover:underline"
                >
                  {checkout.pointsToRedeem > 0 ? "Bỏ dùng" : "Đổi tối đa"}
                </button>
              </div>
            )}

            {/* Price Ledger */}
            <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between text-fg-muted">
                <dt>Tiền hàng</dt>
                <dd className="tabular-nums font-semibold text-fg">
                  {formatVND(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-fg-muted">
                <dt>Phí giao hàng</dt>
                <dd className="tabular-nums font-semibold text-fg">
                  {shippingFee === 0 ? (
                    <span className="text-fresh">Miễn phí 0₫</span>
                  ) : (
                    formatVND(shippingFee)
                  )}
                </dd>
              </div>
              {couponDiscount > 0 && (
                <div className="flex items-center justify-between text-fresh">
                  <dt>Ưu đãi Voucher</dt>
                  <dd className="tabular-nums font-semibold">
                    -{formatVND(couponDiscount)}
                  </dd>
                </div>
              )}
              {loyaltyDiscount > 0 && (
                <div className="flex items-center justify-between text-fresh">
                  <dt>Quy đổi điểm thưởng</dt>
                  <dd className="tabular-nums font-semibold">
                    -{formatVND(loyaltyDiscount)}
                  </dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-dashed border-border-strong pt-4">
                <dt className="font-bold text-fg">Cần thanh toán</dt>
                <dd className="tabular-nums font-display text-2xl font-extrabold text-primary">
                  {checkout.previewLoading ? "..." : formatVND(total)}
                </dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="hidden w-full lg:inline-flex"
              disabled={
                checkout.isPlacingOrder ||
                !checkout.shipToAddressId ||
                checkout.previewLoading
              }
              onClick={checkout.placeOrder}
            >
              {checkout.isPlacingOrder
                ? "Đang khởi tạo đơn..."
                : "Đặt đơn ngay"}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-xs text-fg-subtle">
              <ShieldCheck size={15} weight="fill" className="text-fresh" />
              Đối soát thanh toán tự động &amp; giữ lô FEFO
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Place-Order Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-dock lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-fg-muted">Tổng thanh toán</p>
            <p className="tabular-nums font-display text-lg font-extrabold text-primary">
              {checkout.previewLoading ? "..." : formatVND(total)}
            </p>
          </div>
          <Button
            size="md"
            disabled={
              checkout.isPlacingOrder ||
              !checkout.shipToAddressId ||
              checkout.previewLoading
            }
            onClick={checkout.placeOrder}
          >
            {checkout.isPlacingOrder ? "Đang tạo đơn..." : "Đặt đơn ngay"}
          </Button>
        </div>
      </div>

      <AddressFormDialog
        open={addressDialogOpen}
        onOpenChange={setAddressDialogOpen}
        onSaved={(savedId) => {
          if (savedId) checkout.setShipToAddressId(savedId);
        }}
      />
    </div>
  );
}
