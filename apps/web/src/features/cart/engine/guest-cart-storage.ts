"use client";

import { create } from "zustand";
import type { AddToCartInput, SmartCartItem } from "./types";

const STORAGE_KEY = "CART_V1";
const MAX_CART_QTY = 20;

export function clampCartQty(quantity: number, maxStock?: number): number {
  const upper =
    maxStock && maxStock > 0 ? Math.min(MAX_CART_QTY, maxStock) : MAX_CART_QTY;
  return Math.min(upper, Math.max(1, Math.round(quantity)));
}

function readGuestCart(): SmartCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SmartCartItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: SmartCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

interface GuestCartStore {
  items: SmartCartItem[];
  hydrated: boolean;
  hydrate: () => void;
  addItem: (input: AddToCartInput) => void;
  setQty: (skuId: number, quantity: number) => void;
  removeItem: (skuId: number) => void;
  toggleSelect: (skuId: number, isSelected: boolean) => void;
  toggleSelectAll: (isSelected: boolean) => void;
  clear: () => void;
}

export const useGuestCartStore = create<GuestCartStore>((set, get) => ({
  items: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    set({ items: readGuestCart(), hydrated: true });
  },

  addItem: (input) => {
    const current = get().hydrated ? get().items : readGuestCart();
    const existing = current.find((item) => item.skuId === input.skuId);

    const next = existing
      ? current.map((item) =>
          item.skuId === input.skuId
            ? {
                ...item,
                quantity: clampCartQty(
                  item.quantity + input.quantity,
                  input.availableStock || item.availableStock,
                ),
                unitPrice: input.unitPrice,
                availableStock: input.availableStock || item.availableStock,
                isSelected: true,
              }
            : item,
        )
      : [
          ...current,
          {
            id: input.skuId,
            skuId: input.skuId,
            productId: input.productId,
            productSlug: input.productSlug,
            productName: input.productName,
            skuLabel: input.skuLabel,
            imageUrl: input.imageUrl ?? null,
            unitPrice: input.unitPrice,
            availableStock: input.availableStock || MAX_CART_QTY,
            quantity: clampCartQty(input.quantity, input.availableStock),
            isSelected: true,
          },
        ];

    writeGuestCart(next);
    set({ items: next, hydrated: true });
  },

  setQty: (skuId, quantity) => {
    const current = get().hydrated ? get().items : readGuestCart();
    const next =
      quantity <= 0
        ? current.filter((item) => item.skuId !== skuId)
        : current.map((item) =>
            item.skuId === skuId
              ? {
                  ...item,
                  quantity: clampCartQty(quantity, item.availableStock),
                }
              : item,
          );
    writeGuestCart(next);
    set({ items: next, hydrated: true });
  },

  removeItem: (skuId) => {
    const current = get().hydrated ? get().items : readGuestCart();
    const next = current.filter((item) => item.skuId !== skuId);
    writeGuestCart(next);
    set({ items: next, hydrated: true });
  },

  toggleSelect: (skuId, isSelected) => {
    const current = get().hydrated ? get().items : readGuestCart();
    const next = current.map((item) =>
      item.skuId === skuId ? { ...item, isSelected } : item,
    );
    writeGuestCart(next);
    set({ items: next, hydrated: true });
  },

  toggleSelectAll: (isSelected) => {
    const current = get().hydrated ? get().items : readGuestCart();
    const next = current.map((item) => ({ ...item, isSelected }));
    writeGuestCart(next);
    set({ items: next, hydrated: true });
  },

  clear: () => {
    writeGuestCart([]);
    set({ items: [], hydrated: true });
  },
}));
