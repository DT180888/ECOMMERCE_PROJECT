import { http } from "@/lib/http";

export const ORDER_STATUS_META: Record<
  number,
  { label: string; tone: "warning" | "info" | "success" | "danger" | "neutral" }
> = {
  0: { label: "Chờ xử lý", tone: "warning" },
  1: { label: "Chờ thanh toán", tone: "warning" },
  2: { label: "Đã thanh toán", tone: "info" },
  3: { label: "Đang xử lý", tone: "info" },
  4: { label: "Đang giao", tone: "info" },
  5: { label: "Hoàn tất", tone: "success" },
  6: { label: "Đã hủy", tone: "danger" },
  7: { label: "Hoàn tiền", tone: "danger" },
  8: { label: "Đã giao", tone: "success" },
};

export const PAYMENT_STATUS_META: Record<number, string> = {
  0: "Chờ thanh toán",
  1: "Đã thanh toán",
  2: "Thất bại",
  3: "Đã hoàn tiền",
  4: "Thành công",
};

export const SHIPMENT_STATUS_META: Record<number, string> = {
  0: "Chờ lấy hàng",
  1: "Đã bàn giao",
  2: "Đang vận chuyển",
  3: "Đã giao hàng",
  4: "Giao thất bại",
};

export interface AdminOrderListItem {
  orderId: number;
  orderNumber: string;
  status: number;
  totalMinor: number | null;
  email: string | null;
  userId: string | null;
  customerName: string | null;
  createdAt: string;
  itemCount: number;
}

export interface ListAdminOrdersResponse {
  items: AdminOrderListItem[];
  page: number;
  size: number;
  total: number;
}

export interface ListAdminOrdersParams {
  status?: number;
  statuses?: string;
  keyword?: string;
  orderNumber?: string;
  email?: string;
  customerName?: string;
  userId?: string;
  minTotal?: number;
  maxTotal?: number;
  createdFrom?: string;
  createdTo?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export interface AdminOrderDetailDto {
  orderId: number;
  orderNumber: string;
  status: number;
  currency: string;
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number | null;
  notes: string | null;
  expiresAt: string | null;
  createdAt: string;
  paidAt: string | null;
  completedAt: string | null;
  email: string | null;
  shipToAddress: {
    addressId: number;
    recipientName: string;
    phone: string | null;
    line1: string;
    line2: string | null;
    city: string;
    state: string | null;
    postalCode: string | null;
    country: string;
  } | null;
  items: Array<{
    skuId: number;
    productName: string;
    skuName: string | null;
    qty: number;
    unitPriceMinor: number;
    discountMinor: number;
    taxMinor: number;
    lineTotalMinor: number | null;
  }>;
  payments: Array<{
    paymentId: number;
    provider: string;
    providerRef: string | null;
    amountMinor: number;
    status: number;
    paidAt: string | null;
    createdAt: string;
  }>;
  shipments: Array<{
    shipmentId: number;
    carrier: string;
    serviceCode: string | null;
    trackingNumber: string | null;
    status: number;
    shippedAt: string | null;
    deliveredAt: string | null;
    createdAt: string;
  }>;
}

export const ordersApi = {
  list: async (params: ListAdminOrdersParams): Promise<ListAdminOrdersResponse> => {
    const res = await http.get<ListAdminOrdersResponse>("/api/v1/admin/orders", {
      params,
    });
    return res.data;
  },

  getDetail: async (orderId: number): Promise<AdminOrderDetailDto> => {
    const res = await http.get<AdminOrderDetailDto>(`/api/v1/admin/orders/${orderId}`);
    return res.data;
  },

  updateStatus: async (orderId: number, status: number, note?: string): Promise<void> => {
    await http.patch(`/api/v1/admin/orders/${orderId}/status`, { status, note });
  },

  updateShipmentTracking: async (
    shipmentId: number,
    payload: { carrier: string; trackingNumber: string; status: number },
  ): Promise<void> => {
    await http.patch(`/api/v1/admin/shipments/${shipmentId}/tracking`, payload);
  },

  cleanupExpiredAwaitingPayment: async (): Promise<unknown> => {
    const res = await http.post("/api/v1/admin/orders/cleanup-awaiting-payment");
    return res.data;
  },

  createDraft: async (payload: {
    customerId?: string | null;
    customerName: string;
    customerPhone?: string | null;
    customerEmail?: string | null;
    shippingAddress?: string | null;
    notes?: string | null;
    items: Array<{
      skuId: number;
      quantity: number;
      customUnitPriceMinor?: number | null;
    }>;
    shippingFeeMinor?: number;
    discountMinor?: number;
    paymentMethod?: string;
    isPaid?: boolean;
  }): Promise<{ orderId: number; orderNumber: string; totalMinor: number }> => {
    const res = await http.post<{
      orderId: number;
      orderNumber: string;
      totalMinor: number;
    }>("/api/v1/admin/orders", payload);
    return res.data;
  },
};
