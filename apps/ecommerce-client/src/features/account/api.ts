import { http } from "@/lib/http";
import type {
  CreatePaymentUrlResponse,
  CreateTicketPayload,
  CreateTicketResponse,
  CustomerLoyaltyDashboardDto,
  OrderDetailDto,
  PagedAddressesResponse,
  PagedOrdersResponse,
  PagedTicketsResponse,
  TicketDetailDto,
  TierConfigDto,
  UpdateProfilePayload,
  UpsertAddressPayload,
  UserProfileDto,
  VoucherDto,
} from "./types";

export const accountApi = {
  getProfile: async (): Promise<UserProfileDto> => {
    const res = await http.get<UserProfileDto>("/api/v1/me/profile");
    return res.data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<void> => {
    await http.put("/api/v1/me/profile", payload);
  },

  getAddresses: async (params?: {
    page?: number;
    size?: number;
  }): Promise<PagedAddressesResponse> => {
    const res = await http.get<PagedAddressesResponse>("/api/v1/me/addresses", {
      params,
    });
    return res.data;
  },

  createAddress: async (
    payload: UpsertAddressPayload
  ): Promise<{ addressId: number }> => {
    const res = await http.post<{ addressId: number }>(
      "/api/v1/me/addresses",
      payload
    );
    return res.data;
  },

  updateAddress: async (
    id: number,
    payload: UpsertAddressPayload
  ): Promise<void> => {
    await http.put(`/api/v1/me/addresses/${id}`, payload);
  },

  deleteAddress: async (id: number): Promise<void> => {
    await http.delete(`/api/v1/me/addresses/${id}`);
  },

  setDefaultAddress: async (id: number): Promise<void> => {
    await http.put(`/api/v1/me/addresses/${id}/set-default`);
  },

  getOrders: async (params?: {
    page?: number;
    size?: number;
    statuses?: string;
  }): Promise<PagedOrdersResponse> => {
    const res = await http.get<PagedOrdersResponse>("/api/v1/me/orders", {
      params,
    });
    return res.data;
  },

  getOrderDetail: async (orderId: number): Promise<OrderDetailDto> => {
    const res = await http.get<OrderDetailDto>(`/api/v1/orders/${orderId}`);
    return res.data;
  },

  createPaymentUrl: async (payload: {
    orderId: number;
    returnUrl: string;
  }): Promise<CreatePaymentUrlResponse> => {
    const res = await http.post<CreatePaymentUrlResponse>(
      "/api/v1/payments/create-url",
      payload
    );
    return res.data;
  },

  getVouchers: async (): Promise<VoucherDto[]> => {
    const res = await http.get<VoucherDto[]>("/api/v1/me/vouchers");
    return res.data ?? [];
  },

  getLoyalty: async (): Promise<CustomerLoyaltyDashboardDto> => {
    const res = await http.get<CustomerLoyaltyDashboardDto>(
      "/api/v1/me/loyalty"
    );
    return res.data;
  },

  getTiersConfig: async (): Promise<TierConfigDto[]> => {
    const res = await http.get<TierConfigDto[]>("/api/v1/loyalty/tiers-config");
    return res.data ?? [];
  },

  getTickets: async (params?: {
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PagedTicketsResponse> => {
    const res = await http.get<PagedTicketsResponse>("/api/v1/me/tickets", {
      params,
    });
    return res.data;
  },

  getTicketDetail: async (ticketId: number): Promise<TicketDetailDto> => {
    const res = await http.get<TicketDetailDto>(
      `/api/v1/me/tickets/${ticketId}`
    );
    return res.data;
  },

  createTicket: async (
    payload: CreateTicketPayload
  ): Promise<CreateTicketResponse> => {
    const res = await http.post<CreateTicketResponse>(
      "/api/v1/me/tickets",
      payload
    );
    return res.data;
  },

  addTicketMessage: async (
    ticketId: number,
    payload: { message: string; attachments?: string[] }
  ): Promise<void> => {
    await http.post(`/api/v1/me/tickets/${ticketId}/messages`, payload);
  },

  cancelOrder: async (orderId: number, reason?: string): Promise<void> => {
    await http.post(`/api/v1/orders/${orderId}/cancel`, {
      reason: reason?.trim() || null,
    });
  },

  reorderOrder: async (
    orderId: number
  ): Promise<{
    addedItemCount: number;
    totalQuantityAdded: number;
    skippedItems: Array<{ skuId: number; productName: string; reason: string }>;
  }> => {
    const res = await http.post<{
      addedItemCount: number;
      totalQuantityAdded: number;
      skippedItems: Array<{ skuId: number; productName: string; reason: string }>;
    }>(`/api/v1/orders/${orderId}/reorder`);
    return res.data;
  },
};
