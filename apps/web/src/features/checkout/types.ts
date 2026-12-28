export type ShippingMethod = "Standard" | "Express";
export type PaymentMethod = "COD" | "SePay" | "VNPay";

export interface CheckoutPreviewDto {
  subtotalMinor: number;
  shippingFeeMinor: number;
  couponDiscountMinor?: number;
  discountMinor?: number;
  loyaltyDiscountMinor?: number;
  pointsRedeemed?: number;
  totalMinor: number;
  isFreeShipping?: boolean;
  couponValid?: boolean;
  couponMessage?: string | null;
}

export interface CreateOrderResponseDto {
  orderId?: number;
  id?: number;
  orderCode?: string;
  totalMinor?: number;
  paymentMethod?: string;
  status?: string;
}

export interface PaymentUrlResponseDto {
  paymentUrl?: string | null;
  qrCodeUrl?: string | null;
  qrUrl?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  transferContent?: string | null;
  amountMinor?: number;
  expiresAt?: string | null;
}
