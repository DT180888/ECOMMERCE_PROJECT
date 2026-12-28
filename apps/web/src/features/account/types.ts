export interface UserProfileDto {
  id?: string;
  email?: string;
  fullName?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
  avatarUrl?: string | null;
}

export interface AddressDto {
  id: number;
  label?: string | null;
  recipientName: string;
  phone?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postalCode?: string | null;
  country?: string;
  isDefault?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export interface AddressFormPayload {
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
  latitude?: number | null;
  longitude?: number | null;
}

export interface CustomerVoucherDto {
  id?: number;
  code: string;
  title?: string | null;
  name?: string | null;
  description?: string | null;
  discountType?: string | null;
  discountValue?: number;
  maxDiscountMinor?: number | null;
  minOrderMinor?: number | null;
  expiresAt?: string | null;
  isUsed?: boolean;
  isUsable?: boolean;
}

export interface LoyaltyTransactionDto {
  id?: number;
  pointsDelta?: number;
  points?: number;
  reason?: string | null;
  description?: string | null;
  orderId?: number | null;
  createdAt?: string;
}

export interface LoyaltyDashboardDto {
  currentTier?: string;
  tierName?: string;
  pointsBalance?: number;
  availablePoints?: number;
  annualSpendMinor?: number;
  nextTierName?: string | null;
  spendToNextTierMinor?: number | null;
  pointMultiplier?: number;
  recentTransactions?: LoyaltyTransactionDto[];
  transactions?: LoyaltyTransactionDto[];
}

export interface LoyaltyTierConfigDto {
  tierName: string;
  colorHex?: string;
  minAnnualSpendMinor: number;
  pointMultiplier: number;
  description?: string;
  perks?: string[];
}

export interface OrderItemDto {
  id?: number;
  orderItemId?: number;
  skuId?: number;
  productId?: number;
  productName?: string;
  skuName?: string;
  skuCode?: string;
  imageUrl?: string | null;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor?: number;
}

export interface OrderSummaryDto {
  id: number;
  orderCode?: string;
  status: string | number;
  paymentStatus?: string | number;
  paymentMethod?: string;
  totalMinor: number;
  subtotalMinor?: number;
  shippingFeeMinor?: number;
  discountMinor?: number;
  loyaltyDiscountMinor?: number;
  createdAt: string;
  itemCount?: number;
  items?: OrderItemDto[];
  trackingNumber?: string | null;
  carrier?: string | null;
  shippingAddressText?: string | null;
  recipientName?: string | null;
  recipientPhone?: string | null;
  notes?: string | null;
}

export interface TicketMessageDto {
  id: number;
  senderName?: string;
  senderRole?: string;
  isStaff?: boolean;
  message: string;
  attachments?: string[] | null;
  createdAt: string;
}

export interface TicketDto {
  id: number;
  ticketCode?: string;
  orderId?: number | null;
  subject: string;
  category: string;
  priority?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  messages?: TicketMessageDto[];
  rmaStatus?: string | null;
  refundAmountMinor?: number | null;
}
