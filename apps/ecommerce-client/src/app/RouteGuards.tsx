import { Suspense, type ReactNode } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { sanitizeRedirectPath } from "@/lib/redirect";
import { useAuthStore } from "@/features/auth/store";

export function PageFallback() {
  return (
    <div className="store-container mobile-gutter space-y-4 py-6">
      <Skeleton className="h-7 w-56 rounded-md" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}

export function LazyBoundary({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageFallback />}>{children}</Suspense>;
}

export function ProtectedRoute() {
  const location = useLocation();
  const initialized = useAuthStore((s) => s.initialized);
  const user = useAuthStore((s) => s.user);

  if (!initialized) {
    return <PageFallback />;
  }

  if (!user) {
    const target = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/auth/login?redirect=${encodeURIComponent(target)}`}
        replace
      />
    );
  }

  return <Outlet />;
}

export function GuestOnlyRoute() {
  const [searchParams] = useSearchParams();
  const initialized = useAuthStore((s) => s.initialized);
  const user = useAuthStore((s) => s.user);

  if (!initialized) {
    return <Skeleton className="h-64 w-full rounded-md" />;
  }

  if (user) {
    const nextPath = sanitizeRedirectPath(searchParams.get("redirect"));
    return <Navigate to={nextPath} replace />;
  }

  return <Outlet />;
}
