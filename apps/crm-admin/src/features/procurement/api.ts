import { http } from "@/lib/http";
import type {
  CreateGoodsReceiptPayload,
  CreateGoodsReceiptResponse,
  CreateGoodsReceiptResult,
  CreatePurchaseOrderPayload,
  CreatePurchaseOrderResponse,
  CreateSupplierPayload,
  PurchaseOrderDetailDto,
  PurchaseOrderListResponse,
  SupplierDto,
  UpdatePurchaseOrderStatusPayload,
  UpdatePurchaseOrderStatusResponse,
} from "./types";

export const procurementKeys = {
  all: ["procurement"] as const,
  suppliers: (params?: { isActive?: boolean; search?: string }) =>
    ["procurement", "suppliers", params ?? {}] as const,
  purchaseOrders: (params?: {
    status?: number;
    supplierId?: number;
    search?: string;
    page?: number;
    size?: number;
  }) => ["procurement", "purchase-orders", params ?? {}] as const,
  purchaseOrderDetail: (id: number) =>
    ["procurement", "purchase-order", id] as const,
};

export const procurementApi = {
  listSuppliers: async (params?: {
    isActive?: boolean;
    search?: string;
  }): Promise<SupplierDto[]> => {
    const res = await http.get<SupplierDto[]>(
      "/api/v1/admin/procurement/suppliers",
      { params },
    );
    return res.data ?? [];
  },

  createSupplier: async (
    payload: CreateSupplierPayload,
  ): Promise<SupplierDto> => {
    const res = await http.post<SupplierDto>(
      "/api/v1/admin/procurement/suppliers",
      payload,
    );
    return res.data;
  },

  listPurchaseOrders: async (params?: {
    status?: number;
    supplierId?: number;
    search?: string;
    page?: number;
    size?: number;
  }): Promise<PurchaseOrderListResponse> => {
    const res = await http.get<PurchaseOrderListResponse>(
      "/api/v1/admin/procurement/purchase-orders",
      { params },
    );
    return res.data;
  },

  getPurchaseOrder: async (id: number): Promise<PurchaseOrderDetailDto> => {
    const res = await http.get<PurchaseOrderDetailDto>(
      `/api/v1/admin/procurement/purchase-orders/${id}`,
    );
    return res.data;
  },

  createPurchaseOrder: async (
    payload: CreatePurchaseOrderPayload,
  ): Promise<CreatePurchaseOrderResponse> => {
    const res = await http.post<CreatePurchaseOrderResponse>(
      "/api/v1/admin/procurement/purchase-orders",
      payload,
    );
    return res.data;
  },

  updatePurchaseOrderStatus: async (
    id: number,
    payload: UpdatePurchaseOrderStatusPayload,
  ): Promise<UpdatePurchaseOrderStatusResponse> => {
    const res = await http.patch<UpdatePurchaseOrderStatusResponse>(
      `/api/v1/admin/procurement/purchase-orders/${id}/status`,
      payload,
    );
    return res.data;
  },

  createGoodsReceipt: async (
    poId: number,
    payload: CreateGoodsReceiptPayload,
    idempotencyKey?: string,
  ): Promise<CreateGoodsReceiptResult> => {
    const res = await http.post<CreateGoodsReceiptResponse>(
      `/api/v1/admin/procurement/purchase-orders/${poId}/goods-receipts`,
      payload,
      idempotencyKey
        ? { headers: { "Idempotency-Key": idempotencyKey } }
        : undefined,
    );

    const replayHeader = res.headers?.["x-idempotency-replayed"];
    const isReplayed =
      String(replayHeader ?? "").trim().toLowerCase() === "true";

    return {
      data: res.data,
      isReplayed,
    };
  },
};
