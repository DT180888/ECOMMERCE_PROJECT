import type { BadgeProps } from "@/components/ui/badge";

export type NormalizedOrderStatus =
  | "pending"
  | "awaitingpayment"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "refunded"
  | "delivered"
  | "unknown";

const ORDER_STATUS_BY_CODE: Record<number, NormalizedOrderStatus> = {
  0: "pending",
  1: "awaitingpayment",
  2: "paid",
  3: "processing",
  4: "shipped",
  5: "completed",
  6: "cancelled",
  7: "refunded",
  8: "delivered",
};

const ORDER_STATUS_META: Record<
  NormalizedOrderStatus,
  { label: string; tone: NonNullable<BadgeProps["tone"]> }
> = {
  pending: { label: "Chờ xác nhận", tone: "warning" },
  awaitingpayment: { label: "Chờ thanh toán", tone: "warning" },
  paid: { label: "Đã thanh toán", tone: "fresh" },
  processing: { label: "Đang xử lý", tone: "primary" },
  shipped: { label: "Đang giao", tone: "primary" },
  completed: { label: "Hoàn thành", tone: "fresh" },
  cancelled: { label: "Đã hủy", tone: "danger" },
  refunded: { label: "Đã hoàn tiền", tone: "danger" },
  delivered: { label: "Đã giao", tone: "fresh" },
  unknown: { label: "Đang cập nhật", tone: "neutral" },
};

const PAYMENT_STATUS_BY_CODE: Record<number, string> = {
  0: "pending",
  1: "paid",
  2: "failed",
  3: "refunded",
  4: "succeeded",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "Chờ thanh toán",
  paid: "Đã thanh toán",
  failed: "Thất bại",
  refunded: "Đã hoàn tiền",
  succeeded: "Thành công",
};

export function normalizeOrderStatus(
  status: string | number | null | undefined,
): NormalizedOrderStatus {
  if (typeof status === "number") {
    return ORDER_STATUS_BY_CODE[status] ?? "unknown";
  }
  if (typeof status === "string") {
    const trimmed = status.trim();
    if (/^\d+$/.test(trimmed)) {
      return ORDER_STATUS_BY_CODE[Number(trimmed)] ?? "unknown";
    }
    const lower = trimmed.toLowerCase();
    if (lower in ORDER_STATUS_META) {
      return lower as NormalizedOrderStatus;
    }
    if (lower === "shipping") return "shipped";
  }
  return "unknown";
}

export function getOrderStatusMeta(
  status: string | number | null | undefined,
): { key: NormalizedOrderStatus; label: string; tone: NonNullable<BadgeProps["tone"]> } {
  const key = normalizeOrderStatus(status);
  const meta = ORDER_STATUS_META[key];
  return { key, ...meta };
}

export function normalizePaymentStatus(
  paymentStatus: string | number | null | undefined,
): string {
  if (typeof paymentStatus === "number") {
    return PAYMENT_STATUS_BY_CODE[paymentStatus] ?? "unknown";
  }
  if (typeof paymentStatus === "string") {
    const trimmed = paymentStatus.trim();
    if (/^\d+$/.test(trimmed)) {
      return PAYMENT_STATUS_BY_CODE[Number(trimmed)] ?? "unknown";
    }
    return trimmed.toLowerCase();
  }
  return "unknown";
}

export function getPaymentStatusLabel(
  paymentStatus: string | number | null | undefined,
): string {
  const key = normalizePaymentStatus(paymentStatus);
  return PAYMENT_STATUS_LABELS[key] ?? String(paymentStatus ?? "—");
}

export function isOrderPaid(
  status: string | number | null | undefined,
  paymentStatus?: string | number | null | undefined,
): boolean {
  const payKey = normalizePaymentStatus(paymentStatus);
  const orderKey = normalizeOrderStatus(status);
  return (
    payKey === "paid" ||
    payKey === "succeeded" ||
    orderKey === "paid" ||
    orderKey === "processing" ||
    orderKey === "shipped" ||
    orderKey === "delivered" ||
    orderKey === "completed"
  );
}
