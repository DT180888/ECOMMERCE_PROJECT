export interface PromotionDto {
  promotionId: number;
  code: string | null;
  name: string;
  type: number; // 0 = Percentage, 1 = FixedAmount
  value: number;
  startsAt: string | null;
  endsAt: string | null;
  isActive: boolean;
  maxRedemptions: number | null;
  redemptionsCount: number;
  categoryIds: number[];
  productIds: number[];
  scope: number; // 0 = Order, 1 = Category, 2 = Product
  minOrderAmount: number | null;
  maxDiscountAmount: number | null;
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

export interface CouponDto {
  couponId: number;
  code: string;
  promotionId: number;
  isRedeemed: boolean;
  redeemedBy: string | null;
  redeemedAt: string | null;
  ownerId: string | null;
  promotion: PromotionSummaryDto | null;
}
