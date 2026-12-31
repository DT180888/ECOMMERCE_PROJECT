"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { useCart } from "@/features/cart";
import { toast } from "@/components/ui/toast";
import type {
  CustomerVoucherDto,
  LoyaltyDashboardDto,
} from "@/features/account/types";
import { normalizeAddressList } from "@/features/account/address-utils";
import type {
  CheckoutPreviewDto,
  CreateOrderResponseDto,
  PaymentMethod,
  PaymentUrlResponseDto,
  ShippingMethod,
} from "./types";

function unwrapList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.items)) return obj.items as T[];
    if (Array.isArray(obj.data)) return obj.data as T[];
  }
  return [];
}

function unwrapObject<T>(raw: unknown): T {
  if (raw && typeof raw === "object" && "data" in raw) {
    return (raw as { data: T }).data;
  }
  return raw as T;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useCheckoutOrchestrator(enabled: boolean) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { items, summary } = useCart();

  const selectedItems = React.useMemo(
    () => items.filter((i) => i.isSelected),
    [items],
  );

  const [shipToAddressId, setShipToAddressId] = React.useState<number | null>(
    null,
  );
  const [shippingMethod, setShippingMethod] =
    React.useState<ShippingMethod>("Standard");
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("SePay");
  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState("");
  const [pointsToRedeem, setPointsToRedeem] = React.useState(0);
  const [notes, setNotes] = React.useState("");

  const [activeOrderId, setActiveOrderId] = React.useState<number | null>(null);
  const [paymentData, setPaymentData] =
    React.useState<PaymentUrlResponseDto | null>(null);
  const idempotencyRef = React.useRef<{
    fingerprint: string;
    key: string;
  } | null>(null);

  const addressesQuery = useQuery({
    queryKey: queryKeys.account.addresses,
    enabled,
    queryFn: async () => {
      const res = await api.get("/api/v1/me/addresses");
      return normalizeAddressList(res);
    },
  });

  const vouchersQuery = useQuery({
    queryKey: queryKeys.account.vouchers,
    enabled,
    queryFn: async () => {
      const res = await api.get("/api/v1/me/vouchers");
      return unwrapList<CustomerVoucherDto>(res);
    },
  });

  const loyaltyQuery = useQuery({
    queryKey: queryKeys.account.loyalty,
    enabled,
    queryFn: async () => {
      const res = await api.get("/api/v1/me/loyalty");
      return unwrapObject<LoyaltyDashboardDto>(res);
    },
  });

  // Auto-select default address on initial load
  React.useEffect(() => {
    const list = addressesQuery.data;
    if (!list || list.length === 0 || shipToAddressId !== null) return;
    const def = list.find((a) => a.isDefault) ?? list[0];
    if (def) setShipToAddressId(def.id);
  }, [addressesQuery.data, shipToAddressId]);

  const previewQuery = useQuery({
    queryKey: [
      "checkout",
      "preview",
      shipToAddressId,
      appliedCoupon,
      pointsToRedeem,
      shippingMethod,
      summary.selectedSubtotalMinor,
    ],
    enabled: enabled && selectedItems.length > 0,
    queryFn: async () => {
      const res = await api.get("/api/v1/checkout/preview", {
        params: {
          shipToAddressId: shipToAddressId ?? undefined,
          couponCode: appliedCoupon || undefined,
          pointsToRedeem: pointsToRedeem > 0 ? pointsToRedeem : undefined,
          shippingMethod,
        },
      });
      return unwrapObject<CheckoutPreviewDto>(res);
    },
  });

  const placeOrderMutation = useMutation({
    mutationFn: async () => {
      if (!shipToAddressId) {
        throw new Error("Vui lòng chọn hoặc thêm địa chỉ giao hàng.");
      }
      if (selectedItems.length === 0) {
        throw new Error("Không có sản phẩm nào được chọn để thanh toán.");
      }

      const itemsFingerprint = [...selectedItems]
        .sort((a, b) => a.skuId - b.skuId)
        .map((item) => `${item.skuId}:${item.quantity}`)
        .join(",");
      const fingerprint = JSON.stringify({
        items: itemsFingerprint,
        shipToAddressId,
        shippingMethod,
        paymentMethod,
        appliedCoupon,
        pointsToRedeem,
        notes: notes.trim(),
      });

      const key =
        idempotencyRef.current?.fingerprint === fingerprint
          ? idempotencyRef.current.key
          : generateIdempotencyKey();
      idempotencyRef.current = { fingerprint, key };

      const orderRes = await api.post(
        "/api/v1/orders/checkout",
        {
          shipToAddressId,
          billToAddressId: shipToAddressId,
          notes: notes.trim() || null,
          couponCode: appliedCoupon || null,
          pointsToRedeem,
          shippingMethod,
          paymentMethod,
        },
        { headers: { "Idempotency-Key": key } },
      );

      const orderDto = unwrapObject<CreateOrderResponseDto>(orderRes);
      const orderId = orderDto.orderId ?? orderDto.id;
      if (!orderId) {
        throw new Error("Không nhận được mã đơn hàng từ hệ thống.");
      }

      if (paymentMethod === "COD") {
        return { orderId, payment: null as PaymentUrlResponseDto | null };
      }

      const returnUrl = `${window.location.origin}/payment-result?orderId=${orderId}`;
      const payRes = await api.post("/api/v1/payments/create-url", {
        orderId,
        returnUrl,
      });
      const payment = unwrapObject<PaymentUrlResponseDto>(payRes);
      return { orderId, payment };
    },
    onSuccess: ({ orderId, payment }) => {
      idempotencyRef.current = null;
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.list() });

      if (paymentMethod === "COD") {
        router.push(`/payment-result?orderId=${orderId}&method=COD`);
        return;
      }

      if (payment?.qrCodeUrl || payment?.qrUrl || payment?.accountNumber) {
        setActiveOrderId(orderId);
        setPaymentData(payment);
        return;
      }

      if (
        payment?.paymentUrl &&
        (paymentMethod === "SePay" ||
          payment.paymentUrl.includes("qr.sepay.vn"))
      ) {
        try {
          const parsed = new URL(payment.paymentUrl);
          const amountParam = Number(parsed.searchParams.get("amount"));
          setActiveOrderId(orderId);
          setPaymentData({
            ...payment,
            qrCodeUrl: payment.paymentUrl,
            bankName: parsed.searchParams.get("bank"),
            accountNumber: parsed.searchParams.get("acc"),
            transferContent: parsed.searchParams.get("des") ?? `ORD${orderId}`,
            amountMinor: Number.isFinite(amountParam) ? amountParam : undefined,
          });
        } catch {
          setActiveOrderId(orderId);
          setPaymentData({
            ...payment,
            qrCodeUrl: payment.paymentUrl,
            transferContent: `ORD${orderId}`,
          });
        }
        return;
      }

      if (payment?.paymentUrl) {
        window.location.href = payment.paymentUrl;
        return;
      }

      router.push(`/payment-result?orderId=${orderId}`);
    },
    onError: (err) => {
      const message =
        err instanceof Error
          ? err.message
          : "Đặt hàng không thành công, vui lòng thử lại.";
      toast.error(message);
    },
  });

  const applyCoupon = (code?: string) => {
    const next = (code ?? couponInput).trim().toUpperCase();
    setCouponInput(next);
    setAppliedCoupon(next);
  };

  return {
    selectedItems,
    summary,
    addresses: addressesQuery.data ?? [],
    addressesLoading: addressesQuery.isLoading,
    vouchers: vouchersQuery.data ?? [],
    loyalty: loyaltyQuery.data,
    preview: previewQuery.data,
    previewLoading: previewQuery.isFetching,
    shipToAddressId,
    setShipToAddressId,
    shippingMethod,
    setShippingMethod,
    paymentMethod,
    setPaymentMethod,
    couponInput,
    setCouponInput,
    appliedCoupon,
    applyCoupon,
    pointsToRedeem,
    setPointsToRedeem,
    notes,
    setNotes,
    placeOrder: () => placeOrderMutation.mutate(),
    isPlacingOrder: placeOrderMutation.isPending,
    activeOrderId,
    paymentData,
    clearPaymentMonitor: () => {
      setActiveOrderId(null);
      setPaymentData(null);
    },
  };
}
