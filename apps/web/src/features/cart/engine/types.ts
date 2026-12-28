export interface RemoteCartItemDto {
  cartItemId: number;
  skuId: number;
  productId: number;
  productSlug: string;
  name: string;
  skuCode: string;
  priceMinor: number;
  quantity: number;
  primaryImageUrl?: string | null;
  isSelected: boolean;
}

export interface RemoteCartDto {
  cartId: number;
  totalItems: number;
  subtotalMinor: number;
  items: RemoteCartItemDto[];
}

export interface SmartCartItem {
  /** Remote `cartItemId` when authenticated; equals `skuId` for guest */
  id: number;
  skuId: number;
  productId: number;
  productSlug: string;
  productName: string;
  skuLabel: string;
  imageUrl?: string | null;
  unitPrice: number;
  availableStock: number;
  quantity: number;
  isSelected: boolean;
}

export interface AddToCartInput {
  skuId: number;
  productId: number;
  productSlug: string;
  productName: string;
  skuLabel: string;
  imageUrl?: string | null;
  unitPrice: number;
  availableStock: number;
  quantity: number;
}

export interface CartSummary {
  totalItems: number;
  selectedItemsCount: number;
  subtotalMinor: number;
  selectedSubtotalMinor: number;
}

export interface FreeshipProgress {
  thresholdMinor: number;
  remainingMinor: number;
  progressPercent: number;
  unlocked: boolean;
}
