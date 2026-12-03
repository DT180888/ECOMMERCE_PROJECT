import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { useAuthStore } from "@/features/auth/store";
import { cartApi, clampCartQuantity } from "./api";
import { useCartDrawerStore } from "./drawerStore";
import { useGuestCartStore } from "./guestCartStore";
import type {
  AddToSmartCartInput,
  RemoteCartDto,
  SmartCartItem,
} from "./types";

function recomputeRemoteCart(
  cart: RemoteCartDto,
  items: RemoteCartDto["items"]
): RemoteCartDto {
  return {
    ...cart,
    items,
    totalItems: items.reduce((sum, x) => sum + x.quantity, 0),
    subtotalMinor: items
      .filter((x) => x.isSelected)
      .reduce((sum, x) => sum + x.priceMinor * x.quantity, 0),
  };
}

export function useSmartCart() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const isAuthenticated = Boolean(user);

  const openDrawer = useCartDrawerStore((s) => s.openDrawer);
  const guestItems = useGuestCartStore((s) => s.items);
  const addGuestItem = useGuestCartStore((s) => s.addItem);
  const updateGuestItem = useGuestCartStore((s) => s.updateItem);
  const toggleAllGuest = useGuestCartStore((s) => s.toggleAll);
  const removeGuestItem = useGuestCartStore((s) => s.removeItem);
  const clearGuestCart = useGuestCartStore((s) => s.clear);

  const remoteQuery = useQuery({
    queryKey: queryKeys.cart.remote,
    queryFn: cartApi.getMyCart,
    enabled: initialized && isAuthenticated,
  });

  const items = useMemo<SmartCartItem[]>(() => {
    if (isAuthenticated) {
      const remoteItems = remoteQuery.data?.items ?? [];
      return remoteItems.map((it) => ({
        id: it.cartItemId,
        skuId: it.skuId,
        productId: it.productId,
        productSlug: it.productSlug,
        productName: it.name,
        skuLabel: it.skuCode,
        imageUrl: it.primaryImageUrl,
        unitPrice: it.priceMinor,
        availableStock: 20,
        quantity: it.quantity,
        isSelected: it.isSelected,
      }));
    }

    return guestItems.map((it) => ({
      id: it.skuId,
      skuId: it.skuId,
      productId: it.productId,
      productSlug: it.productSlug,
      productName: it.productName,
      skuLabel: it.skuName || it.skuCode || "",
      imageUrl: it.imageUrl,
      unitPrice: it.unitPrice,
      availableStock: it.availableStock,
      quantity: it.quantity,
      isSelected: it.isSelected,
    }));
  }, [isAuthenticated, remoteQuery.data?.items, guestItems]);

  const invalidateRemoteAndCheckout = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote }),
      queryClient.invalidateQueries({ queryKey: ["checkout"] }),
    ]);
  };

  const addRemoteMutation = useMutation({
    mutationFn: cartApi.addItem,
    onSuccess: async () => {
      await invalidateRemoteAndCheckout();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể thêm vào giỏ hàng."
      );
    },
  });

  const updateRemoteMutation = useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
      isSelected,
    }: {
      cartItemId: number;
      quantity: number;
      isSelected?: boolean;
    }) => cartApi.updateItem(cartItemId, { quantity, isSelected }),
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.remote });
      const previous = queryClient.getQueryData<RemoteCartDto>(
        queryKeys.cart.remote
      );
      if (previous) {
        const nextItems = previous.items.map((item) =>
          item.cartItemId === vars.cartItemId
            ? {
                ...item,
                quantity: clampCartQuantity(vars.quantity),
                isSelected: vars.isSelected ?? item.isSelected,
              }
            : item
        );
        queryClient.setQueryData<RemoteCartDto>(
          queryKeys.cart.remote,
          recomputeRemoteCart(previous, nextItems)
        );
      }
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKeys.cart.remote, ctx.previous);
      }
      toast.error(
        err instanceof Error ? err.message : "Không thể cập nhật giỏ hàng."
      );
    },
    onSettled: async () => {
      await invalidateRemoteAndCheckout();
    },
  });

  const toggleAllRemoteMutation = useMutation({
    mutationFn: async (selected: boolean) => {
      const current =
        queryClient.getQueryData<RemoteCartDto>(queryKeys.cart.remote)?.items ??
        [];
      const targets = current.filter((x) => x.isSelected !== selected);
      if (targets.length === 0) return;
      await Promise.all(
        targets.map((item) =>
          cartApi.updateItem(item.cartItemId, {
            quantity: item.quantity,
            isSelected: selected,
          })
        )
      );
    },
    onMutate: async (selected) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.remote });
      const previous = queryClient.getQueryData<RemoteCartDto>(
        queryKeys.cart.remote
      );
      if (previous) {
        const nextItems = previous.items.map((item) => ({
          ...item,
          isSelected: selected,
        }));
        queryClient.setQueryData<RemoteCartDto>(
          queryKeys.cart.remote,
          recomputeRemoteCart(previous, nextItems)
        );
      }
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKeys.cart.remote, ctx.previous);
      }
      toast.error(
        err instanceof Error ? err.message : "Không thể cập nhật lựa chọn."
      );
    },
    onSettled: async () => {
      await invalidateRemoteAndCheckout();
    },
  });

  const removeRemoteMutation = useMutation({
    mutationFn: cartApi.removeItem,
    onMutate: async (cartItemId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.remote });
      const previous = queryClient.getQueryData<RemoteCartDto>(
        queryKeys.cart.remote
      );
      if (previous) {
        const nextItems = previous.items.filter(
          (item) => item.cartItemId !== cartItemId
        );
        queryClient.setQueryData<RemoteCartDto>(
          queryKeys.cart.remote,
          recomputeRemoteCart(previous, nextItems)
        );
      }
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(queryKeys.cart.remote, ctx.previous);
      }
      toast.error(
        err instanceof Error ? err.message : "Không thể xóa sản phẩm."
      );
    },
    onSettled: async () => {
      await invalidateRemoteAndCheckout();
    },
  });

  const clearRemoteMutation = useMutation({
    mutationFn: cartApi.clearCart,
    onSuccess: async () => {
      await invalidateRemoteAndCheckout();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể làm trống giỏ hàng."
      );
    },
  });

  const addItem = async (
    input: AddToSmartCartInput,
    options?: { openDrawer?: boolean }
  ) => {
    if (input.availableStock <= 0) {
      toast.error("Phiên bản này hiện đã hết hàng.");
      return;
    }

    const safeQty = clampCartQuantity(input.quantity, input.availableStock);

    if (isAuthenticated) {
      await addRemoteMutation.mutateAsync({
        skuId: input.skuId,
        quantity: safeQty,
      });
    } else {
      addGuestItem({
        skuId: input.skuId,
        productId: input.productId,
        productSlug: input.productSlug,
        productName: input.productName,
        skuName: input.skuName,
        skuCode: input.skuCode,
        imageUrl: input.imageUrl,
        unitPrice: input.unitPrice,
        availableStock: input.availableStock,
        quantity: safeQty,
        isSelected: true,
      });
    }

    if (options?.openDrawer !== false) {
      openDrawer();
    } else {
      toast.success(`Đã thêm "${input.productName}" vào giỏ hàng.`);
    }
  };

  const updateItem = (
    item: SmartCartItem,
    patch: { quantity?: number; isSelected?: boolean }
  ) => {
    const nextQuantity = clampCartQuantity(
      patch.quantity ?? item.quantity,
      item.availableStock
    );
    const nextSelected = patch.isSelected ?? item.isSelected;

    if (isAuthenticated) {
      updateRemoteMutation.mutate({
        cartItemId: item.id,
        quantity: nextQuantity,
        isSelected: nextSelected,
      });
      return;
    }

    updateGuestItem(item.skuId, {
      quantity: nextQuantity,
      isSelected: nextSelected,
    });
  };

  const toggleAll = (selected: boolean) => {
    if (isAuthenticated) {
      toggleAllRemoteMutation.mutate(selected);
      return;
    }
    toggleAllGuest(selected);
  };

  const removeItem = (item: SmartCartItem) => {
    if (isAuthenticated) {
      removeRemoteMutation.mutate(item.id);
      return;
    }
    removeGuestItem(item.skuId);
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      await clearRemoteMutation.mutateAsync();
      return;
    }
    clearGuestCart();
  };

  const totalQuantity = useMemo(
    () => items.reduce((sum, x) => sum + x.quantity, 0),
    [items]
  );

  const selectedItems = useMemo(
    () => items.filter((x) => x.isSelected),
    [items]
  );

  const selectedQuantity = useMemo(
    () => selectedItems.reduce((sum, x) => sum + x.quantity, 0),
    [selectedItems]
  );

  const selectedSubtotal = useMemo(
    () =>
      selectedItems.reduce((sum, x) => sum + x.unitPrice * x.quantity, 0),
    [selectedItems]
  );

  const allSelected = items.length > 0 && selectedItems.length === items.length;

  return {
    items,
    selectedItems,
    totalQuantity,
    selectedQuantity,
    selectedSubtotal,
    allSelected,
    isAuthenticated,
    isLoading: isAuthenticated && remoteQuery.isLoading,
    isAdding: addRemoteMutation.isPending,
    isMutating:
      updateRemoteMutation.isPending ||
      toggleAllRemoteMutation.isPending ||
      removeRemoteMutation.isPending ||
      clearRemoteMutation.isPending,
    addItem,
    updateItem,
    toggleAll,
    removeItem,
    clearCart,
  };
}
