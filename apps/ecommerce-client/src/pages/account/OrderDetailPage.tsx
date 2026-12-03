import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowsClockwise,
  CreditCard,
  MapPin,
  QrCode,
  Truck,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  accountApi,
  CreateTicketRmaDialog,
  OrderStatusTimeline,
  RetryVietQRDialog,
  StatusBadge,
} from "@/features/account";
import {
  formatDateTime,
  formatVND,
  getOrderStatusMeta,
  getPaymentStatusMeta,
  getShipmentStatusMeta,
} from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const orderId = Number(id);

  const [qrOpen, setQrOpen] = useState(false);
  const [rmaOpen, setRmaOpen] = useState(false);

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => accountApi.getOrderDetail(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
  });

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const order = orderQuery.data;

  if (!order) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center">
        <p className="text-base font-semibold text-foreground">
          Không tìm thấy thông tin đơn hàng
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/account/orders">Quay lại danh sách đơn hàng</Link>
        </Button>
      </div>
    );
  }

  const canRetryPayment = order.status === 0 || order.status === 1;
  const canRequestRma = order.status === 5 || order.status === 8;

  const shipAddressLine = order.shipToAddress
    ? [
        order.shipToAddress.line1,
        order.shipToAddress.line2,
        order.shipToAddress.state,
        order.shipToAddress.city,
        order.shipToAddress.country,
      ]
        .filter(Boolean)
        .join(", ")
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1.5">
          <Link
            to="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Danh sách đơn hàng
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Đơn hàng #{order.orderNumber}
            </h1>
            <StatusBadge meta={getOrderStatusMeta(order.status)} />
          </div>
          <p className="text-xs text-foreground-muted">
            Đặt lúc {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canRetryPayment && (
            <Button onClick={() => setQrOpen(true)}>
              <QrCode className="h-4 w-4" aria-hidden="true" />
              Thanh toán ngay (VietQR)
            </Button>
          )}
          {canRequestRma && (
            <Button variant="outline" onClick={() => setRmaOpen(true)}>
              <ArrowsClockwise className="h-4 w-4" aria-hidden="true" />
              Yêu cầu đổi trả (RMA)
            </Button>
          )}
        </div>
      </div>

      <OrderStatusTimeline
        status={order.status}
        createdAt={order.createdAt}
        paidAt={order.paidAt}
        completedAt={order.completedAt}
      />

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Sản phẩm trong đơn ({order.items.length})
        </h2>

        <div className="mt-4 divide-y divide-border-subtle">
          {order.items.map((item) => (
            <div
              key={item.orderItemId}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-foreground">
                  {item.productName}
                </p>
                <p className="text-xs text-foreground-muted">
                  {item.skuName ? `${item.skuName} · ` : ""}
                  SL: {item.qty} × {formatVND(item.unitPriceMinor)}
                  <span className="ml-2 text-foreground-subtle">
                    (Mã dòng: #{item.orderItemId})
                  </span>
                </p>
              </div>
              <p className="text-sm font-semibold text-foreground price-text">
                {formatVND(
                  item.lineTotalMinor ?? item.unitPriceMinor * item.qty
                )}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between text-foreground-muted">
            <span>Tạm tính</span>
            <span className="price-text">{formatVND(order.subtotalMinor)}</span>
          </div>
          <div className="flex justify-between text-foreground-muted">
            <span>Phí vận chuyển</span>
            <span className="price-text">{formatVND(order.shippingMinor)}</span>
          </div>
          {order.discountMinor > 0 && (
            <div className="flex justify-between text-success">
              <span>Giảm giá</span>
              <span className="price-text">
                -{formatVND(order.discountMinor)}
              </span>
            </div>
          )}
          <div className="flex justify-between border-t border-border-subtle pt-2 text-base font-semibold text-foreground">
            <span>Tổng thanh toán</span>
            <span className="price-text">{formatVND(order.totalMinor)}</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Địa chỉ nhận hàng
          </div>
          {order.shipToAddress ? (
            <div className="mt-3 space-y-1 text-sm text-foreground-muted">
              <p className="font-medium text-foreground">
                {order.shipToAddress.recipientName}
              </p>
              {order.shipToAddress.phone && (
                <p className="price-text">{order.shipToAddress.phone}</p>
              )}
              <p>{shipAddressLine}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-foreground-subtle">
              Không có thông tin địa chỉ giao hàng.
            </p>
          )}
          {order.notes && (
            <p className="mt-3 rounded-lg bg-surface-subtle px-3 py-2 text-xs text-foreground-muted">
              Ghi chú: {order.notes}
            </p>
          )}
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              Thanh toán
            </div>
            {order.payments.length === 0 ? (
              <p className="mt-2 text-sm text-foreground-subtle">
                Chưa có giao dịch thanh toán.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {order.payments.map((p) => (
                  <div
                    key={p.paymentId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {p.provider}
                      </span>
                      {p.providerRef && (
                        <span className="ml-2 font-mono text-foreground-subtle">
                          {p.providerRef}
                        </span>
                      )}
                      <p className="mt-0.5 text-foreground-muted price-text">
                        {formatVND(p.amountMinor)} ·{" "}
                        {formatDateTime(p.paidAt || p.createdAt)}
                      </p>
                    </div>
                    <StatusBadge meta={getPaymentStatusMeta(p.status)} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border-subtle pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Truck className="h-4 w-4" aria-hidden="true" />
              Vận chuyển
            </div>
            {order.shipments.length === 0 ? (
              <p className="mt-2 text-sm text-foreground-subtle">
                Đơn hàng chưa được bàn giao cho đơn vị vận chuyển.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {order.shipments.map((s) => (
                  <div
                    key={s.shipmentId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {s.carrier}
                      </span>
                      {s.trackingNumber && (
                        <span className="ml-2 font-mono text-foreground-muted">
                          Mã vận đơn: {s.trackingNumber}
                        </span>
                      )}
                      <p className="mt-0.5 text-foreground-subtle">
                        {s.deliveredAt
                          ? `Giao lúc ${formatDateTime(s.deliveredAt)}`
                          : s.shippedAt
                            ? `Gửi lúc ${formatDateTime(s.shippedAt)}`
                            : `Tạo lúc ${formatDateTime(s.createdAt)}`}
                      </p>
                    </div>
                    <StatusBadge meta={getShipmentStatusMeta(s.status)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <RetryVietQRDialog
        open={qrOpen}
        onOpenChange={setQrOpen}
        orderId={order.orderId}
        orderNumber={order.orderNumber}
        totalMinor={order.totalMinor ?? 0}
      />

      <CreateTicketRmaDialog
        open={rmaOpen}
        onOpenChange={setRmaOpen}
        initialOrderId={order.orderId}
        initialMode="rma"
        onCreated={() => navigate("/account/tickets")}
      />
    </div>
  );
}
