import { http } from "@/lib/http";
import type { TimeInterval } from "@/lib/date-range";

export interface OrderStatusPipelineDto {
  awaitingPayment: number;
  pending: number;
  processing: number;
  shipped: number;
  completed: number;
  cancelled: number;
}

export interface AdminKpisDto {
  totalOrders: number;
  ordersGrowthPercent: number;
  totalRevenueMinor: number;
  revenueGrowthPercent: number;
  averageOrderValueMinor: number;
  averageOrderValueGrowthPercent: number;
  totalCustomers: number;
  customersGrowthPercent: number;
  pendingPaymentsCount: number;
  totalProducts: number;
  pendingOrdersCount?: number;
  openTicketsCount?: number;
  pendingRmaCount?: number;
  pendingReviewsCount?: number;
  abandonedCartsCount?: number;
  abandonedCartsValueMinor?: number;
  atRiskCustomersCount?: number;
  orderPipeline?: OrderStatusPipelineDto | null;
}

export interface RevenuePointDto {
  date: string;
  revenueMinor: number;
  ordersCount: number;
  netRevenueMinor?: number;
  cogsMinor?: number;
  grossProfitMinor?: number;
}

export interface ProfitMarginSummaryDto {
  grossTotalMinor: number;
  netRevenueMinor: number;
  shippingMinor: number;
  taxMinor: number;
  cogsMinor: number;
  grossProfitMinor: number;
  grossMarginPercent: number;
  paidOrdersCount: number;
  unallocatedOrdersCount: number;
}

export interface ProfitMarginPointDto {
  date: string;
  ordersCount: number;
  grossTotalMinor: number;
  netRevenueMinor: number;
  cogsMinor: number;
  grossProfitMinor: number;
  grossMarginPercent: number;
}

export interface ProfitMarginReportDto {
  summary: ProfitMarginSummaryDto;
  series: ProfitMarginPointDto[];
}

export interface RecentOrderDto {
  orderId: number;
  orderNumber: string;
  email: string | null;
  status: number;
  totalMinor: number | null;
  createdAt: string;
}

export interface TopSellingDto {
  skuId: number;
  productName: string;
  skuName: string | null;
  totalQuantitySold: number;
  totalRevenueMinor: number;
}

export interface LowStockDto {
  skuId: number;
  productId: number;
  productName: string;
  skuCode: string;
  quantityOnHand: number;
  quantityReserved: number;
  reorderPoint: number;
}

function toIsoRange(fromDate: string, toDate: string) {
  return {
    from: `${fromDate}T00:00:00Z`,
    to: `${toDate}T23:59:59Z`,
  };
}

export const statsApi = {
  getKpis: async (fromDate: string, toDate: string): Promise<AdminKpisDto> => {
    const { from, to } = toIsoRange(fromDate, toDate);
    const res = await http.get<AdminKpisDto>("/api/v1/admin/stats/kpis", {
      params: { from, to },
    });
    return res.data;
  },

  getRevenueChart: async (
    fromDate: string,
    toDate: string,
    interval: TimeInterval = "auto",
  ): Promise<RevenuePointDto[]> => {
    const { from, to } = toIsoRange(fromDate, toDate);
    const res = await http.get<RevenuePointDto[]>("/api/v1/admin/stats/revenue-chart", {
      params: { from, to, interval },
    });
    return res.data;
  },

  getProfitMargin: async (
    fromDate: string,
    toDate: string,
    interval: TimeInterval = "auto",
  ): Promise<ProfitMarginReportDto> => {
    const { from, to } = toIsoRange(fromDate, toDate);
    const res = await http.get<ProfitMarginReportDto>("/api/v1/admin/stats/profit-margin", {
      params: { from, to, interval },
    });
    return res.data;
  },

  getRecentOrders: async (limit = 6): Promise<RecentOrderDto[]> => {
    const res = await http.get<RecentOrderDto[]>("/api/v1/admin/stats/recent-orders", {
      params: { limit },
    });
    return res.data;
  },

  getTopSelling: async (
    fromDate: string,
    toDate: string,
    limit = 5,
  ): Promise<TopSellingDto[]> => {
    const { from, to } = toIsoRange(fromDate, toDate);
    const res = await http.get<TopSellingDto[]>("/api/v1/admin/stats/top-selling", {
      params: { from, to, limit },
    });
    return res.data;
  },

  getLowStockAlerts: async (limit = 6): Promise<LowStockDto[]> => {
    const res = await http.get<LowStockDto[]>("/api/v1/admin/stats/low-stock-alerts", {
      params: { limit },
    });
    return res.data;
  },

  getExpiringBatches: async (withinDays = 30): Promise<Array<{
    batchId: number;
    skuId: number;
    skuCode: string;
    productName: string;
    batchCode: string;
    expiryDate: string;
    daysRemaining: number;
    quantityOnHand: number;
    isExpired: boolean;
  }>> => {
    const res = await http.get<Array<{
      batchId: number;
      skuId: number;
      skuCode: string;
      productName: string;
      batchCode: string;
      expiryDate: string;
      daysRemaining: number;
      quantityOnHand: number;
      isExpired: boolean;
    }>>("/api/v1/admin/inventory/expiring-batches", {
      params: { withinDays },
    });
    return res.data;
  },
};


