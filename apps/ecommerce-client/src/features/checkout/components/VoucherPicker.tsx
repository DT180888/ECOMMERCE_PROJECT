import { useState } from "react";
import {
  CheckCircle,
  Tag,
  Ticket,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { Badge, Button, Input, Skeleton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDate, formatVND } from "@/lib/format";
import { useMyVouchers } from "../hooks";
import type { VoucherDto } from "../types";

interface VoucherPickerProps {
  couponCode: string | null;
  appliedCoupon: string | null | undefined;
  isPreviewLoading: boolean;
  onApplyCoupon: (code: string | null) => void;
}

function formatVoucherBenefit(voucher: VoucherDto): string {
  const promo = voucher.promotion;
  if (!promo) return "Ưu đãi";
  if (promo.type === 0) {
    return `Giảm ${promo.value}%`;
  }
  return `Giảm ${formatVND(promo.value)}`;
}

export function VoucherPicker({
  couponCode,
  appliedCoupon,
  isPreviewLoading,
  onApplyCoupon,
}: VoucherPickerProps) {
  const [inputCode, setInputCode] = useState(couponCode ?? "");
  const { data: vouchers, isLoading: vouchersLoading } = useMyVouchers();

  const normalizedEntered = couponCode?.trim() ?? "";
  const normalizedApplied = appliedCoupon?.trim() ?? "";

  const isCouponApplied =
    Boolean(normalizedEntered) &&
    !isPreviewLoading &&
    normalizedApplied.toLowerCase() === normalizedEntered.toLowerCase();

  const isCouponRejected =
    Boolean(normalizedEntered) &&
    !isPreviewLoading &&
    normalizedApplied.toLowerCase() !== normalizedEntered.toLowerCase();

  const handleApplyInput = () => {
    const trimmed = inputCode.trim();
    if (!trimmed) {
      onApplyCoupon(null);
      return;
    }
    onApplyCoupon(trimmed);
  };

  const handleClear = () => {
    setInputCode("");
    onApplyCoupon(null);
  };

  const handleSelectVoucher = (code: string) => {
    if (normalizedEntered.toLowerCase() === code.toLowerCase()) {
      handleClear();
      return;
    }
    setInputCode(code);
    onApplyCoupon(code);
  };

  return (
    <section className="mobile-bleed-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-primary" weight="duotone" />
          <h3 className="text-sm font-bold tracking-tight text-foreground">
            Mã giảm giá &amp; Voucher
          </h3>
        </div>
        {isCouponApplied ? (
          <Badge variant="success">
            <CheckCircle className="h-3.5 w-3.5" weight="fill" />
            Đã áp dụng
          </Badge>
        ) : null}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyInput();
              }
            }}
            placeholder="Nhập mã giảm giá"
            aria-label="Nhập mã giảm giá"
            className={cn(
              "pr-8",
              isCouponRejected && "border-danger focus-visible:ring-danger"
            )}
          />
          {(inputCode || couponCode) ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Xóa mã giảm giá"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm text-foreground-subtle hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleApplyInput}
          disabled={!inputCode.trim() || isPreviewLoading}
        >
          Áp dụng
        </Button>
      </div>

      {isCouponRejected ? (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-md border border-warning-border bg-warning-bg px-3 py-2 text-xs text-warning"
        >
          <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" weight="fill" />
          <span>
            Mã <span className="price-text font-semibold">{normalizedEntered}</span> không hợp lệ, đã hết hạn hoặc đơn hàng chưa đạt điều kiện áp dụng.
          </span>
        </div>
      ) : null}

      {isCouponApplied ? (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-md border border-success-border bg-success-bg px-3 py-2 text-xs text-success">
          <span className="flex items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 shrink-0" weight="fill" />
            Đang áp dụng mã{" "}
            <span className="price-text font-semibold">{normalizedApplied}</span>
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-sm font-medium underline underline-offset-2 hover:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Gỡ mã
          </button>
        </div>
      ) : null}

      <div className="mt-4">
        <p className="mb-2 text-xs font-medium text-foreground-muted">
          Voucher của bạn
        </p>

        {vouchersLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-14 w-full rounded-md" />
            <Skeleton className="h-14 w-full rounded-md" />
          </div>
        ) : !vouchers || vouchers.length === 0 ? (
          <p className="text-xs text-foreground-subtle">
            Bạn chưa có voucher khả dụng trong ví.
          </p>
        ) : (
          <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
            {vouchers.map((voucher) => {
              const active =
                normalizedEntered.toLowerCase() === voucher.code.toLowerCase();
              return (
                <button
                  key={voucher.couponId}
                  type="button"
                  onClick={() => handleSelectVoucher(voucher.code)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-md border p-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-primary bg-primary-soft"
                      : "border-border bg-surface hover:border-border-strong hover:bg-surface-subtle"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="price-text text-xs font-bold text-foreground">
                        {voucher.code}
                      </span>
                      <Badge variant="neutral" className="price-text">
                        {formatVoucherBenefit(voucher)}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-foreground-muted">
                      {voucher.promotion?.name ?? "Mã ưu đãi thành viên"}
                    </p>
                    {voucher.promotion?.endsAt ? (
                      <p className="price-text mt-0.5 text-[11px] text-foreground-subtle">
                        HSD: {formatDate(voucher.promotion.endsAt)}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={cn(
                      "shrink-0 text-xs font-semibold",
                      active ? "text-primary" : "text-foreground"
                    )}
                  >
                    {active ? "Đang chọn" : "Chọn"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
