import * as React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { PERMISSIONS } from "@/app/navigation";
import { RequireAuth, RequirePermission } from "@/app/RouteGuards";
import { AdminLayout } from "@/app/layouts/AdminLayout";
import { LoginPage } from "@/pages/LoginPage";

const DashboardPage = React.lazy(() =>
  import("@/pages/overview/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const ReportsPage = React.lazy(() =>
  import("@/pages/overview/ReportsPage").then((m) => ({
    default: m.ReportsPage,
  })),
);

const OrdersListPage = React.lazy(() =>
  import("@/pages/orders/OrdersListPage").then((m) => ({
    default: m.OrdersListPage,
  })),
);
const OrderDetailPage = React.lazy(() =>
  import("@/pages/orders/OrderDetailPage").then((m) => ({
    default: m.OrderDetailPage,
  })),
);
const AbandonedCartsPage = React.lazy(() =>
  import("@/pages/orders/AbandonedCartsPage").then((m) => ({
    default: m.AbandonedCartsPage,
  })),
);
const TicketsPage = React.lazy(() =>
  import("@/pages/orders/TicketsPage").then((m) => ({
    default: m.TicketsPage,
  })),
);
const TicketDetailPage = React.lazy(() =>
  import("@/pages/orders/TicketDetailPage").then((m) => ({
    default: m.TicketDetailPage,
  })),
);

const ProductsPage = React.lazy(() =>
  import("@/pages/catalog/ProductsPage").then((m) => ({
    default: m.ProductsPage,
  })),
);
const ProductCreatePage = React.lazy(() =>
  import("@/pages/catalog/ProductCreatePage").then((m) => ({
    default: m.ProductCreatePage,
  })),
);
const ProductDetailPage = React.lazy(() =>
  import("@/pages/catalog/ProductDetailPage").then((m) => ({
    default: m.ProductDetailPage,
  })),
);
const SkusPage = React.lazy(() =>
  import("@/pages/catalog/SkusPage").then((m) => ({
    default: m.SkusPage,
  })),
);
const TaxonomyPage = React.lazy(() =>
  import("@/pages/catalog/TaxonomyPage").then((m) => ({
    default: m.TaxonomyPage,
  })),
);
const ProcurementPage = React.lazy(() =>
  import("@/pages/catalog/ProcurementPage").then((m) => ({
    default: m.ProcurementPage,
  })),
);

const CustomersListPage = React.lazy(() =>
  import("@/pages/customers/CustomersListPage").then((m) => ({
    default: m.CustomersListPage,
  })),
);
const CustomerDetailPage = React.lazy(() =>
  import("@/pages/customers/CustomerDetailPage").then((m) => ({
    default: m.CustomerDetailPage,
  })),
);
const RfmSegmentsPage = React.lazy(() =>
  import("@/pages/customers/RfmSegmentsPage").then((m) => ({
    default: m.RfmSegmentsPage,
  })),
);
const LoyaltyTiersPage = React.lazy(() =>
  import("@/pages/customers/LoyaltyTiersPage").then((m) => ({
    default: m.LoyaltyTiersPage,
  })),
);

const PromotionsPage = React.lazy(() =>
  import("@/pages/marketing/PromotionsPage").then((m) => ({
    default: m.PromotionsPage,
  })),
);
const PromotionDetailPage = React.lazy(() =>
  import("@/pages/marketing/PromotionDetailPage").then((m) => ({
    default: m.PromotionDetailPage,
  })),
);
const HeroSlidesPage = React.lazy(() =>
  import("@/pages/marketing/HeroSlidesPage").then((m) => ({
    default: m.HeroSlidesPage,
  })),
);
const HeroSlideDetailPage = React.lazy(() =>
  import("@/pages/marketing/HeroSlideDetailPage").then((m) => ({
    default: m.HeroSlideDetailPage,
  })),
);
const AutomationPage = React.lazy(() =>
  import("@/pages/marketing/AutomationPage").then((m) => ({
    default: m.AutomationPage,
  })),
);
const ReviewsPage = React.lazy(() =>
  import("@/pages/marketing/ReviewsPage").then((m) => ({
    default: m.ReviewsPage,
  })),
);

const RolesPage = React.lazy(() =>
  import("@/pages/system/RolesPage").then((m) => ({
    default: m.RolesPage,
  })),
);
const SettingsPage = React.lazy(() =>
  import("@/pages/system/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

function withSuspense(node: React.ReactNode) {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-surface-subtle" />
          <div className="h-96 w-full animate-pulse rounded-xl bg-surface" />
        </div>
      }
    >
      {node}
    </React.Suspense>
  );
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/overview/dashboard" replace /> },

      {
        path: "overview/dashboard",
        element: (
          <RequirePermission permission={PERMISSIONS.Dashboard.View}>
            {withSuspense(<DashboardPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "overview/reports",
        element: (
          <RequirePermission permission={PERMISSIONS.Reports.View}>
            {withSuspense(<ReportsPage />)}
          </RequirePermission>
        ),
      },

      {
        path: "orders/list",
        element: (
          <RequirePermission permission={PERMISSIONS.Orders.View}>
            {withSuspense(<OrdersListPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "orders/list/:orderId",
        element: (
          <RequirePermission permission={PERMISSIONS.Orders.View}>
            {withSuspense(<OrderDetailPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "orders/abandoned-carts",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ViewAbandonedCarts}>
            {withSuspense(<AbandonedCartsPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "orders/tickets",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ViewTickets}>
            {withSuspense(<TicketsPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "orders/tickets/:ticketId",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ViewTickets}>
            {withSuspense(<TicketDetailPage />)}
          </RequirePermission>
        ),
      },

      {
        path: "catalog/products",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<ProductsPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "catalog/products/new",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.Create}>
            {withSuspense(<ProductCreatePage />)}
          </RequirePermission>
        ),
      },
      {
        path: "catalog/products/:productId",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<ProductDetailPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "catalog/skus",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<SkusPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "catalog/taxonomy",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<TaxonomyPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "catalog/procurement",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<ProcurementPage />)}
          </RequirePermission>
        ),
      },

      {
        path: "customers/list",
        element: (
          <RequirePermission permission={PERMISSIONS.Users.View}>
            {withSuspense(<CustomersListPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "customers/list/:customerId",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ViewProfile360}>
            {withSuspense(<CustomerDetailPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "customers/rfm",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ManageSegments}>
            {withSuspense(<RfmSegmentsPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "customers/loyalty",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ViewLoyalty}>
            {withSuspense(<LoyaltyTiersPage />)}
          </RequirePermission>
        ),
      },

      {
        path: "marketing/promotions",
        element: (
          <RequirePermission permission={PERMISSIONS.Promotions.View}>
            {withSuspense(<PromotionsPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "marketing/promotions/:promotionId",
        element: (
          <RequirePermission permission={PERMISSIONS.Promotions.View}>
            {withSuspense(<PromotionDetailPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "marketing/banners",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<HeroSlidesPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "marketing/banners/new",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.Create}>
            {withSuspense(<HeroSlideDetailPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "marketing/banners/:bannerId",
        element: (
          <RequirePermission permission={PERMISSIONS.Products.View}>
            {withSuspense(<HeroSlideDetailPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "marketing/automation",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ManageAutomation}>
            {withSuspense(<AutomationPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "marketing/reviews",
        element: (
          <RequirePermission permission={PERMISSIONS.Crm.ModerateReviews}>
            {withSuspense(<ReviewsPage />)}
          </RequirePermission>
        ),
      },

      {
        path: "system/roles",
        element: (
          <RequirePermission permission={PERMISSIONS.Roles.View}>
            {withSuspense(<RolesPage />)}
          </RequirePermission>
        ),
      },
      {
        path: "system/settings",
        element: (
          <RequirePermission permission={PERMISSIONS.Settings.View}>
            {withSuspense(<SettingsPage />)}
          </RequirePermission>
        ),
      },
    ],
  },
  { path: "*", element: <Navigate to="/overview/dashboard" replace /> },
]);