export interface TopCustomerReportItem {
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  periodSpendMinor: number;
  periodOrdersCount: number;
  averageOrderValueMinor: number;
  firstOrderDate: string;
  lastOrderDate: string;
  daysSinceLastOrder: number;
  customerTier: string;
}

export interface PagedReportResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface BrandSalesItem {
  brandId: number | null;
  brandName: string;
  totalOrdersCount: number;
  totalQuantitySold: number;
  totalRevenueMinor: number;
  contributionPercentage: number;
}

export interface BrandSalesResponse {
  items: BrandSalesItem[];
  summary: {
    totalRevenueMinor: number;
    totalQuantitySold: number;
    totalBrandsCount: number;
  };
  page: number;
  pageSize: number;
  total: number;
}

export interface CategorySalesItem {
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  parentId: number | null;
  totalOrdersCount: number;
  totalQuantitySold: number;
  totalRevenueMinor: number;
  contributionPercentage: number;
}

export interface CategorySalesResponse {
  items: CategorySalesItem[];
  summary: {
    totalRevenueMinor: number;
    totalQuantitySold: number;
    totalCategoriesCount: number;
  };
  page: number;
  pageSize: number;
  total: number;
}

export interface PromotionRoiItem {
  promotionId: number;
  promotionName: string;
  promotionCode: string;
  redemptionsCount: number;
  totalDiscountMinor: number;
  drivenRevenueMinor: number;
  discountRatioPercent: number;
  revenueMultiplier: number;
}

export interface PromotionRoiResponse {
  items: PromotionRoiItem[];
  summary: {
    totalDiscountMinor: number;
    totalDrivenRevenueMinor: number;
    totalRedemptionsCount: number;
  };
  page: number;
  pageSize: number;
  total: number;
}

export type ReportExportType =
  | "customers"
  | "sales-by-category"
  | "sales-by-brand"
  | "promotions-roi";

export const reportsApi = {
  getTopCustomers: async (params: {
    fromDate: string;
    toDate: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PagedReportResponse<TopCustomerReportItem>> => {
    const { from, to } = toIsoRange(params.fromDate, params.toDate);
    const res = await http.get<PagedReportResponse<TopCustomerReportItem>>(
      "/api/v1/admin/reports/customers",
      {
        params: {
          from,
          to,
          keyword: params.keyword || undefined,
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 20,
        },
      },
    );
    return res.data;
  },

  getSalesByBrand: async (params: {
    fromDate: string;
    toDate: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }): Promise<BrandSalesResponse> => {
    const { from, to } = toIsoRange(params.fromDate, params.toDate);
    const res = await http.get<BrandSalesResponse>(
      "/api/v1/admin/reports/sales-by-brand",
      {
        params: {
          from,
          to,
          keyword: params.keyword || undefined,
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 20,
        },
      },
    );
    return res.data;
  },

  getSalesByCategory: async (params: {
    fromDate: string;
    toDate: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }): Promise<CategorySalesResponse> => {
    const { from, to } = toIsoRange(params.fromDate, params.toDate);
    const res = await http.get<CategorySalesResponse>(
      "/api/v1/admin/reports/sales-by-category",
      {
        params: {
          from,
          to,
          keyword: params.keyword || undefined,
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 20,
        },
      },
    );
    return res.data;
  },

  getPromotionsRoi: async (params: {
    fromDate: string;
    toDate: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PromotionRoiResponse> => {
    const { from, to } = toIsoRange(params.fromDate, params.toDate);
    const res = await http.get<PromotionRoiResponse>(
      "/api/v1/admin/reports/promotions-roi",
      {
        params: {
          from,
          to,
          keyword: params.keyword || undefined,
          page: params.page ?? 1,
          pageSize: params.pageSize ?? 20,
        },
      },
    );
    return res.data;
  },

  exportCsv: async (
    reportType: ReportExportType,
    fromDate: string,
    toDate: string,
    keyword?: string,
  ): Promise<void> => {
    const { from, to } = toIsoRange(fromDate, toDate);
    const res = await http.get(`/api/v1/admin/reports/${reportType}/export`, {
      params: { from, to, keyword: keyword || undefined },
      responseType: "blob",
    });
    const blob = new Blob([res.data as BlobPart], {
      type: "text/csv;charset=utf-8;",
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bao-cao-${reportType}-${fromDate}-${toDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
