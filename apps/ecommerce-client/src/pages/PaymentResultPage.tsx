import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Package,
  Receipt,
  XCircle,
} from "@phosphor-icons/react";
import { Badge, Button, Skeleton } from "@/components/ui";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  useOrderDetail,
} from "@/features/checkout";
import { formatDateTime, formatVND, getOrderStatusMeta } from "@/lib/format";

type ResultState = "success" | "cod" | "pending" | "failed";

export default function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const rawOrderId = searchParams.get("orderId");
  const statusParam = (searchParams.get("status") ?? "").toLowerCase();
  const vnpCode = searchParams.get("vnp_ResponseCode");

  const orderId = useMemo(() => {
    if (!rawOrderId) return null;
    const parsed = Number(rawOrderId);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }, [rawOrderId]);

  const { data: order, isLoading, isError } = useOrderDetail(orderId);

  const resultState = useMemo<ResultState>(() => {
    if (order) {
      if (
        order.status === ORDER_STATUS.Cancelled ||
        order.status === ORDER_STATUS.Refunded
      ) {
        return "failed";
      }

      const hasFailedPayment =
        order.payments.length > 0 &&
        order.payments.every((p) => p.status === PAYMENT_STATUS.Failed);
      if (hasFailedPayment) {
        return "failed";
      }

      const isOrderPaid =
        order.status === ORDER_STATUS.Paid ||
        order.status === ORDER_STATUS.Processing ||
        order.status === ORDER_STATUS.Shipped ||
        order.status === ORDER_STATUS.Completed ||
        order.status === ORDER_STATUS.Delivered ||
        order.payments.some(
          (p) =>
            p.status === PAYMENT_STATUS.Paid ||
            p.status === PAYMENT_STATUS.Succeeded
        );

      if (isOrderPaid) {
        return "success";
      }

      if (statusParam === "cod") {
        return "cod";
      }

      return "pending";
    }

    if (statusParam === "cod") return "cod";
    if (
      statusParam === "failed" ||
      statusParam === "cancelled" ||
      statusParam === "error" ||
      (vnpCode !== null && vnpCode !== "00")
    ) {
      return "failed";
    }
    if (statusParam === "success" || vnpCode === "00") {
      return "success";
    }
    return "pending";
  }, [order, statusParam, vnpCode]);

  if (orderId && isLoading) {
    return (
      <div className="store-container py-4 pb-12 sm:py-8 lg:py-14">
        <div className="mobile-bleed-surface mx-auto max-w-none space-y-4 px-4 py-6 sm:max-w-lg sm:p-8">
          <Skeleton className="mx-auto h-14 w-14 rounded-full" />
          <Skeleton className="mx-auto h-6 w-48 rounded-md" />
          <Skeleton className="mx-auto h-4 w-64 rounded-sm" />
          <Skeleton className="h-28 w-full rounded-md" />
        </div>
      </div>
    );
  }

  const orderStatusMeta = order ? getOrderStatusMeta(order.status) : null;

  return (
    <div className="store-container py-4 pb-12 sm:py-8 lg:py-14">
      <div className="mobile-bleed-surface mx-auto max-w-none px-4 py-6 sm:max-w-lg sm:p-8">
        <div className="text-center">
          {resultState === "success" ? (
            <CheckCircle
              className="mx-auto h-14 w-14 text-success"
              weight="fill"
            />
          ) : resultState === "cod" ? (
            <Package
              className="mx-auto h-14 w-14 text-primary"
              weight="duotone"
            />
          ) : resultState === "failed" ? (
            <XCircle
              className="mx-auto h-14 w-14 text-danger"
              weight="fill"
            />
          ) : (
            <Clock
              className="mx-auto h-14 w-14 text-warning"
              weight="duotone"
            />
          )}

          <h1 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {resultState === "success"
              ? "Thanh toán thành công"
              : resultState === "cod"
                ? "Đặt hàng thành công"
                : resultState === "failed"
                  ? "Thanh toán chưa hoàn tất"
                  : "Đơn hàng đang chờ thanh toán"}
          </h1>

          <p className="mt-2 text-sm text-foreground-muted">
            {resultState === "success"
              ? "Cảm ơn bạn đã mua sắm tại Mart24. Đơn hàng của bạn đã được xác nhận thanh toán."
              : resultState === "cod"
                ? "Đơn hàng của bạn đã được ghi nhận. Bạn sẽ thanh toán tiền mặt khi nhận hàng."
                : resultState === "failed"
                  ? "Giao dịch không thành công hoặc đã bị hủy. Bạn có thể kiểm tra lại đơn hàng và thanh toán lại."
                  : "Chúng tôi chưa nhận được xác nhận chuyển khoản cho đơn hàng này."}
          </p>
        </div>

        {order ? (
          <div className="mt-6 space-y-3 rounded-md border border-border bg-surface-subtle p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground-muted">Mã đơn hàng</span>
              <span className="price-text font-bold text-foreground">
                #{order.orderNumber}
              </span>
            </div>

            {orderStatusMeta ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-foreground-muted">Trạng thái</span>
                <Badge variant={orderStatusMeta.tone}>
                  {orderStatusMeta.label}
                </Badge>
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground-muted">Tổng thanh toán</span>
              <span className="price-text font-bold text-primary">
                {formatVND(order.totalMinor)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground-muted">Thời gian đặt</span>
              <span className="price-text text-foreground">
                {formatDateTime(order.createdAt)}
              </span>
            </div>
          </div>
        ) : orderId && isError ? (
          <div className="price-text mt-6 rounded-md border border-border bg-surface-subtle p-4 text-center text-xs text-foreground-muted">
            Không thể tải chi tiết đơn hàng #{orderId}. Bạn có thể kiểm tra trong mục Đơn hàng của tôi.
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {(resultState === "pending" || resultState === "failed") && orderId ? (
            <Button asChild>
              <Link to={`/account/orders/${orderId}`}>
                Thử thanh toán lại
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : null}

          <Button
            asChild
            variant={
              (resultState === "pending" || resultState === "failed") && orderId
                ? "outline"
                : "primary"
            }
          >
            <Link to={orderId ? `/account/orders/${orderId}` : "/account/orders"}>
              <Receipt className="h-4 w-4" />
              {orderId ? "Xem chi tiết đơn hàng" : "Xem đơn hàng"}
            </Link>
          </Button>

          <Button asChild variant="outline">
            <Link to="/catalog">Tiếp tục mua sắm</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
