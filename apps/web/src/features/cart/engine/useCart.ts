"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FREE_SHIPPING_THRESHOLD_MINOR } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { api, useSession } from "@/lib/session";
import { toast } from "@/components/ui/toast";
import { clampCartQty, useGuestCartStore } from "./guest-cart-storage";
import type {
  AddToCartInput,
  CartSummary,
  FreeshipProgress,
  RemoteCartDto,
  SmartCartItem,
} from "./types";

const EMPTY_REMOTE_CART: RemoteCartDto = {
  cartId: 0,
  totalItems: 0,
  subtotalMinor: 0,
  items: [],
};

function mapRemoteItem(item: RemoteCartDto["items"][number]): SmartCartItem {
  return {
    id: item.cartItemId,
    skuId: item.skuId,
    productId: item.productId,
    productSlug: item.productSlug,
    productName: item.name,
    skuLabel: item.skuCode,
    imageUrl: item.primaryImageUrl,
    unitPrice: item.priceMinor,
    availableStock: 20,
    quantity: item.quantity,
    isSelected: item.isSelected,
  };
}

export function useCart() {
  const user = useSession((s) => s.user);
  const isAuthenticated = Boolean(user);
  const queryClient = useQueryClient();

  const guestItems = useGuestCartStore((s) => s.items);
  const guestAdd = useGuestCartStore((s) => s.addItem);
  const guestSetQty = useGuestCartStore((s) => s.setQty);
  const guestRemove = useGuestCartStore((s) => s.removeItem);
  const guestToggleSelect = useGuestCartStore((s) => s.toggleSelect);
  const guestToggleSelectAll = useGuestCartStore((s) => s.toggleSelectAll);

  const remoteQuery = useQuery({
    queryKey: queryKeys.cart.remote,
    enabled: isAuthenticated,
    staleTime: 30_000,
    queryFn: async () => {
      const data = await api.get<RemoteCartDto>("/api/v1/me/cart");
      return data ?? EMPTY_REMOTE_CART;
    },
  });

  const invalidateRemote = React.useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
  }, [queryClient]);

  const addMutation = useMutation({
    mutationFn: async (input: AddToCartInput) => {
      await api.post("/api/v1/me/cart/items", {
        skuId: input.skuId,
        quantity: clampCartQty(input.quantity, input.availableStock),
      });
    },
    onSuccess: invalidateRemote,
    onError: (err: Error) => {
      toast.error(err.message || "Không thể thêm vào giỏ hàng");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: {
      cartItemId: number;
      quantity: number;
      isSelected?: boolean;
    }) => {
      await api.put(`/api/v1/me/cart/items/${payload.cartItemId}`, {
        quantity: clampCartQty(payload.quantity),
        isSelected: payload.isSelected,
      });
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.remote });
      const previous = queryClient.getQueryData<RemoteCartDto>(
        queryKeys.cart.remote,
      );
      if (previous) {
        queryClient.setQueryData<RemoteCartDto>(queryKeys.cart.remote, {
          ...previous,
          items: previous.items.map((item) =>
            item.cartItemId === payload.cartItemId
              ? {
                  ...item,
                  quantity: clampCartQty(payload.quantity),
                  isSelected: payload.isSelected ?? item.isSelected,
                }
              : item,
          ),
        });
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKeys.cart.remote, ctx.previous);
      }
      toast.error("Không thể cập nhật số lượng");
    },
    onSettled: invalidateRemote,
  });

  const removeMutation = useMutation({
    mutationFn: async (cartItemId: number) => {
      await api.delete(`/api/v1/me/cart/items/${cartItemId}`);
    },
    onMutate: async (cartItemId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.remote });
      const previous = queryClient.getQueryData<RemoteCartDto>(
        queryKeys.cart.remote,
      );
      if (previous) {
        queryClient.setQueryData<RemoteCartDto>(queryKeys.cart.remote, {
          ...previous,
          items: previous.items.filter((x) => x.cartItemId !== cartItemId),
        });
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKeys.cart.remote, ctx.previous);
      }
      toast.error("Không thể xóa sản phẩm khỏi giỏ");
    },
    onSettled: invalidateRemote,
  });

  const items: SmartCartItem[] = React.useMemo(() => {
    if (!isAuthenticated) return guestItems;
    return (remoteQuery.data?.items ?? []).map(mapRemoteItem);
  }, [isAuthenticated, guestItems, remoteQuery.data]);

  const summary: CartSummary = React.useMemo(() => {
    let totalItems = 0;
    let selectedItemsCount = 0;
    let subtotalMinor = 0;
    let selectedSubtotalMinor = 0;

    for (const item of items) {
      totalItems += item.quantity;
      const lineTotal = item.unitPrice * item.quantity;
      subtotalMinor += lineTotal;
      if (item.isSelected) {
        selectedItemsCount += item.quantity;
        selectedSubtotalMinor += lineTotal;
      }
    }

    return {
      totalItems,
      selectedItemsCount,
      subtotalMinor,
      selectedSubtotalMinor,
    };
  }, [items]);

  const freeship: FreeshipProgress = React.useMemo(() => {
    const base =
      summary.selectedSubtotalMinor > 0
        ? summary.selectedSubtotalMinor
        : summary.subtotalMinor;
    const remainingMinor = Math.max(0, FREE_SHIPPING_THRESHOLD_MINOR - base);
    const progressPercent = Math.min(
      100,
      Math.round((base / FREE_SHIPPING_THRESHOLD_MINOR) * 100),
    );
    return {
      thresholdMinor: FREE_SHIPPING_THRESHOLD_MINOR,
      remainingMinor,
      progressPercent,
      unlocked: base >= FREE_SHIPPING_THRESHOLD_MINOR,
    };
  }, [summary.selectedSubtotalMinor, summary.subtotalMinor]);

  const getSkuQty = React.useCallback(
    (skuId: number) => items.find((i) => i.skuId === skuId)?.quantity ?? 0,
    [items],
  );

  const addItem = React.useCallback(
    async (input: AddToCartInput) => {
      if (!isAuthenticated) {
        guestAdd(input);
        return;
      }
      await addMutation.mutateAsync(input);
    },
    [isAuthenticated, guestAdd, addMutation],
  );

  const setQty = React.useCallback(
    async (skuId: number, quantity: number) => {
      if (!isAuthenticated) {
        guestSetQty(skuId, quantity);
        return;
      }
      const target = items.find((i) => i.skuId === skuId);
      if (!target) return;
      if (quantity <= 0) {
        await removeMutation.mutateAsync(target.id);
        return;
      }
      await updateMutation.mutateAsync({
        cartItemId: target.id,
        quantity,
        isSelected: target.isSelected,
      });
    },
    [isAuthenticated, guestSetQty, items, removeMutation, updateMutation],
  );

  const removeItem = React.useCallback(
    async (skuId: number) => {
      if (!isAuthenticated) {
        guestRemove(skuId);
        return;
      }
      const target = items.find((i) => i.skuId === skuId);
      if (!target) return;
      await removeMutation.mutateAsync(target.id);
    },
    [isAuthenticated, guestRemove, items, removeMutation],
  );

  const toggleSelect = React.useCallback(
    async (skuId: number, isSelected: boolean) => {
      if (!isAuthenticated) {
        guestToggleSelect(skuId, isSelected);
        return;
      }
      const target = items.find((i) => i.skuId === skuId);
      if (!target) return;
      await updateMutation.mutateAsync({
        cartItemId: target.id,
        quantity: target.quantity,
        isSelected,
      });
    },
    [isAuthenticated, guestToggleSelect, items, updateMutation],
  );

  const toggleSelectAll = React.useCallback(
    async (isSelected: boolean) => {
      if (!isAuthenticated) {
        guestToggleSelectAll(isSelected);
        return;
      }
      await Promise.all(
        items
          .filter((i) => i.isSelected !== isSelected)
          .map((i) =>
            updateMutation.mutateAsync({
              cartItemId: i.id,
              quantity: i.quantity,
              isSelected,
            }),
          ),
      );
    },
    [isAuthenticated, guestToggleSelectAll, items, updateMutation],
  );

  return {
    items,
    summary,
    freeship,
    isLoading: isAuthenticated ? remoteQuery.isLoading : false,
    isMutating:
      addMutation.isPending ||
      updateMutation.isPending ||
      removeMutation.isPending,
    getSkuQty,
    addItem,
    setQty,
    removeItem,
    toggleSelect,
    toggleSelectAll,
  };
}
