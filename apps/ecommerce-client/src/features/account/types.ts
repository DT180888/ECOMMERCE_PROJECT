export interface UserProfileDto {
  userId: string;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  createdAt: string;
}

export interface UpdateProfilePayload {
  fullName: string | null;
  phone: string | null;
  dateOfBirth: string | null;
}

export interface UserAddressDto {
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

export interface PagedAddressesResponse {
  items: UserAddressDto[];
  page: number;
  size: number;
  total: number;
}

export interface UpsertAddressPayload {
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

export interface OrderSummaryDto {
  orderId: number;
  orderNumber: string;
  status: number;
  totalMinor: number | null;
  createdAt: string;
  itemCount: number;
  firstItemProductName: string | null;
  firstItemImageUrl: string | null;
}

export interface PagedOrdersResponse {
  items: OrderSummaryDto[];
  page: number;
  size: number;
  total: number;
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

export interface OrderDetailDto {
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

export interface CreatePaymentUrlResponse {
  paymentUrl: string;
}

export interface PromotionSummaryDto {
  promotionId: number;
  code: string | null;
  name: string;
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

export interface CustomerLoyaltyDashboardDto {
  profile: LoyaltyProfileDto;
  recentLedger: LoyaltyLedgerItemDto[];
}

export interface TierConfigDto {
  tierName: string;
  colorHex: string;
  minAnnualSpendMinor: number;
  pointMultiplier: number;
  description: string;
  perks: string[];
}

export type RmaResolutionAction = "Refund" | "ExchangeNew" | "StoreCredit";

export interface CreateRmaItemPayload {
  orderItemId: number;
  quantity: number;
  reason: string;
  proofImages?: string[];
  resolutionAction: RmaResolutionAction;
}

export interface CreateTicketPayload {
  orderId?: number | null;
  subject: string;
  category: string;
  priority?: string;
  message: string;
  attachments?: string[];
  rmaItem?: CreateRmaItemPayload | null;
}

export interface CreateTicketResponse {
  ticketId: number;
  ticketCode: string;
  status: string;
  createdAt: string;
}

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

export interface PagedTicketsResponse {
  items: TicketSummaryDto[];
  page: number;
  pageSize: number;
  total: number;
}

export interface TicketMessageDto {
  id: number;
  senderType: string;
  senderId: string;
  senderName: string;
  message: string;
  attachmentsJson: string | null;
  createdAt: string;
}

export interface TicketRmaDto {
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
  messages: TicketMessageDto[];
  rmaRequests: TicketRmaDto[];
}
