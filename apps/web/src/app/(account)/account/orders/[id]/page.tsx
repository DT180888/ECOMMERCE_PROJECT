"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowCounterClockwise,
  ChatCircleDots,
  QrCode,
  Truck,
  XCircle,
} from "@phosphor-icons/react";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateTime, formatVND } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { VietQrMonitor } from "@/features/checkout/components/VietQrMonitor";
import {
  getOrderStatusMeta,
  getPaymentStatusLabel,
  normalizePaymentStatus,
} from "@/features/account/order-status";
import type { OrderSummaryDto } from "@/features/account/types";
import type { PaymentUrlResponseDto } from "@/features/checkout/types";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useSession();

  const orderId = Number(params.id);
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState("");
  const [retryPayment, setRetryPayment] =
    React.useState<PaymentUrlResponseDto | null>(null);

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    enabled: Boolean(user) && Number.isFinite(orderId),
    queryFn: async () => {
      const res = await api.get<{ data?: OrderSummaryDto } & OrderSummaryDto>(
        `/api/v1/orders/${orderId}`,
      );
      return res?.data ?? res;
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/api/v1/orders/${orderId}/cancel`, {
        reason: cancelReason.trim() || "Khách hàng yêu cầu hủy đơn",
      });
    },
    onSuccess: () => {
      setCancelOpen(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(orderId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.list() });
      toast.success("Đã hủy đơn hàng");
    },
    onError: () => {
      toast.error("Không thể hủy đơn hàng ở trạng thái hiện tại.");
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/api/v1/orders/${orderId}/reorder`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
      toast.success("Đã thêm lại sản phẩm vào giỏ hàng");
      router.push("/cart");
    },
    onError: () => {
      toast.error("Không thể mua lại đơn hàng này.");
    },
  });

  const retryPaymentMutation = useMutation({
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
      toast.error("Không thể tạo lại mã thanh toán.");
    },
  });

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const order = orderQuery.data;
  if (!order) {
    return (
      <div className="rounded-2xl bg-surface p-6 text-center">
        <p className="text-sm text-fg-muted">Không tìm thấy đơn hàng.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/account/orders">Quay lại danh sách</Link>
        </Button>
      </div>
    );
  }

  if (retryPayment) {
    return (
      <VietQrMonitor
        orderId={orderId}
        payment={retryPayment}
        fallbackAmountMinor={order.totalMinor}
        onPaid={() => {
          setRetryPayment(null);
          orderQuery.refetch();
        }}
      />
    );
  }

  const statusMeta = getOrderStatusMeta(order.status);
  const payKey = normalizePaymentStatus(order.paymentStatus);
  const canPay =
    (statusMeta.key === "pending" || statusMeta.key === "awaitingpayment") &&
    order.paymentMethod !== "COD" &&
    payKey !== "paid" &&
    payKey !== "succeeded";
  const canCancel =
    statusMeta.key === "pending" || statusMeta.key === "awaitingpayment";

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="tabular-nums text-lg font-bold text-fg">
                Đơn hàng #{order.orderCode ?? order.id}
              </h1>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              {order.paymentStatus != null && (
                <Badge tone="neutral">
                  {getPaymentStatusLabel(order.paymentStatus)}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-fg-muted">
              Đặt lúc {formatDateTime(order.createdAt)} · Phương thức:{" "}
              {order.paymentMethod ?? "—"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {canPay && (
              <Button
                size="sm"
                onClick={() => retryPaymentMutation.mutate()}
                disabled={retryPaymentMutation.isPending}
              >
                <QrCode size={15} weight="bold" />
                Thanh toán ngay
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => reorderMutation.mutate()}
              disabled={reorderMutation.isPending}
            >
              <ArrowCounterClockwise size={15} />
              Mua lại
            </Button>
            <Button asChild size="sm" variant="soft">
              <Link href={`/account/tickets?orderId=${order.id}`}>
                <ChatCircleDots size={15} />
                Hỗ trợ / Đổi trả
              </Link>
            </Button>
            {canCancel && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle size={15} />
                Hủy đơn
              </Button>
            )}
          </div>
        </div>

        {/* Shipping & Tracking */}
        <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-fg-muted">Địa chỉ nhận hàng</p>
            <p className="mt-1 font-semibold text-fg">
              {order.recipientName ?? "Khách hàng"}
              {order.recipientPhone ? ` · ${order.recipientPhone}` : ""}
            </p>
            {order.shippingAddressText && (
              <p className="mt-0.5 text-fg-muted">{order.shippingAddressText}</p>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-fg-muted">Vận chuyển</p>
            <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-fg">
              <Truck size={15} className="text-primary" />
              {order.carrier ?? "Đang điều phối"}
            </p>
            {order.trackingNumber && (
              <p className="tabular-nums mt-0.5 text-xs text-fg-muted">
                Mã vận đơn: {order.trackingNumber}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Order Items */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <h2 className="border-b border-border pb-3 text-base font-bold text-fg">
          Sản phẩm trong đơn
        </h2>

        <ul className="divide-y divide-border">
          {(order.items ?? []).map((item, idx) => (
            <li
              key={item.id ?? item.skuId ?? idx}
              className="flex items-center justify-between gap-4 py-3.5 text-sm"
            >
              <div className="min-w-0">
                <p className="font-semibold text-fg">
                  {item.productName ?? `SKU #${item.skuId}`}
                </p>
                <p className="text-xs text-fg-muted">
                  {item.skuName || item.skuCode} · SL:{" "}
                  <span className="tabular-nums font-semibold text-fg">
                    {item.quantity}
                  </span>
                </p>
              </div>
              <span className="tabular-nums shrink-0 font-bold text-fg">
                {formatVND(
                  item.lineTotalMinor ?? item.unitPriceMinor * item.quantity,
                )}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          {order.subtotalMinor != null && (
            <div className="flex justify-between text-fg-muted">
              <dt>Tạm tính</dt>
              <dd className="tabular-nums text-fg">
                {formatVND(order.subtotalMinor)}
              </dd>
            </div>
          )}
          {order.shippingFeeMinor != null && (
            <div className="flex justify-between text-fg-muted">
              <dt>Phí vận chuyển</dt>
              <dd className="tabular-nums text-fg">
                {formatVND(order.shippingFeeMinor)}
              </dd>
            </div>
          )}
          {(order.discountMinor ?? 0) > 0 && (
            <div className="flex justify-between text-fresh">
              <dt>Giảm giá</dt>
              <dd className="tabular-nums">
                -{formatVND(order.discountMinor ?? 0)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-border pt-3">
            <dt className="font-bold text-fg">Tổng thanh toán</dt>
            <dd className="tabular-nums text-lg font-bold text-primary">
              {formatVND(order.totalMinor)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Cancel Order Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận hủy đơn hàng</DialogTitle>
            <DialogDescription>
              Vui lòng cho biết lý do hủy đơn #{order.orderCode ?? order.id}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              cancelMutation.mutate();
            }}
            className="mt-4 space-y-4"
          >
            <Input
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Ví dụ: Đổi địa chỉ giao hàng / Đặt nhầm sản phẩm"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCancelOpen(false)}
              >
                Đóng
              </Button>
              <Button
                type="submit"
                variant="danger"
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? "Đang hủy..." : "Xác nhận hủy"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
