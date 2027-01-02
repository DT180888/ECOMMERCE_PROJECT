import * as React from "react";
import type { ComponentType } from "react";
import { useLocation } from "react-router-dom";
import {
  ChartBar,
  Cube,
  GearSix,
  Megaphone,
  ShoppingBag,
  Users,
} from "@phosphor-icons/react";
import { useAuthStore } from "@/features/auth";

export const PERMISSIONS = {
  Dashboard: {
    View: "Permissions.Dashboard.View",
  },
  Products: {
    View: "Permissions.Products.View",
    Create: "Permissions.Products.Create",
    Edit: "Permissions.Products.Edit",
    Delete: "Permissions.Products.Delete",
  },
  Orders: {
    View: "Permissions.Orders.View",
    Create: "Permissions.Orders.Create",
    Edit: "Permissions.Orders.Edit",
    Delete: "Permissions.Orders.Delete",
  },
  Users: {
    View: "Permissions.Users.View",
    Edit: "Permissions.Users.Edit",
    ManageRoles: "Permissions.Users.ManageRoles",
  },
  Roles: {
    View: "Permissions.Roles.View",
    Create: "Permissions.Roles.Create",
    Edit: "Permissions.Roles.Edit",
    Delete: "Permissions.Roles.Delete",
  },
  Promotions: {
    View: "Permissions.Promotions.View",
    Create: "Permissions.Promotions.Create",
    Edit: "Permissions.Promotions.Edit",
    Delete: "Permissions.Promotions.Delete",
  },
  Reports: {
    View: "Permissions.Reports.View",
    Export: "Permissions.Reports.Export",
  },
  Settings: {
    View: "Permissions.Settings.View",
    Edit: "Permissions.Settings.Edit",
  },
  Crm: {
    ViewProfile360: "Permissions.Crm.ViewProfile360",
    ManageNotes: "Permissions.Crm.ManageNotes",
    ManageTags: "Permissions.Crm.ManageTags",
    ViewAbandonedCarts: "Permissions.Crm.ViewAbandonedCarts",
    TriggerCartRecovery: "Permissions.Crm.TriggerCartRecovery",
    ModerateReviews: "Permissions.Crm.ModerateReviews",
    ViewTickets: "Permissions.Crm.ViewTickets",
    ManageTickets: "Permissions.Crm.ManageTickets",
    ApproveRma: "Permissions.Crm.ApproveRma",
    ViewLoyalty: "Permissions.Crm.ViewLoyalty",
    AdjustPoints: "Permissions.Crm.AdjustPoints",
    ManageTiers: "Permissions.Crm.ManageTiers",
    ManageSegments: "Permissions.Crm.ManageSegments",
    ManageAutomation: "Permissions.Crm.ManageAutomation",
  },
} as const;

export interface NavSubTab {
  label: string;
  to: string;
  permission?: string;
  roles?: string[];
}

export interface NavModule {
  id: string;
  label: string;
  basePath: string;
  icon: ComponentType<{ className?: string; weight?: "regular" | "bold" | "duotone" }>;
  tabs: NavSubTab[];
}

