"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface WishlistItem {
  productId: number;
  slug: string;
  name: string;
  brandName?: string | null;
  imageUrl?: string | null;
  minPriceMinor: number;
  inStock?: boolean;
  addedAt: string;
}

interface WishlistState {
  items: WishlistItem[];
  has: (productId: number) => boolean;
  toggle: (item: Omit<WishlistItem, "addedAt">) => boolean;
  remove: (productId: number) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      has: (productId) => get().items.some((x) => x.productId === productId),
      toggle: (item) => {
        const exists = get().items.some((x) => x.productId === item.productId);
        if (exists) {
          set({
            items: get().items.filter((x) => x.productId !== item.productId),
          });
          return false;
        }
        set({
          items: [
            { ...item, addedAt: new Date().toISOString() },
            ...get().items,
          ],
        });
        return true;
      },
      remove: (productId) =>
        set({ items: get().items.filter((x) => x.productId !== productId) }),
      clear: () => set({ items: [] }),
    }),
    {
      name: "WISHLIST_V1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
