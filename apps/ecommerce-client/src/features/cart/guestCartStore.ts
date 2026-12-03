import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface GuestCartItem {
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
  isSelected: boolean;
}

const MAX_ITEM_QTY = 20;

interface GuestCartState {
  items: GuestCartItem[];
  addItem: (item: Omit<GuestCartItem, "isSelected"> & { isSelected?: boolean }) => void;
  updateItem: (skuId: number, patch: { quantity?: number; isSelected?: boolean }) => void;
  toggleAll: (selected: boolean) => void;
  removeItem: (skuId: number) => void;
  clear: () => void;
}

export const useGuestCartStore = create<GuestCartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (incoming) => {
        const items = get().items;
        const idx = items.findIndex((x) => x.skuId === incoming.skuId);
        const cap = Math.min(
          MAX_ITEM_QTY,
          incoming.availableStock > 0 ? incoming.availableStock : MAX_ITEM_QTY
        );
        if (idx >= 0) {
          const current = items[idx]!;
          const nextQty = Math.min(cap, Math.max(1, current.quantity + incoming.quantity));
          const updated = [...items];
          updated[idx] = {
            ...current,
            ...incoming,
            quantity: nextQty,
            isSelected: incoming.isSelected ?? current.isSelected,
          };
          set({ items: updated });
          return;
        }
        set({
          items: [
            {
              ...incoming,
              quantity: Math.min(cap, Math.max(1, incoming.quantity)),
              isSelected: incoming.isSelected ?? true,
            },
            ...items,
          ],
        });
      },
      updateItem: (skuId, patch) => {
        set({
          items: get().items.map((item) => {
            if (item.skuId !== skuId) return item;
            const cap = Math.min(
              MAX_ITEM_QTY,
              item.availableStock > 0 ? item.availableStock : MAX_ITEM_QTY
            );
            const nextQty =
              patch.quantity !== undefined
                ? Math.min(cap, Math.max(1, patch.quantity))
                : item.quantity;
            return {
              ...item,
              quantity: nextQty,
              isSelected: patch.isSelected ?? item.isSelected,
            };
          }),
        });
      },
      toggleAll: (selected) => {
        set({
          items: get().items.map((item) => ({ ...item, isSelected: selected })),
        });
      },
      removeItem: (skuId) => {
        set({ items: get().items.filter((item) => item.skuId !== skuId) });
      },
      clear: () => set({ items: [] }),
    }),
    {
      name: "CART_V1",
    }
  )
);
