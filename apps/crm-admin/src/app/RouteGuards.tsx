import * as React from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ShieldWarning } from "@phosphor-icons/react";
import { useAuthStore } from "@/features/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, initialized, bootstrap } = useAuthStore();
  const location = useLocation();

  React.useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-sm text-foreground-muted">
        Đang xác thực phiên làm việc...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

/**
 * Route-level RBAC guard matching ECommerce_BE Permissions and Roles.
 */
export function RequirePermission({
  permission,
  roles,
  children,
}: {
  permission?: string;
  roles?: string[];
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const roleAllowed =
    !roles ||
    roles.length === 0 ||
    Boolean(user?.roles.some((r) => roles.includes(r)));
  const permAllowed = !permission || hasPermission(permission);

  if (!roleAllowed || !permAllowed) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-danger-bg text-danger border border-danger-border">
                <ShieldWarning className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Không có quyền truy cập (403)</CardTitle>
                <CardDescription>
                  Tài khoản của bạn thiếu quyền hoặc vai trò cần thiết cho phân hệ này.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-foreground-muted">
            {permission && (
              <div className="rounded-sm border border-border bg-surface-subtle px-3 py-2 font-mono">
                Yêu cầu: {permission}
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="primary" onClick={() => navigate("/overview/dashboard", { replace: true })}>
                Quay lại Tổng quan
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
