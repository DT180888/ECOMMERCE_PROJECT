export const FREE_SHIPPING_THRESHOLD_MINOR = 500_000;

const vndFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("vi-VN");

export function formatVND(minor?: number | null): string {
  return vndFormatter.format(minor ?? 0);
}

export function formatNumber(value?: number | null): string {
  return numberFormatter.format(value ?? 0);
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export type StatusTone = "neutral" | "success" | "warning" | "danger";

export interface StatusMeta {
  label: string;
  tone: StatusTone;
}

/**
 * Matches ECommerce_BE OrderStatus enum:
 * Pending=0, AwaitingPayment=1, Paid=2, Processing=3, Shipped=4, Completed=5, Cancelled=6, Refunded=7, Delivered=8
 */
export const ORDER_STATUS_META: Record<number, StatusMeta> = {
  0: { label: "Chờ xử lý", tone: "warning" },
  1: { label: "Chờ thanh toán", tone: "warning" },
  2: { label: "Đã thanh toán", tone: "success" },
  3: { label: "Đang chuẩn bị hàng", tone: "neutral" },
  4: { label: "Đang giao hàng", tone: "neutral" },
  5: { label: "Hoàn tất", tone: "success" },
  6: { label: "Đã hủy", tone: "danger" },
  7: { label: "Đã hoàn tiền", tone: "neutral" },
  8: { label: "Đã giao hàng", tone: "success" },
};

export function getOrderStatusMeta(status: number): StatusMeta {
  return ORDER_STATUS_META[status] ?? { label: `Trạng thái #${status}`, tone: "neutral" };
}

/**
 * Matches ECommerce_BE PaymentStatus enum:
 * Pending=0, Paid=1, Failed=2, Refunded=3, Succeeded=4
 */
export const PAYMENT_STATUS_META: Record<number, StatusMeta> = {
  0: { label: "Chờ thanh toán", tone: "warning" },
  1: { label: "Đã thanh toán", tone: "success" },
  2: { label: "Thanh toán thất bại", tone: "danger" },
  3: { label: "Đã hoàn tiền", tone: "neutral" },
  4: { label: "Thành công", tone: "success" },
};

export function getPaymentStatusMeta(status: number): StatusMeta {
  return PAYMENT_STATUS_META[status] ?? { label: "Không xác định", tone: "neutral" };
}

/**
 * Matches ECommerce_BE ShipmentStatus enum:
 * Pending=0, Shipped=1, InTransit=2, Delivered=3, Failed=4
 */
export const SHIPMENT_STATUS_META: Record<number, StatusMeta> = {
  0: { label: "Chờ lấy hàng", tone: "warning" },
  1: { label: "Đã bàn giao vận chuyển", tone: "neutral" },
  2: { label: "Đang vận chuyển", tone: "neutral" },
  3: { label: "Đã giao thành công", tone: "success" },
  4: { label: "Giao thất bại", tone: "danger" },
};

export function getShipmentStatusMeta(status: number): StatusMeta {
  return SHIPMENT_STATUS_META[status] ?? { label: "Đang cập nhật", tone: "neutral" };
}

export function getTicketStatusMeta(status: string): StatusMeta {
  switch ((status || "").toLowerCase()) {
    case "open":
      return { label: "Mới gửi", tone: "warning" };
    case "inprogress":
      return { label: "Đang xử lý", tone: "neutral" };
    case "waitingcustomer":
      return { label: "Chờ phản hồi của bạn", tone: "warning" };
    case "resolved":
      return { label: "Đã giải quyết", tone: "success" };
    case "closed":
      return { label: "Đã đóng", tone: "neutral" };
    default:
      return { label: status || "Đang xử lý", tone: "neutral" };
  }
}
