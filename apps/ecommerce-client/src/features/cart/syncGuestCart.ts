import { queryClient } from "@/lib/queryClient";
import { queryKeys } from "@/lib/queryKeys";
import { cartApi, clampCartQuantity } from "./api";
import { useGuestCartStore } from "./guestCartStore";

let inFlightSync: Promise<number> | null = null;

/**
 * Merges guest localStorage cart (`CART_V1`) into the authenticated user's
 * server cart (`POST /api/v1/me/cart/merge`), clears local guest items only on
 * success, and refreshes remote cart + checkout preview queries.
 */
export async function syncGuestCartToRemote(): Promise<number> {
  if (inFlightSync) return inFlightSync;

  inFlightSync = (async () => {
    const guestItems = useGuestCartStore.getState().items;
    if (guestItems.length === 0) {
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
      return 0;
    }

    try {
      await cartApi.mergeCart({
        items: guestItems.map((item) => ({
          skuId: item.skuId,
          quantity: clampCartQuantity(item.quantity, item.availableStock),
        })),
      });
      useGuestCartStore.getState().clear();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote }),
        queryClient.invalidateQueries({ queryKey: ["checkout"] }),
      ]);
      return guestItems.length;
    } catch {
      // Preserve guest items in localStorage if network fails
      await queryClient.invalidateQueries({ queryKey: queryKeys.cart.remote });
      return 0;
    } finally {
      inFlightSync = null;
    }
  })();

  return inFlightSync;
}
