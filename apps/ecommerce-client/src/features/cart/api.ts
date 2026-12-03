import { http } from "@/lib/http";
import type {
  AddCartItemPayload,
  MergeCartPayload,
  RemoteCartDto,
  UpdateCartItemPayload,
} from "./types";

const MAX_CART_QTY = 20;

export function clampCartQuantity(quantity: number, maxStock?: number): number {
  const upper =
    maxStock && maxStock > 0 ? Math.min(MAX_CART_QTY, maxStock) : MAX_CART_QTY;
  return Math.min(upper, Math.max(1, Math.round(quantity)));
}

export const cartApi = {
  getMyCart: async (): Promise<RemoteCartDto> => {
    const res = await http.get<RemoteCartDto>("/api/v1/me/cart");
    return (
      res.data ?? {
        cartId: 0,
        totalItems: 0,
        subtotalMinor: 0,
        items: [],
      }
    );
  },

  addItem: async (payload: AddCartItemPayload): Promise<void> => {
    await http.post("/api/v1/me/cart/items", {
      skuId: payload.skuId,
      quantity: clampCartQuantity(payload.quantity),
    });
  },

  updateItem: async (
    cartItemId: number,
    payload: UpdateCartItemPayload
  ): Promise<void> => {
    await http.put(`/api/v1/me/cart/items/${cartItemId}`, {
      quantity: clampCartQuantity(payload.quantity),
      isSelected: payload.isSelected,
    });
  },

  removeItem: async (cartItemId: number): Promise<void> => {
    await http.delete(`/api/v1/me/cart/items/${cartItemId}`);
  },

  clearCart: async (): Promise<void> => {
    await http.delete("/api/v1/me/cart");
  },

  mergeCart: async (payload: MergeCartPayload): Promise<void> => {
    if (!payload.items.length) return;
    await http.post("/api/v1/me/cart/merge", {
      items: payload.items.map((x) => ({
        skuId: x.skuId,
        quantity: clampCartQuantity(x.quantity),
      })),
    });
  },
};
