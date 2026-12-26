export interface AddressDto {
  addressId: number;
  label: string | null;
  recipientName: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string | null;
  country: string;
  isDefault: boolean;
}

export interface ListAddressesResponse {
  items: AddressDto[];
  page: number;
  size: number;
  total: number;
}

export interface CreateAddressPayload {
  label?: string | null;
  recipientName: string;
  phone?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postalCode?: string | null;
  country: string;
  isDefault: boolean;
}

export interface CreateAddressResponse {
  addressId: number;
}

export interface PromotionSummaryDto {
  promotionId: number;
  code: string | null;
  name: string;
  /** 0 = Percentage, 1 = Fixed amount */
  type: number;
  value: number;
  startsAt: string | null;
  endsAt: string | null;
}

export interface VoucherDto {
  couponId: number;
  code: string;
  promotionId: number;
  isRedeemed: boolean;
  redeemedBy: string | null;
  redeemedAt: string | null;
  ownerId: string | null;
  promotion: PromotionSummaryDto | null;
}

export interface CheckoutPreviewItemDto {
  skuId: number;
  productName: string;
  skuCode: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
}

export interface CheckoutPreviewResponse {
  items: CheckoutPreviewItemDto[];
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
  shipToAddressId: number;
  billToAddressId: number;
  appliedCoupon: string | null;
  shippingTier: string | null;
  estimatedDelivery: string | null;
  pointsRedeemed?: number;
  loyaltyDiscountMinor?: number;
  availablePoints?: number;
  maxRedeemablePoints?: number;
  pointValueMinor?: number;
  appliedAutoPromotionName?: string | null;
}

export type ShippingMethod = "STANDARD" | "EXPRESS" | "PICKUP";

export interface CreateOrderPayload {
  shipToAddressId?: number | null;
  billToAddressId?: number | null;
  notes?: string | null;
  couponCode?: string | null;
  pointsToRedeem?: number;
  shippingMethod?: ShippingMethod;
  paymentMethod?: "VIETQR" | "COD";
}

export interface CreateOrderResponse {
  orderId: number;
  orderNumber: string;
}

export interface CreatePaymentUrlPayload {
  orderId: number;
  returnUrl: string;
}

export interface CreatePaymentUrlResponse {
  paymentUrl: string;
}

export interface OrderAddressDto {
  addressId: number;
  recipientName: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string | null;
  country: string;
}

export interface OrderItemDto {
  orderItemId: number;
  skuId: number;
  productName: string;
  skuName: string | null;
  qty: number;
  unitPriceMinor: number;
  discountMinor: number;
  taxMinor: number;
  lineTotalMinor: number | null;
}

export interface OrderPaymentDto {
  paymentId: number;
  provider: string;
  providerRef: string | null;
  amountMinor: number;
  status: number;
  paidAt: string | null;
  createdAt: string;
}

export interface OrderShipmentDto {
  shipmentId: number;
  carrier: string;
  serviceCode: string | null;
  trackingNumber: string | null;
  status: number;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export interface OrderDetailResponse {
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
  shipToAddress: OrderAddressDto | null;
  billToAddress: OrderAddressDto | null;
  items: OrderItemDto[];
  payments: OrderPaymentDto[];
  shipments: OrderShipmentDto[];
}

export type PaymentMethod = "vietqr" | "cod";

export const ORDER_STATUS = {
  Pending: 0,
  AwaitingPayment: 1,
  Paid: 2,
  Processing: 3,
  Shipped: 4,
  Completed: 5,
  Cancelled: 6,
  Refunded: 7,
  Delivered: 8,
} as const;

export const PAYMENT_STATUS = {
  Pending: 0,
  Paid: 1,
  Failed: 2,
  Refunded: 3,
  Succeeded: 4,
} as const;
