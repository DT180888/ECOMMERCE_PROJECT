import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowsClockwise,
  CreditCard,
  MapPin,
  QrCode,
  ShoppingBag,
  Truck,
  XCircle,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  accountApi,
  CreateTicketRmaDialog,
  getPaymentProviderLabel,
  getShippingCarrierLabel,
  OrderStatusTimeline,
  QueryErrorState,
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
import { toast } from "@/lib/toast";

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const orderId = Number(id);

  const [qrOpen, setQrOpen] = useState(false);
  const [rmaOpen, setRmaOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const orderQuery = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => accountApi.getOrderDetail(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
  });

  const cancelMutation = useMutation({
    mutationFn: () => accountApi.cancelOrder(orderId, cancelReason),
    onSuccess: () => {
      toast.success("Đã hủy đơn hàng thành công");
      setCancelOpen(false);
      setCancelReason("");
      void queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(orderId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể hủy đơn hàng"
      );
    },
  });

  const reorderMutation = useMutation({
    mutationFn: () => accountApi.reorderOrder(orderId),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
      if (res.addedItemCount > 0) {
        if (res.skippedItems && res.skippedItems.length > 0) {
          const skippedNames = res.skippedItems
            .map((item) => item.productName)
            .slice(0, 2)
            .join(", ");
          const moreCount =
            res.skippedItems.length > 2
              ? ` và ${res.skippedItems.length - 2} sản phẩm khác`
              : "";
          toast.info(
            `Đã thêm ${res.totalQuantityAdded} sản phẩm vào giỏ. Một số sản phẩm không thể thêm (${skippedNames}${moreCount}).`
          );
        } else {
          toast.success(`Đã thêm ${res.totalQuantityAdded} sản phẩm vào giỏ hàng`);
        }
        navigate("/cart");
      } else {
        toast.error("Các sản phẩm trong đơn này hiện tạm hết hàng");
      }
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể mua lại đơn hàng"
      );
    },
  });

  if (orderQuery.isLoading) {
    return (
      <div className="mobile-gutter space-y-4">
        <Skeleton className="h-8 w-48 rounded-md" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (orderQuery.isError) {
    return (
      <div className="mobile-gutter space-y-4">
        <Link
          to="/account/orders"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm text-sm font-medium text-foreground-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách đơn hàng
        </Link>
        <QueryErrorState
          title="Không thể tải chi tiết đơn hàng"
          onRetry={() => void orderQuery.refetch()}
          isRetrying={orderQuery.isFetching}
        />
      </div>
    );
  }

  const order = orderQuery.data;

  if (!order) {
    return (
      <div className="rounded-none border-y border-border bg-surface-subtle p-8 text-center sm:rounded-lg sm:border">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Không tìm thấy thông tin đơn hàng
        </h1>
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
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4 px-4 sm:px-0">
        <div className="space-y-1.5">
          <Link
            to="/account/orders"
            className="hidden min-h-[36px] items-center gap-1.5 rounded-sm text-xs font-medium text-foreground-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Quay lại danh sách đơn hàng
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="price-text text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Đơn hàng #{order.orderNumber}
            </h1>
            <StatusBadge meta={getOrderStatusMeta(order.status)} />
          </div>
          <p className="price-text text-xs text-foreground-muted">
            Đặt lúc {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canRetryPayment && (
            <>
              <Button onClick={() => setQrOpen(true)}>
                <QrCode className="h-4 w-4" aria-hidden="true" />
                Thanh toán ngay (VietQR)
              </Button>
              <Button
                variant="outline"
                className="text-danger hover:text-danger"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Hủy đơn hàng
              </Button>
            </>
          )}
          {canRequestRma && (
            <Button variant="outline" onClick={() => setRmaOpen(true)}>
              <ArrowsClockwise className="h-4 w-4" aria-hidden="true" />
              Yêu cầu đổi trả (RMA)
            </Button>
          )}
          <Button
            variant="outline"
            disabled={reorderMutation.isPending}
            onClick={() => reorderMutation.mutate()}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {reorderMutation.isPending ? "Đang thêm..." : "Mua lại đơn này"}
          </Button>
        </div>
      </div>

      <OrderStatusTimeline
        status={order.status}
        createdAt={order.createdAt}
        paidAt={order.paidAt}
        completedAt={order.completedAt}
      />

      <section className="space-y-4 rounded-none border-x-0 border-y border-border bg-surface p-4 shadow-card sm:rounded-lg sm:border sm:p-6">
        <h2 className="price-text text-base font-bold tracking-tight text-foreground sm:text-lg">
          Sản phẩm trong đơn ({order.items.length})
        </h2>

        <div className="divide-y divide-border-subtle">
          {order.items.map((item) => (
            <div
              key={item.orderItemId}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-foreground">
                  {item.productName}
                </p>
                <p className="price-text text-xs text-foreground-muted">
                  {item.skuName ? `${item.skuName} · ` : ""}
                  SL: {item.qty} × {formatVND(item.unitPriceMinor)}
                </p>
              </div>
              <p className="price-text text-sm font-bold text-foreground">
                {formatVND(
                  item.lineTotalMinor ?? item.unitPriceMinor * item.qty
                )}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-lg bg-surface-subtle/60 p-4 text-sm sm:ml-auto sm:max-w-sm">
          <div className="space-y-2">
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
            <div className="flex justify-between border-t border-border pt-2.5 text-base font-bold text-foreground">
              <span>Tổng thanh toán</span>
              <span className="price-text text-primary">{formatVND(order.totalMinor)}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 rounded-none border-x-0 border-y border-border bg-surface p-4 shadow-card sm:rounded-lg sm:border sm:p-6 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
        <section className="space-y-3 lg:pr-6">
          <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground sm:text-lg">
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Địa chỉ nhận hàng</span>
          </h2>
          {order.shipToAddress ? (
            <div className="space-y-1 text-sm text-foreground-muted">
              <p className="font-medium text-foreground">
                {order.shipToAddress.recipientName}
              </p>
              {order.shipToAddress.phone && (
                <p className="price-text">{order.shipToAddress.phone}</p>
              )}
              <p>{shipAddressLine}</p>
            </div>
          ) : (
            <p className="text-sm text-foreground-subtle">
              Không có thông tin địa chỉ giao hàng.
            </p>
          )}
          {order.notes && (
            <p className="rounded-lg bg-surface-subtle px-3.5 py-2.5 text-xs text-foreground-muted">
              Ghi chú: {order.notes}
            </p>
          )}
        </section>

        <section className="space-y-6 lg:pl-6">
          <div className="space-y-2.5">
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground sm:text-lg">
              <CreditCard className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Thanh toán</span>
            </h2>
            {order.payments.length === 0 ? (
              <p className="text-sm text-foreground-subtle">
                Chưa có giao dịch thanh toán.
              </p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {order.payments.map((p) => (
                  <div
                    key={p.paymentId}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {getPaymentProviderLabel(p.provider)}
                      </span>
                      {p.providerRef && (
                        <span className="price-text ml-2 font-mono text-foreground-subtle">
                          {p.providerRef}
                        </span>
                      )}
                      <p className="price-text mt-0.5 text-foreground-muted">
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

          <div className="space-y-2.5 border-t border-border-subtle pt-5">
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground sm:text-lg">
              <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Vận chuyển</span>
            </h2>
            {order.shipments.length === 0 ? (
              <p className="text-sm text-foreground-subtle">
                Đơn hàng chưa được bàn giao cho đơn vị vận chuyển.
              </p>
            ) : (
              <div className="divide-y divide-border-subtle">
                {order.shipments.map((s) => (
                  <div
                    key={s.shipmentId}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-medium text-foreground">
                        {getShippingCarrierLabel(s.carrier)}
                      </span>
                      {s.trackingNumber && (
                        <span className="price-text ml-2 font-mono text-foreground-muted">
                          Mã vận đơn: {s.trackingNumber}
                        </span>
                      )}
                      <p className="price-text mt-0.5 text-foreground-subtle">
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

      <Dialog
        open={cancelOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && cancelMutation.isPending) return;
          setCancelOpen(nextOpen);
          if (!nextOpen) {
            setCancelReason("");
          }
        }}
      >
        <DialogContent
          title={`Hủy đơn hàng #${order.orderNumber}`}
          description="Sau khi hủy, tồn kho đặt giữ sẽ được giải phóng và không thể hoàn tác."
          onEscapeKeyDown={(e) => {
            if (cancelMutation.isPending) e.preventDefault();
          }}
          onPointerDownOutside={(e) => {
            if (cancelMutation.isPending) e.preventDefault();
          }}
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="cancel-order-reason"
                className="text-xs font-medium text-foreground"
              >
                Lý do hủy đơn (không bắt buộc)
              </label>
              <Textarea
                id="cancel-order-reason"
                rows={3}
                maxLength={500}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ví dụ: Đổi ý, muốn thay đổi địa chỉ nhận hàng..."
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCancelOpen(false);
                  setCancelReason("");
                }}
                disabled={cancelMutation.isPending}
              >
                Đóng
              </Button>
              <Button
                variant="danger"
                onClick={() => cancelMutation.mutate()}
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? "Đang hủy..." : "Xác nhận hủy đơn"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
