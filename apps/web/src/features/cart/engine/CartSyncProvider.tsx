"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queryKeys";
import { api, registerPostAuthHook } from "@/lib/session";
import { clampCartQty, useGuestCartStore } from "./guest-cart-storage";

export function CartSyncProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const hydrate = useGuestCartStore((s) => s.hydrate);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  React.useEffect(() => {
    return registerPostAuthHook(async () => {
      const store = useGuestCartStore.getState();
      store.hydrate();
      const guestItems = useGuestCartStore.getState().items;
      if (guestItems.length > 0) {
        await api.post("/api/v1/me/cart/merge", {
          items: guestItems.map((x) => ({
            skuId: x.skuId,
            quantity: clampCartQty(x.quantity, x.availableStock),
          })),
        });
        useGuestCartStore.getState().clear();
      }
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
    });
  }, [queryClient]);

  return <>{children}</>;
}
