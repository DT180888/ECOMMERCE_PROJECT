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

export interface AddCartItemPayload {
  skuId: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
  isSelected?: boolean;
}

export interface MergeCartPayload {
  items: Array<{
    skuId: number;
    quantity: number;
  }>;
}

/**
 * Unified item model consumed by CartDrawer, CartPage, and StoreHeader
 * regardless of whether the customer is a Guest or Authenticated user.
 */
export interface SmartCartItem {
  /** Remote `cartItemId` when authenticated; equals `skuId` for guests */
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

export interface AddToSmartCartInput {
  skuId: number;
  productId: number;
  productSlug: string;
  productName: string;
  skuName: string;
  skuCode?: string | null;
  imageUrl?: string | null;
  unitPrice: number;
  availableStock: number;
  quantity: number;
}
