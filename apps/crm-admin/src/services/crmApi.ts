import { http } from "@/lib/http";

/* ── Users / Customers ───────────────────────────────────── */
export interface AdminUserDto {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  isLocked: boolean;
  createdAt: string;
  roles: string[];
}

export interface PagedUsersResponse {
  items: AdminUserDto[];
  page: number;
  size: number;
  total: number;
}

export const usersApi = {
  list: async (params: {
    page?: number;
    size?: number;
    search?: string;
    email?: string;
    fullName?: string;
    phone?: string;
    role?: string;
    isLocked?: boolean;
    createdFrom?: string;
    createdTo?: string;
    sortBy?: string;
    sortDir?: string;
  }): Promise<PagedUsersResponse> => {
    const res = await http.get<PagedUsersResponse>("/api/v1/admin/users", {
      params,
    });
    return res.data;
  },
};

/* ── Customer 360, Notes & Tags ──────────────────────────── */
export interface CustomerTagDto {
  id?: number;
  tagId?: number;
  name: string;
  colorHex: string;
  description?: string | null;
  customerCount?: number;
}

export interface CustomerNoteDto {
  id: number;
  userId?: string;
  authorAdminId: string;
  authorName: string;
  content: string;
  category: string;
  isPinned: boolean;
  createdAt: string;
}

export interface Customer360Response {
  profile: {
    userId: string;
    email: string | null;
    fullName: string | null;
    phone: string | null;
    dateOfBirth: string | null;
    createdAt: string;
    isEmailConfirmed: boolean;
    isLocked: boolean;
  };
  metrics: {
    lifetimeSpendMinor: number;
    totalOrderCount: number;
    completedOrderCount: number;
    cancelledOrderCount: number;
    aovMinor: number;
    lastOrderDate: string | null;
  };
  loyalty: {
    pointsBalance: number;
    lifetimePointsEarned: number;
    currentTier: string;
    tierMultiplier: number;
    annualSpendMinor: number;
  } | null;
  rfm: {
    segmentKey: string;
    rScore: number;
    fScore: number;
    mScore: number;
    recencyDays: number;
    calculatedAt: string;
  } | null;
  tags: Array<{
    tagId: number;
    name: string;
    colorHex: string;
    description: string | null;
  }>;
  recentOrders: Array<{
    orderId: number;
    orderNumber: string;
    status: number;
    statusText: string;
    totalMinor: number;
    itemCount: number;
    createdAt: string;
  }>;
  addresses: Array<{
    addressId: number;
    recipientName: string;
    phone: string | null;
    fullAddress: string;
    isDefault: boolean;
  }>;
  availableVouchers: Array<{
    couponId: number;
    code: string;
    promotionName: string;
    discountType: number;
    discountValue: number;
    expiresAt: string | null;
  }>;
  pinnedNotes: CustomerNoteDto[];
  activities: Array<{
    id: number;
    eventType: string;
    title: string;
    description: string | null;
    metadataJson: string | null;
    performedBy: string | null;
    createdAt: string;
  }>;
}

export const customer360Api = {
  get360: async (userId: string): Promise<Customer360Response> => {
    const res = await http.get<Customer360Response>(
      `/api/v1/admin/customers/${encodeURIComponent(userId)}/360`,
    );
    return res.data;
  },

  listNotes: async (userId: string): Promise<CustomerNoteDto[]> => {
    const res = await http.get<CustomerNoteDto[]>(
      `/api/v1/admin/customers/${encodeURIComponent(userId)}/notes`,
    );
    return res.data;
  },

  createNote: async (
    userId: string,
    payload: { content: string; category?: string; isPinned?: boolean },
  ): Promise<CustomerNoteDto> => {
    const res = await http.post<CustomerNoteDto>(
      `/api/v1/admin/customers/${encodeURIComponent(userId)}/notes`,
      payload,
    );
    return res.data;
  },

  deleteNote: async (userId: string, noteId: number): Promise<void> => {
    await http.delete(
      `/api/v1/admin/customers/${encodeURIComponent(userId)}/notes/${noteId}`,
    );
  },

  togglePinNote: async (
    userId: string,
    noteId: number,
    isPinned: boolean,
  ): Promise<void> => {
    await http.patch(
      `/api/v1/admin/customers/${encodeURIComponent(userId)}/notes/${noteId}/pin`,
      { isPinned },
    );
  },

  listTags: async (): Promise<CustomerTagDto[]> => {
    const res = await http.get<CustomerTagDto[]>("/api/v1/admin/customers/tags");
    return res.data;
  },

  createTag: async (payload: {
    name: string;
    colorHex?: string;
    description?: string;
  }): Promise<CustomerTagDto> => {
    const res = await http.post<CustomerTagDto>(
      "/api/v1/admin/customers/tags",
      payload,
    );
    return res.data;
  },

  assignTags: async (userId: string, tagIds: number[]): Promise<void> => {
    await http.put(
      `/api/v1/admin/customers/${encodeURIComponent(userId)}/tags`,
      { tagIds },
    );
  },
};

/* ── Loyalty ─────────────────────────────────────────────── */
export interface LoyaltyTierConfigDto {
  tierName: string;
  colorHex: string;
  minAnnualSpendMinor: number;
  pointMultiplier: number;
  description: string;
  perks: string[];
}

