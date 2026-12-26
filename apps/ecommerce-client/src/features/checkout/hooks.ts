import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { checkoutApi } from "./api";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  type CreateAddressPayload,
  type CreateOrderPayload,
  type CreatePaymentUrlPayload,
  type OrderDetailResponse,
} from "./types";

const ADDRESS_LIST_PARAMS = { page: 1, size: 20 } as const;

export function useAddresses() {
  return useQuery({
    queryKey: queryKeys.account.addresses(ADDRESS_LIST_PARAMS),
    queryFn: () => checkoutApi.getAddresses(ADDRESS_LIST_PARAMS.page, ADDRESS_LIST_PARAMS.size),
  });
}

export function useCreateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAddressPayload) => checkoutApi.createAddress(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me", "addresses"] });
      toast.success("Đã thêm địa chỉ giao hàng mới.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể thêm địa chỉ mới."
      );
    },
  });
}

export function useMyVouchers() {
  return useQuery({
    queryKey: queryKeys.promotions.myVouchers,
    queryFn: checkoutApi.getMyVouchers,
  });
}

export function useCheckoutPreview(
  shipToAddressId: number | null,
  couponCode: string | null,
  pointsToRedeem = 0,
  shippingMethod = "STANDARD"
) {
  const trimmedCode = couponCode?.trim() || null;
  const safePoints = Math.max(0, Math.floor(pointsToRedeem));
  const isPickup = shippingMethod === "PICKUP";
  return useQuery({
    queryKey: [
      ...queryKeys.checkout.preview({
        shipToAddressId,
        couponCode: trimmedCode,
        pointsToRedeem: safePoints,
      }),
      shippingMethod,
    ],
    queryFn: () =>
      checkoutApi.getCheckoutPreview({
        shipToAddressId: shipToAddressId ?? undefined,
        couponCode: trimmedCode,
        pointsToRedeem: safePoints,
        shippingMethod,
      }),
    enabled: isPickup || Boolean(shipToAddressId && shipToAddressId > 0),
    placeholderData: keepPreviousData,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => checkoutApi.createOrder(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.promotions.myVouchers }),
        queryClient.invalidateQueries({ queryKey: ["me", "loyalty"] }),
      ]);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể tạo đơn hàng."
      );
    },
  });
}

export function useCreatePaymentUrl() {
  return useMutation({
    mutationFn: (payload: CreatePaymentUrlPayload) =>
      checkoutApi.createPaymentUrl(payload),
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Không thể khởi tạo mã thanh toán VietQR."
      );
    },
  });
}

export function isOrderTerminalOrPaid(order?: OrderDetailResponse | null): boolean {
  if (!order) return false;

  const terminalOrderStatuses: number[] = [
    ORDER_STATUS.Paid,
    ORDER_STATUS.Processing,
    ORDER_STATUS.Shipped,
    ORDER_STATUS.Completed,
    ORDER_STATUS.Cancelled,
    ORDER_STATUS.Refunded,
    ORDER_STATUS.Delivered,
  ];
  if (terminalOrderStatuses.includes(order.status)) {
    return true;
  }

  return order.payments.some(
    (p) =>
      p.status === PAYMENT_STATUS.Paid ||
      p.status === PAYMENT_STATUS.Succeeded ||
      p.status === PAYMENT_STATUS.Failed ||
      p.status === PAYMENT_STATUS.Refunded
  );
}

export function useOrderPolling(orderId: number | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId ?? 0),
    queryFn: () => checkoutApi.getOrderDetail(orderId as number),
    enabled: Boolean(enabled && orderId && orderId > 0),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (isOrderTerminalOrPaid(data)) {
        return false;
      }
      return 5000;
    },
    refetchIntervalInBackground: false,
  });
}

export function useOrderDetail(orderId: number | null) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId ?? 0),
    queryFn: () => checkoutApi.getOrderDetail(orderId as number),
    enabled: Boolean(orderId && orderId > 0),
  });
}
