"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  CheckCircle,
  Clock,
  QrCode,
  WarningCircle,
} from "@phosphor-icons/react";
import { api } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatVND } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { VietQrMonitor } from "@/features/checkout/components/VietQrMonitor";
import {
  getOrderStatusMeta,
  isOrderPaid,
} from "@/features/account/order-status";
import type { OrderSummaryDto } from "@/features/account/types";
import type { PaymentUrlResponseDto } from "@/features/checkout/types";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("orderId");
  const method = searchParams.get("method");
  const orderId = orderIdParam ? Number(orderIdParam) : NaN;

  const [retryPayment, setRetryPayment] =
    React.useState<PaymentUrlResponseDto | null>(null);

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
    queryFn: async () => {
      const res = await api.get<{ data?: OrderSummaryDto } & OrderSummaryDto>(
        `/api/v1/orders/${orderId}`,
      );
      return res?.data ?? res;
    },
  });

  const retryMutation = useMutation({
    mutationFn: async () => {
      const returnUrl = `${window.location.origin}/payment-result?orderId=${orderId}`;
      const res = await api.post<
        { data?: PaymentUrlResponseDto } & PaymentUrlResponseDto
      >("/api/v1/payments/create-url", { orderId, returnUrl });
      return res?.data ?? res;
    },
    onSuccess: (payment) => {
      if (payment?.qrCodeUrl || payment?.qrUrl || payment?.accountNumber) {
        setRetryPayment(payment);
        return;
      }
      if (payment?.paymentUrl) {
        window.location.href = payment.paymentUrl;
      }
    },
    onError: () => {
      toast.error("Không thể tạo lại liên kết thanh toán.");
    },
  });

  if (!Number.isFinite(orderId) || orderId <= 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl bg-surface p-8 text-center">
        <WarningCircle
          size={42}
          weight="fill"
          className="mx-auto text-danger"
        />
        <h1 className="mt-3 font-display text-xl font-bold text-fg">
          Không tìm thấy mã biên lai đơn hàng
        </h1>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/account/orders">Lịch sử đơn hàng</Link>
          </Button>
          <Button asChild>
            <Link href="/">Về trang chủ</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (retryPayment) {
    return (
      <VietQrMonitor
        orderId={orderId}
        payment={retryPayment}
        fallbackAmountMinor={orderQuery.data?.totalMinor ?? 0}
        onPaid={() => {
          setRetryPayment(null);
          orderQuery.refetch();
        }}
      />
    );
  }

  if (orderQuery.isLoading) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-2xl bg-surface p-8">
        <Skeleton className="mx-auto h-12 w-12 rounded-full" />
        <Skeleton className="mx-auto h-6 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const order = orderQuery.data;
  const isPaid = order
    ? isOrderPaid(order.status, order.paymentStatus)
    : false;
  const isCod = method === "COD" || order?.paymentMethod === "COD";

  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-2xl bg-surface">
      <div className="bg-shell px-6 py-7 text-center text-shell-fg">
        {isPaid || isCod ? (
          <CheckCircle
            size={46}
            weight="fill"
            className="mx-auto text-accent"
          />
        ) : (
          <Clock size={46} weight="fill" className="mx-auto text-[#fcd34d]" />
        )}

        <h1 className="mt-3.5 font-display text-2xl font-extrabold tracking-[-0.02em]">
          {isCod
            ? "Đã ghi nhận đơn giao COD"
            : isPaid
              ? "Thanh toán đã hoàn tất"
              : "Đơn hàng đang chờ thanh toán"}
        </h1>
        <p className="mt-1 font-mono text-xs text-shell-muted">
          Mã đơn: #{order?.orderCode ?? orderId}
        </p>
      </div>

      <div className="p-6 md:p-7">
        {order && (
          <dl className="divide-y divide-border text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-fg-muted">Trạng thái xử lý</dt>
              <dd className="font-semibold text-fg">
                {getOrderStatusMeta(order.status).label}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-fg-muted">Giá trị đơn hàng</dt>
              <dd className="tabular-nums font-display text-lg font-extrabold text-primary">
                {formatVND(order.totalMinor)}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {!isPaid && !isCod && (
            <Button
              onClick={() => retryMutation.mutate()}
              disabled={retryMutation.isPending}
            >
              <QrCode size={16} weight="bold" />
              {retryMutation.isPending ? "Đang tạo QR..." : "Mở mã VietQR ngay"}
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href={`/account/orders/${orderId}`}>Chi tiết đơn hàng</Link>
          </Button>
          <Button asChild variant="soft">
            <Link href="/catalog">Tiếp tục đi chợ</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <div className="store-container py-8 md:py-12">
      <React.Suspense
        fallback={
          <div className="mx-auto max-w-lg rounded-2xl bg-surface p-8">
            <Skeleton className="h-44 w-full" />
          </div>
        }
      >
        <PaymentResultContent />
      </React.Suspense>
    </div>
  );
}