export interface LoyaltyProfileDto {
  userId: string;
  pointsBalance: number;
  lifetimePointsEarned: number;
  currentTier: string;
  tierMultiplier: number;
  annualSpendMinor: number;
  nextTier: string | null;
  spendNeededForNextTierMinor: number | null;
  progressToNextTierPercent: number | null;
  tierExpiresAt: string | null;
  updatedAt: string;
}

export interface LoyaltyLedgerItemDto {
  id: number;
  orderId: number | null;
  pointsDelta: number;
  balanceAfter: number;
  sourceType: string;
  description: string;
  createdByAdminId: string | null;
  createdAt: string;
}

export const loyaltyApi = {
  getTiersConfig: async (): Promise<LoyaltyTierConfigDto[]> => {
    const res = await http.get<LoyaltyTierConfigDto[]>(
      "/api/v1/admin/loyalty/tiers-config",
    );
    return res.data;
  },

  getProfile: async (userId: string): Promise<LoyaltyProfileDto> => {
    const res = await http.get<LoyaltyProfileDto>(
      `/api/v1/admin/loyalty/users/${encodeURIComponent(userId)}`,
    );
    return res.data;
  },

  getLedger: async (
    userId: string,
    page = 1,
    pageSize = 20,
  ): Promise<{ items: LoyaltyLedgerItemDto[]; page: number; pageSize: number; total: number }> => {
    const res = await http.get(
      `/api/v1/admin/loyalty/users/${encodeURIComponent(userId)}/ledger`,
      { params: { page, pageSize } },
    );
    return res.data;
  },

  adjustPoints: async (
    userId: string,
    payload: { pointsDelta: number; reason: string },
  ): Promise<{ userId: string; pointsDelta: number; newBalance: number; reason: string; adjustedAt: string }> => {
    const res = await http.post(
      `/api/v1/admin/loyalty/users/${encodeURIComponent(userId)}/adjust-points`,
      payload,
    );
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

  approveRma: async (
    ticketId: number,
    payload: {
      rmaId: number;
      status: "Approved" | "Refunded" | "Rejected";
      refundAmountMinor?: number;
      note?: string;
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

/* ── RFM Segmentation ────────────────────────────────────── */
export interface RfmSegmentSummaryDto {
  key: string;
  name: string;
  colorHex: string;
  description: string;
  customerCount: number;
  percentage: number;
  averageSpendMinor: number;
  averageOrders: number;
}

export interface RfmSegmentUserDto {
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  rScore: number;
  fScore: number;
  mScore: number;
  recencyDays: number;
  orderCount: number;
  totalSpendMinor: number;
  lastOrderDate: string;
}

export const rfmApi = {
  getSegments: async (): Promise<RfmSegmentSummaryDto[]> => {
    const res = await http.get<RfmSegmentSummaryDto[]>("/api/v1/admin/customers/segments");
    return res.data;
  },

  getSegmentUsers: async (
    segmentKey: string,
    params: { keyword?: string; page?: number; pageSize?: number },
  ): Promise<{ items: RfmSegmentUserDto[]; page: number; pageSize: number; total: number }> => {
    const res = await http.get(
      `/api/v1/admin/customers/segments/${encodeURIComponent(segmentKey)}/users`,
      { params },
    );
    return res.data;
  },

  calculateNow: async (): Promise<string> => {
    const res = await http.post<string>("/api/v1/admin/customers/segments/calculate-now");
    return res.data;
  },

  exportCsv: async (segmentKey: string): Promise<void> => {
    const res = await http.get(
      `/api/v1/admin/customers/segments/${encodeURIComponent(segmentKey)}/export`,
      { responseType: "blob" },
    );
    const blob = new Blob([res.data as BlobPart], {
      type: "text/csv;charset=utf-8;",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rfm-${segmentKey.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

/* ── Automation Triggers ─────────────────────────────────── */
export interface AutomationTriggerDto {
  id: number;
  triggerName: string;
  eventType: string;
  channel: string;
  templateContent: string;
  couponCodeTemplate: string | null;
  isEnabled: boolean;
  updatedAt: string;
}

export const automationApi = {
  list: async (): Promise<AutomationTriggerDto[]> => {
    const res = await http.get<AutomationTriggerDto[]>(
      "/api/v1/admin/automation/triggers",
    );
    return res.data;
  },

  create: async (payload: {
    triggerName: string;
    eventType: string;
    channel: string;
    templateContent: string;
    couponCodeTemplate?: string;
    isEnabled?: boolean;
  }): Promise<AutomationTriggerDto> => {
    const res = await http.post<AutomationTriggerDto>(
      "/api/v1/admin/automation/triggers",
      payload,
    );
    return res.data;
  },

  update: async (
    id: number,
    payload: {
      triggerName: string;
      channel: string;
      templateContent: string;
      couponCodeTemplate?: string;
    },
  ): Promise<void> => {
    await http.put(`/api/v1/admin/automation/triggers/${id}`, payload);
  },

  toggle: async (id: number, isEnabled: boolean): Promise<void> => {
    await http.patch(`/api/v1/admin/automation/triggers/${id}/toggle`, {
      isEnabled,
    });
  },

  runNow: async (): Promise<string> => {
    const res = await http.post<string>("/api/v1/admin/automation/triggers/run-now");
    return res.data;
  },
};
