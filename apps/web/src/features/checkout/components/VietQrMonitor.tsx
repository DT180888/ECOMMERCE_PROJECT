"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle,
  Clock,
  Copy,
  QrCode,
  SpinnerGap,
} from "@phosphor-icons/react";
import { api } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatVND } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { isOrderPaid } from "@/features/account/order-status";
import type { OrderSummaryDto } from "@/features/account/types";
import type { PaymentUrlResponseDto } from "@/features/checkout/types";

export interface VietQrMonitorProps {
  orderId: number;
  payment: PaymentUrlResponseDto;
  fallbackAmountMinor?: number;
  onPaid?: () => void;
}

const POLL_INTERVAL_MS = 3000;
const SESSION_TIMEOUT_SEC = 15 * 60;

export function VietQrMonitor({
  orderId,
  payment,
  fallbackAmountMinor = 0,
  onPaid,
}: VietQrMonitorProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [secondsLeft, setSecondsLeft] = React.useState(SESSION_TIMEOUT_SEC);
  const [isPaid, setIsPaid] = React.useState(false);

  const qrImage = payment.qrCodeUrl ?? payment.qrUrl ?? null;
  const amount = payment.amountMinor ?? fallbackAmountMinor;

  React.useEffect(() => {
    if (isPaid || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPaid, secondsLeft]);

  React.useEffect(() => {
    if (isPaid || secondsLeft <= 0) return;
    let active = true;

    const checkOrder = async () => {
      try {
        const res = await api.get<{ data?: OrderSummaryDto } & OrderSummaryDto>(
          `/api/v1/orders/${orderId}`,
        );
        if (!active) return;
        const dto = res?.data ?? res;
        if (dto && isOrderPaid(dto.status, dto.paymentStatus)) {
          setIsPaid(true);
          queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
          queryClient.invalidateQueries({ queryKey: queryKeys.orders.list() });
          queryClient.invalidateQueries({
            queryKey: queryKeys.orders.detail(orderId),
          });
          toast.success("SePay đã xác nhận giao dịch VietQR!");
          if (onPaid) {
            onPaid();
          } else {
            router.replace(`/payment-result?orderId=${orderId}&status=paid`);
          }
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    const interval = window.setInterval(checkOrder, POLL_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [isPaid, secondsLeft, orderId, onPaid, queryClient, router]);

  const copyValue = async (value?: string | null, label = "thông tin") => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    toast.success(`Đã sao chép ${label}`);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  if (isPaid) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-surface p-8 text-center">
        <CheckCircle size={48} weight="fill" className="mx-auto text-fresh" />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-fg">
          Đã nhận thanh toán
        </h2>
        <p className="mt-1.5 text-sm text-fg-muted">
          Hệ thống đang chuyển bạn sang biên lai xác nhận đơn hàng...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl bg-surface md:grid md:grid-cols-12">
      {/* Left 5 Cols: Drenched Nori QR Chamber */}
      <div className="flex flex-col items-center justify-between gap-5 bg-shell p-6 text-center text-shell-fg md:col-span-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-shell-elevated px-3 py-1 font-mono text-xs font-bold text-accent">
          <Clock size={14} weight="bold" />
          <span className="tabular-nums">
            {mins}:{secs}
          </span>
        </div>

        <div className="grid h-56 w-56 place-items-center overflow-hidden rounded-2xl bg-white p-2.5">
          {qrImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrImage}
              alt="Mã VietQR thanh toán"
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="px-3 text-center text-xs text-fg-muted">
              <QrCode size={48} className="mx-auto mb-2 text-fg-subtle" />
              Chuyển khoản theo thông tin tài khoản bên cạnh
            </div>
          )}
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-shell-muted">
          <SpinnerGap size={15} className="animate-spin text-accent" />
          <span>Tự động đối soát SePay 24/7...</span>
        </div>
      </div>

      {/* Right 7 Cols: Transfer Specification Ledger */}
      <div className="flex flex-col justify-between p-6 sm:p-7 md:col-span-7">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg">
            Quét VietQR — Đơn #{orderId}
          </h2>
          <p className="mt-1 text-xs text-fg-muted">
            Mở ứng dụng ngân hàng bất kỳ để quét mã hoặc sao chép chính xác nội
            dung bên dưới.
          </p>

          <dl className="mt-5 divide-y divide-border text-sm">
            {payment.bankName && (
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-fg-muted">Ngân hàng thụ hưởng</dt>
                <dd className="font-semibold text-fg">{payment.bankName}</dd>
              </div>
            )}
            {payment.accountNumber && (
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-fg-muted">Số tài khoản</dt>
                <dd className="flex items-center gap-2 font-mono font-bold text-fg">
                  {payment.accountNumber}
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(payment.accountNumber, "số tài khoản")
                    }
                    className="rounded-full bg-surface-subtle p-1.5 text-primary hover:bg-primary-soft"
                    aria-label="Sao chép số tài khoản"
                  >
                    <Copy size={13} weight="bold" />
                  </button>
                </dd>
              </div>
            )}
            {payment.accountName && (
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-fg-muted">Chủ tài khoản</dt>
                <dd className="font-semibold text-fg">{payment.accountName}</dd>
              </div>
            )}
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-fg-muted">Số tiền chính xác</dt>
              <dd className="tabular-nums font-display text-lg font-extrabold text-primary">
                {formatVND(amount)}
              </dd>
            </div>
            {payment.transferContent && (
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="text-fg-muted">Nội dung bắt buộc</dt>
                <dd className="flex items-center gap-2 font-mono text-xs font-bold text-promo">
                  {payment.transferContent}
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        payment.transferContent,
                        "nội dung chuyển khoản",
                      )
                    }
                    className="rounded-full bg-surface-subtle p-1.5 text-primary hover:bg-primary-soft"
                    aria-label="Sao chép nội dung"
                  >
                    <Copy size={13} weight="bold" />
                  </button>
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-xs text-fg-subtle">
            Giữ màn hình này mở để tự chuyển trang ngay khi nhận tiền.
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/account/orders/${orderId}`)}
          >
            Xem đơn #{orderId}
          </Button>
        </div>
      </div>
    </div>
  );
}
