import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { StoreLayout } from "@/app/layouts/StoreLayout";
import { CheckoutLayout } from "@/app/layouts/CheckoutLayout";
import { AccountLayout } from "@/app/layouts/AccountLayout";
import { AuthLayout } from "@/app/layouts/AuthLayout";
import {
  GuestOnlyRoute,
  LazyBoundary,
  ProtectedRoute,
} from "@/app/RouteGuards";

const HomePage = lazy(() => import("@/pages/HomePage"));
const CatalogPage = lazy(() => import("@/pages/CatalogPage"));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage"));
const PromotionsPage = lazy(() => import("@/pages/PromotionsPage"));
const CartPage = lazy(() => import("@/pages/CartPage"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage"));
const PaymentResultPage = lazy(() => import("@/pages/PaymentResultPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const ConfirmEmailPage = lazy(() => import("@/pages/auth/ConfirmEmailPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/auth/ResetPasswordPage"));

const DashboardPage = lazy(() => import("@/pages/account/DashboardPage"));
const ProfilePage = lazy(() => import("@/pages/account/ProfilePage"));
const OrdersPage = lazy(() => import("@/pages/account/OrdersPage"));
const OrderDetailPage = lazy(() => import("@/pages/account/OrderDetailPage"));
const VouchersPage = lazy(() => import("@/pages/account/VouchersPage"));
const LoyaltyPage = lazy(() => import("@/pages/account/LoyaltyPage"));
const TicketsPage = lazy(() => import("@/pages/account/TicketsPage"));
const WishlistPage = lazy(() => import("@/pages/account/WishlistPage"));

export const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      {
        index: true,
        element: (
          <LazyBoundary>
            <HomePage />
          </LazyBoundary>
        ),
      },
      {
        path: "catalog",
        element: (
          <LazyBoundary>
            <CatalogPage />
          </LazyBoundary>
        ),
      },
      {
        path: "product/:slugId",
        element: (
          <LazyBoundary>
            <ProductDetailPage />
          </LazyBoundary>
        ),
      },
      {
        path: "promotions",
        element: (
          <LazyBoundary>
            <PromotionsPage />
          </LazyBoundary>
        ),
      },
      {
        path: "cart",
        element: (
          <LazyBoundary>
            <CartPage />
          </LazyBoundary>
        ),
      },
      {
        path: "payment-result",
        element: (
          <LazyBoundary>
            <PaymentResultPage />
          </LazyBoundary>
        ),
      },
      {
        path: "payment/result",
        element: (
          <LazyBoundary>
            <PaymentResultPage />
          </LazyBoundary>
        ),
      },
      {
        path: "*",
        element: (
          <LazyBoundary>
            <NotFoundPage />
          </LazyBoundary>
        ),
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <CheckoutLayout />,
        children: [
          {
            path: "checkout",
            element: (
              <LazyBoundary>
                <CheckoutPage />
              </LazyBoundary>
            ),
          },
        ],
      },
    ],
  },
  {
    path: "account",
    element: <AccountLayout />,
    children: [
      {
        path: "wishlist",
        element: (
          <LazyBoundary>
            <WishlistPage />
          </LazyBoundary>
        ),
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            index: true,
            element: (
              <LazyBoundary>
                <DashboardPage />
              </LazyBoundary>
            ),
          },
          {
            path: "profile",
            element: (
              <LazyBoundary>
                <ProfilePage />
              </LazyBoundary>
            ),
          },
          {
            path: "orders",
            element: (
              <LazyBoundary>
                <OrdersPage />
              </LazyBoundary>
            ),
          },
          {
            path: "orders/:id",
            element: (
              <LazyBoundary>
                <OrderDetailPage />
              </LazyBoundary>
            ),
          },
          {
            path: "vouchers",
            element: (
              <LazyBoundary>
                <VouchersPage />
              </LazyBoundary>
            ),
          },
          {
            path: "loyalty",
            element: (
              <LazyBoundary>
                <LoyaltyPage />
              </LazyBoundary>
            ),
          },
          {
            path: "tickets",
            element: (
              <LazyBoundary>
                <TicketsPage />
              </LazyBoundary>
            ),
          },
        ],
      },
    ],
  },
  {
    path: "auth",
    element: <AuthLayout />,
    children: [
      {
        element: <GuestOnlyRoute />,
        children: [
          {
            path: "login",
            element: (
              <LazyBoundary>
                <LoginPage />
              </LazyBoundary>
            ),
          },
          {
            path: "register",
            element: (
              <LazyBoundary>
                <RegisterPage />
              </LazyBoundary>
            ),
          },
        ],
      },
      {
        path: "confirm-email",
        element: (
          <LazyBoundary>
            <ConfirmEmailPage />
          </LazyBoundary>
        ),
      },
      {
        path: "forgot-password",
        element: (
          <LazyBoundary>
            <ForgotPasswordPage />
          </LazyBoundary>
        ),
      },
      {
        path: "reset-password",
        element: (
          <LazyBoundary>
            <ResetPasswordPage />
          </LazyBoundary>
        ),
      },
    ],
  },
]);
