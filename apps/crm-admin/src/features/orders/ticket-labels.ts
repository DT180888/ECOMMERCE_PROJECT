export type BadgeTone = "primary" | "info" | "warning" | "success" | "danger" | "neutral";

export const TICKET_STATUS_LABELS: Record<string, string> = {
  Open: "Mở mới",
  InProgress: "Đang xử lý",
  WaitingCustomer: "Chờ khách phản hồi",
  Resolved: "Đã giải quyết",
  Closed: "Đã đóng",
};

export const TICKET_STATUS_TONES: Record<string, BadgeTone> = {
  Open: "primary",
  InProgress: "info",
  WaitingCustomer: "warning",
  Resolved: "success",
  Closed: "neutral",
};

export const TICKET_PRIORITY_LABELS: Record<string, string> = {
  Low: "Thấp",
  Normal: "Bình thường",
  High: "Cao",
  Urgent: "Khẩn cấp",
};

export const TICKET_PRIORITY_TONES: Record<string, BadgeTone> = {
  Low: "neutral",
  Normal: "info",
  High: "warning",
  Urgent: "danger",
};

export const TICKET_CATEGORY_LABELS: Record<string, string> = {
  GeneralInquiry: "Tư vấn chung",
  OrderIssue: "Sự cố đơn hàng",
  DefectiveItem: "Sản phẩm lỗi",
  ReturnRefund: "Đổi trả & Hoàn tiền",
};

export const RMA_STATUS_LABELS: Record<string, string> = {
  Pending: "Chờ duyệt",
  Approved: "Đã duyệt",
  Refunded: "Đã hoàn tiền",
  Rejected: "Từ chối",
};

export const RMA_ACTION_LABELS: Record<string, string> = {
  Refund: "Hoàn tiền",
  Replace: "Đổi sản phẩm",
  ReturnRefund: "Trả hàng & Hoàn tiền",
};

export function getTicketStatusLabel(status: string): string {
  return TICKET_STATUS_LABELS[status] ?? status;
}

export function getTicketStatusTone(status: string): BadgeTone {
  return TICKET_STATUS_TONES[status] ?? "neutral";
}

export function getTicketPriorityLabel(priority: string): string {
  return TICKET_PRIORITY_LABELS[priority] ?? priority;
}

export function getTicketPriorityTone(priority: string): BadgeTone {
  return TICKET_PRIORITY_TONES[priority] ?? "neutral";
}

export function getTicketCategoryLabel(category: string): string {
  return TICKET_CATEGORY_LABELS[category] ?? category;
}

export function getRmaStatusLabel(status: string): string {
  return RMA_STATUS_LABELS[status] ?? status;
}

export function getRmaActionLabel(action: string): string {
  return RMA_ACTION_LABELS[action] ?? action;
}