export const NAV_MODULES: NavModule[] = [
  {
    id: "overview",
    label: "Tổng quan",
    basePath: "/overview",
    icon: ChartBar,
    tabs: [
      {
        label: "Bảng điều khiển",
        to: "/overview/dashboard",
        permission: PERMISSIONS.Dashboard.View,
      },
      {
        label: "Báo cáo doanh thu",
        to: "/overview/reports",
        permission: PERMISSIONS.Reports.View,
      },
    ],
  },
  {
    id: "orders",
    label: "Đơn hàng",
    basePath: "/orders",
    icon: ShoppingBag,
    tabs: [
      {
        label: "Tất cả đơn hàng",
        to: "/orders/list",
        permission: PERMISSIONS.Orders.View,
      },
      {
        label: "Giỏ hàng bỏ quên",
        to: "/orders/abandoned-carts",
        permission: PERMISSIONS.Crm.ViewAbandonedCarts,
      },
      {
        label: "Hỗ trợ (CSKH)",
        to: "/orders/tickets",
        permission: PERMISSIONS.Crm.ViewTickets,
      },
    ],
  },
  {
    id: "catalog",
    label: "Sản phẩm",
    basePath: "/catalog",
    icon: Cube,
    tabs: [
      {
        label: "Sản phẩm",
        to: "/catalog/products",
        permission: PERMISSIONS.Products.View,
      },
      {
        label: "Quản lý SKU",
        to: "/catalog/skus",
        permission: PERMISSIONS.Products.View,
      },
      {
        label: "Danh mục & Thương hiệu",
        to: "/catalog/taxonomy",
        permission: PERMISSIONS.Products.View,
      },
      {
        label: "Nhập hàng (PO/GRN)",
        to: "/catalog/procurement",
        permission: PERMISSIONS.Products.View,
      },
    ],
  },
  {
    id: "customers",
    label: "Khách hàng",
    basePath: "/customers",
    icon: Users,
    tabs: [
      {
        label: "Hồ sơ khách hàng",
        to: "/customers/list",
        permission: PERMISSIONS.Users.View,
      },
      {
        label: "Phân cụm RFM",
        to: "/customers/rfm",
        permission: PERMISSIONS.Crm.ManageSegments,
      },
      {
        label: "Loyalty & Hạng",
        to: "/customers/loyalty",
        permission: PERMISSIONS.Crm.ViewLoyalty,
      },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    basePath: "/marketing",
    icon: Megaphone,
    tabs: [
      {
        label: "Khuyến mãi",
        to: "/marketing/promotions",
        permission: PERMISSIONS.Promotions.View,
      },
      {
        label: "Banner & Hero",
        to: "/marketing/banners",
        permission: PERMISSIONS.Products.View,
      },
      {
        label: "Tự động hóa",
        to: "/marketing/automation",
        permission: PERMISSIONS.Crm.ManageAutomation,
      },
      {
        label: "Đánh giá",
        to: "/marketing/reviews",
        permission: PERMISSIONS.Crm.ModerateReviews,
      },
    ],
  },
  {
    id: "system",
    label: "Hệ thống",
    basePath: "/system",
    icon: GearSix,
    tabs: [
      {
        label: "Phân quyền & Vai trò",
        to: "/system/roles",
        permission: PERMISSIONS.Roles.View,
      },
      {
        label: "Cấu hình chung",
        to: "/system/settings",
        permission: PERMISSIONS.Settings.View,
      },
    ],
  },
];

export function resolveActiveModule(pathname: string): NavModule {
  return (
    NAV_MODULES.find((mod) => pathname.startsWith(mod.basePath)) ??
    NAV_MODULES[0]
  );
}

/**
 * Computes RBAC-filtered navigation modules and current active module/tab.
 */
export function useShellNavigation() {
  const { pathname } = useLocation();
  const { user, hasPermission } = useAuthStore();
  const activeModule = resolveActiveModule(pathname);

  const canAccessTab = React.useCallback(
    (tab: NavSubTab) => {
      const roleOk =
        !tab.roles ||
        tab.roles.length === 0 ||
        Boolean(user?.roles.some((r) => tab.roles?.includes(r)));
      const permOk = !tab.permission || hasPermission(tab.permission);
      return roleOk && permOk;
    },
    [user, hasPermission],
  );

  const visibleModules = React.useMemo(
    () =>
      NAV_MODULES.map((mod) => ({
        ...mod,
        tabs: mod.tabs.filter(canAccessTab),
      })).filter((mod) => mod.tabs.length > 0),
    [canAccessTab],
  );

  const activeVisibleTabs = React.useMemo(
    () =>
      visibleModules.find((m) => m.id === activeModule.id)?.tabs ??
      activeModule.tabs.filter(canAccessTab),
    [visibleModules, activeModule, canAccessTab],
  );

  const activeTab = React.useMemo(
    () =>
      activeVisibleTabs.find(
        (t) => pathname === t.to || pathname.startsWith(`${t.to}/`),
      ) ?? activeVisibleTabs[0],
    [activeVisibleTabs, pathname],
  );

  return {
    pathname,
    activeModule,
    activeTab,
    visibleModules,
    activeVisibleTabs,
  };
}
