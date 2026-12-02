import { http } from "@/lib/http";

export interface InventoryDto {
  skuId: number;
  quantityOnHand: number;
  quantityReserved: number;
  reorderPoint: number;
  updatedAt: string;
}

export const inventoryApi = {
  get: async (skuId: number): Promise<InventoryDto> => {
    const res = await http.get<InventoryDto>(`/api/v1/admin/inventory/${skuId}`);
    return res.data;
  },

  update: async (
    skuId: number,
    payload: {
      quantityOnHand: number;
      quantityReserved: number;
      reorderPoint: number;
    },
  ): Promise<void> => {
    await http.patch(`/api/v1/admin/inventory/${skuId}`, payload);
  },
};
