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
  shippingCarrier?: string | null;
}

export const SHIPPING_CARRIER_META: Record<
  string,
  { label: string; tone: "warning" | "info" | "success" | "danger" | "neutral" }
> = {
  SIMULATED_EXPRESS: { label: "Hỏa tốc 30-60p", tone: "warning" },
  STORE_PICKUP: { label: "Nhận tại quầy", tone: "success" },
  STANDARD: { label: "Tiêu chuẩn", tone: "neutral" },
  Standard: { label: "Tiêu chuẩn", tone: "neutral" },
};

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
  carrier?: string;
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

  dispatchShipment: async (
    orderId: number,
    providerCode = "SIMULATED_EXPRESS",
  ): Promise<{
    shipmentId: number;
    orderId: number;
    carrier: string;
    serviceCode: string;
    trackingNumber: string;
    status: number;
  }> => {
    const res = await http.post<{
      shipmentId: number;
      orderId: number;
      carrier: string;
      serviceCode: string;
      trackingNumber: string;
      status: number;
    }>(`/api/v1/admin/orders/${orderId}/dispatch`, { providerCode });
    return res.data;
  },
};

/* ── Tickets & RMA ───────────────────────────────────────── */
export interface TicketSummaryDto {
  id: number;
  ticketCode: string;
  userId: string;
  customerName: string | null;
  customerEmail: string | null;
  orderId: number | null;
  orderNumber: string | null;
  subject: string;
  category: string;
  priority: string;
  status: string;
  assignedAdminId: string | null;
  assignedAdminName: string | null;
  createdAt: string;
  resolvedAt: string | null;
  messageCount: number;
  hasRma: boolean;
}

export interface TicketDetailDto {
  id: number;
  ticketCode: string;
  userId: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  orderId: number | null;
  orderNumber: string | null;
  subject: string;
  category: string;
  priority: string;
  status: string;
  assignedAdminId: string | null;
  assignedAdminName: string | null;
  createdAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  messages: Array<{
    id: number;
    senderType: string;
    senderId: string;
    senderName: string;
    message: string;
    attachmentsJson: string | null;
    createdAt: string;
  }>;
  rmaRequests: Array<{
    id: number;
    orderId: number;
    orderItemId: number;
    productName: string | null;
    quantity: number;
    reason: string;
    proofImagesJson: string | null;
    resolutionAction: string;
    status: string;
    refundAmountMinor: number;
    processedAt: string | null;
  }>;
}

export const ticketsApi = {
  list: async (params: {
    status?: string;
    statuses?: string;
    priority?: string;
    category?: string;
    assignedAdminId?: string;
    ticketCode?: string;
    subject?: string;
    orderNumber?: string;
    hasRma?: boolean;
    keyword?: string;
    createdFrom?: string;
    createdTo?: string;
    resolvedFrom?: string;
    resolvedTo?: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<{ items: TicketSummaryDto[]; page: number; pageSize: number; total: number }> => {
    const res = await http.get("/api/v1/admin/tickets", { params });
    return res.data;
  },

  getDetail: async (ticketId: number): Promise<TicketDetailDto> => {
    const res = await http.get<TicketDetailDto>(`/api/v1/admin/tickets/${ticketId}`);
    return res.data;
  },

  create: async (payload: {
    userId: string;
    orderId?: number | null;
    subject: string;
    category: string;
    priority?: string;
    message: string;
  }): Promise<{ ticketId: number; ticketCode: string; status: string; createdAt: string }> => {
    const res = await http.post("/api/v1/admin/tickets", payload);
    return res.data;
  },

  reply: async (
    ticketId: number,
    payload: { message: string; attachments?: string[] },
  ): Promise<void> => {
    await http.post(`/api/v1/admin/tickets/${ticketId}/messages`, payload);
  },

  updateStatus: async (ticketId: number, status: string): Promise<void> => {
    await http.patch(`/api/v1/admin/tickets/${ticketId}/status`, { status });
  },

  assign: async (ticketId: number, assignedAdminId: string): Promise<void> => {
    await http.post(`/api/v1/admin/tickets/${ticketId}/assign`, { assignedAdminId });
  },

  listAssignees: async (
    search?: string,
  ): Promise<
    Array<{
      id: string;
      email: string;
      fullName: string | null;
      roles: string[];
    }>
  > => {
    const res = await http.get("/api/v1/admin/tickets/assignees", {
      params: search ? { search } : undefined,
    });
    return res.data;
  },

  listCustomerOrders: async (
    ticketId: number,
    search?: string,
  ): Promise<
    Array<{
      orderId: number;
      orderNumber: string;
      status: number;
      totalMinor: number | null;
      createdAt: string;
    }>
  > => {
    const res = await http.get(
      `/api/v1/admin/tickets/${ticketId}/customer-orders`,
      {
        params: search ? { search } : undefined,
      },
    );
    return res.data;
  },

  updateOrder: async (ticketId: number, orderId: number | null): Promise<void> => {
    await http.patch(`/api/v1/admin/tickets/${ticketId}/order`, { orderId });
  },

  approveRma: async (
    ticketId: number,
    payload: {
      rmaId: number;
      status: "Approved" | "Refunded" | "Rejected";
      refundAmountMinor?: number;
      note?: string;
      restockInventory?: boolean;
    },
  ): Promise<void> => {
    await http.post(`/api/v1/admin/tickets/${ticketId}/rma/approve-refund`, payload);
  },
};

/* ── Abandoned Carts ─────────────────────────────────────── */
export interface AbandonedCartDto {
  cartId: number;
  userId: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  items: Array<{
    cartItemId: number;
    skuId: number;
    skuCode: string;
    productName: string;
    quantity: number;
    priceMinor: number;
    totalMinor: number;
  }>;
  totalItemsCount: number;
  totalMinor: number;
  lastActivityAt: string;
  recoveryCount: number;
  lastRecoverySentAt: string | null;
  isRecovered: boolean;
}

export const abandonedCartsApi = {
  list: async (params: {
    keyword?: string;
    isRecovered?: boolean;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    minTotalMinor?: number;
    maxTotalMinor?: number;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortDir?: string;
  }): Promise<{ items: AbandonedCartDto[]; page: number; pageSize: number; total: number }> => {
    const res = await http.get("/api/v1/admin/abandoned-carts", { params });
    return res.data;
  },

  sendRecovery: async (
    cartId: number,
    payload: { couponCode?: string; customNote?: string },
  ): Promise<{ recoveryLogId: number; recipientEmail: string; triggerType: string; sentAt: string }> => {
    const res = await http.post(
      `/api/v1/admin/abandoned-carts/${cartId}/send-recovery`,
      payload,
    );
    return res.data;
  },
};

