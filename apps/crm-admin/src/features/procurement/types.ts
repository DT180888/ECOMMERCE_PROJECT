export const PURCHASE_ORDER_STATUS = {
  Draft: 0,
  Ordered: 1,
  PartiallyReceived: 2,
  Received: 3,
  Cancelled: 4,
} as const;

export type PurchaseOrderStatusValue =
  (typeof PURCHASE_ORDER_STATUS)[keyof typeof PURCHASE_ORDER_STATUS];

export const PO_STATUS_META: Record<
  number,
  {
    label: string;
    tone: "neutral" | "info" | "warning" | "success" | "danger";
  }
> = {
  [PURCHASE_ORDER_STATUS.Draft]: { label: "Bản nháp", tone: "neutral" },
  [PURCHASE_ORDER_STATUS.Ordered]: { label: "Đã đặt hàng", tone: "info" },
  [PURCHASE_ORDER_STATUS.PartiallyReceived]: {
    label: "Nhận một phần",
    tone: "warning",
  },
  [PURCHASE_ORDER_STATUS.Received]: { label: "Đã nhập đủ", tone: "success" },
  [PURCHASE_ORDER_STATUS.Cancelled]: { label: "Đã hủy", tone: "danger" },
};

/* ── Suppliers ───────────────────────────────────────────── */
export interface SupplierDto {
  supplierId: number;
  code: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateSupplierPayload {
  code: string;
  name: string;
  contactName?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  isActive?: boolean;
}

/* ── Purchase Orders ─────────────────────────────────────── */
export interface PurchaseOrderSummaryDto {
  purchaseOrderId: number;
  poNumber: string;
  supplierId: number;
  supplierCode: string;
  supplierName: string;
  status: number;
  statusName: string;
  totalOrderedQty: number;
  totalReceivedQty: number;
  totalEstimatedCostMinor: number;
  orderedAt: string | null;
  expectedDeliveryDate: string | null;
  createdAt: string;
}

export interface PurchaseOrderListResponse {
  items: PurchaseOrderSummaryDto[];
  page: number;
  size: number;
  total: number;
}

export interface PurchaseOrderItemDto {
  purchaseOrderItemId: number;
  skuId: number;
  skuCode: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  remainingQty: number;
  unitCostMinor: number;
}

export interface GoodsReceiptItemSummaryDto {
  goodsReceiptItemId: number;
  purchaseOrderItemId: number;
  skuId: number;
  receivedQty: number;
  unitCostMinor: number;
  batchCode: string;
  manufacturedAt: string | null;
  expiryDate: string;
  batchId: number | null;
}

export interface GoodsReceiptSummaryDto {
  goodsReceiptId: number;
  grnNumber: string;
  receivedByUserId: string | null;
  notes: string | null;
  receivedAt: string;
  createdAt: string;
  items: GoodsReceiptItemSummaryDto[];
}

export interface PurchaseOrderDetailDto {
  purchaseOrderId: number;
  poNumber: string;
  supplierId: number;
  supplierCode: string;
  supplierName: string;
  status: number;
  statusName: string;
  notes: string | null;
  orderedAt: string | null;
  expectedDeliveryDate: string | null;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string | null;
  items: PurchaseOrderItemDto[];
  goodsReceipts: GoodsReceiptSummaryDto[];
}

export interface CreatePurchaseOrderItemPayload {
  skuId: number;
  orderedQty: number;
  unitCostMinor: number;
}

export interface CreatePurchaseOrderPayload {
  supplierId: number;
  poNumber?: string | null;
  expectedDeliveryDate?: string | null;
  notes?: string | null;
  submitImmediately?: boolean;
  items: CreatePurchaseOrderItemPayload[];
}

export interface CreatePurchaseOrderItemResponse {
  purchaseOrderItemId: number;
  skuId: number;
  orderedQty: number;
  receivedQty: number;
  unitCostMinor: number;
}

export interface CreatePurchaseOrderResponse {
  purchaseOrderId: number;
  poNumber: string;
  supplierId: number;
  status: number;
  statusName: string;
  notes: string | null;
  orderedAt: string | null;
  expectedDeliveryDate: string | null;
  createdAt: string;
  items: CreatePurchaseOrderItemResponse[];
}

export interface UpdatePurchaseOrderStatusPayload {
  status: number;
  notes?: string | null;
}

export interface UpdatePurchaseOrderStatusResponse {
  purchaseOrderId: number;
  poNumber: string;
  status: number;
  statusName: string;
}

/* ── Goods Receipts ──────────────────────────────────────── */
export interface CreateGoodsReceiptItemPayload {
  purchaseOrderItemId: number;
  receivedQty: number;
  unitCostMinor: number;
  batchCode: string;
  expiryDate: string;
  manufacturedAt?: string | null;
}

export interface CreateGoodsReceiptPayload {
  notes?: string | null;
  receivedAt?: string | null;
  items: CreateGoodsReceiptItemPayload[];
}

export interface ReceivedBatchResponseDto {
  goodsReceiptItemId: number;
  purchaseOrderItemId: number;
  skuId: number;
  batchId: number;
  batchCode: string;
  receivedQty: number;
  unitCostMinor: number;
  expiryDate: string;
}

export interface CreateGoodsReceiptResponse {
  goodsReceiptId: number;
  grnNumber: string;
  purchaseOrderId: number;
  purchaseOrderStatus: number;
  purchaseOrderStatusName: string;
  receivedAt: string;
  items: ReceivedBatchResponseDto[];
}

export interface CreateGoodsReceiptResult {
  data: CreateGoodsReceiptResponse;
  isReplayed: boolean;
}
