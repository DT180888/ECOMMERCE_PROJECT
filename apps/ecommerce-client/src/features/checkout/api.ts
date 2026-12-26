import { http } from "@/lib/http";
import type {
  CheckoutPreviewResponse,
  CreateAddressPayload,
  CreateAddressResponse,
  CreateOrderPayload,
  CreateOrderResponse,
  CreatePaymentUrlPayload,
  CreatePaymentUrlResponse,
  ListAddressesResponse,
  OrderDetailResponse,
  VoucherDto,
} from "./types";

export const checkoutApi = {
  getAddresses: async (page = 1, size = 20): Promise<ListAddressesResponse> => {
    const res = await http.get<ListAddressesResponse>("/api/v1/me/addresses", {
      params: { page, size },
    });
    return res.data;
  },

  createAddress: async (
    payload: CreateAddressPayload
  ): Promise<CreateAddressResponse> => {
    const res = await http.post<CreateAddressResponse>(
      "/api/v1/me/addresses",
      payload
    );
    return res.data;
  },

  getMyVouchers: async (): Promise<VoucherDto[]> => {
    const res = await http.get<VoucherDto[]>("/api/v1/me/vouchers");
    return res.data ?? [];
  },

  getCheckoutPreview: async (params: {
    shipToAddressId?: number | null;
    billToAddressId?: number | null;
    couponCode?: string | null;
    pointsToRedeem?: number;
    shippingMethod?: string;
  }): Promise<CheckoutPreviewResponse> => {
    const query: Record<string, string | number> = {};
    if (params.shipToAddressId && params.shipToAddressId > 0) {
      query.shipToAddressId = params.shipToAddressId;
    }
    if (params.billToAddressId) {
      query.billToAddressId = params.billToAddressId;
    }
    if (params.couponCode && params.couponCode.trim()) {
      query.couponCode = params.couponCode.trim();
    }
    if (params.pointsToRedeem && params.pointsToRedeem > 0) {
      query.pointsToRedeem = params.pointsToRedeem;
    }
    if (params.shippingMethod) {
      query.shippingMethod = params.shippingMethod;
    }
    const res = await http.get<CheckoutPreviewResponse>(
      "/api/v1/checkout/preview",
      { params: query }
    );
    return res.data;
  },

  createOrder: async (
    payload: CreateOrderPayload
  ): Promise<CreateOrderResponse> => {
    const res = await http.post<CreateOrderResponse>(
      "/api/v1/orders/checkout",
      payload
    );
    return res.data;
  },

  createPaymentUrl: async (
    payload: CreatePaymentUrlPayload
  ): Promise<CreatePaymentUrlResponse> => {
    const res = await http.post<CreatePaymentUrlResponse>(
      "/api/v1/payments/create-url",
      payload
    );
    return res.data;
  },

  getOrderDetail: async (orderId: number): Promise<OrderDetailResponse> => {
    const res = await http.get<OrderDetailResponse>(
      `/api/v1/orders/${orderId}`
    );
    return res.data;
  },
};
