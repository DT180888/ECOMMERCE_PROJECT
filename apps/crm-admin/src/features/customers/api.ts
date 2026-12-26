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
  loyaltyTier?: string;
  tags?: Array<{
    tagId: number;
    name: string;
    colorHex: string;
  }>;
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
    loyaltyTier?: string;
    tagId?: number;
  }): Promise<PagedUsersResponse> => {
    const res = await http.get<PagedUsersResponse>("/api/v1/admin/users", {
      params,
    });
    return res.data;
  },

  setLockStatus: async (userId: string, isLocked: boolean): Promise<void> => {
    await http.patch(`/api/v1/admin/users/${encodeURIComponent(userId)}/lock`, {
      isLocked,
    });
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

  deleteTag: async (tagId: number): Promise<void> => {
    await http.delete(`/api/v1/admin/customers/tags/${tagId}`);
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

  updateTiersConfig: async (
    tiers: LoyaltyTierConfigDto[],
  ): Promise<LoyaltyTierConfigDto[]> => {
    const res = await http.put<LoyaltyTierConfigDto[]>(
      "/api/v1/admin/loyalty/tiers-config",
      { tiers },
    );
    return res.data;
  },

  recalculateTiers: async (): Promise<{ totalProfiles: number; updatedProfiles: number }> => {
    const res = await http.post<{ totalProfiles: number; updatedProfiles: number }>(
      "/api/v1/admin/loyalty/recalculate-tiers",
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

