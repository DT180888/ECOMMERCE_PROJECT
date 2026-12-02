import { http } from "@/lib/http";
import type { TimeInterval } from "@/lib/date-range";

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
}

export interface RevenuePointDto {
  date: string;
  revenueMinor: number;
  ordersCount: number;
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
};
