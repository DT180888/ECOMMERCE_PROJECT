import * as React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LockKey } from "@phosphor-icons/react";
import { useAuthStore } from "@/features/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast } from "@/lib/toast";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, user } = useAuthStore();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");

  const from =
    (location.state as { from?: string } | null)?.from || "/overview/dashboard";

  React.useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, from, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }
    setError("");
    try {
      await login(email.trim(), password);
      toast("Đăng nhập thành công");
      navigate(from, { replace: true });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Email hoặc mật khẩu không đúng, hoặc máy chủ chưa chạy.";
      setError(message);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-mono text-xs font-bold">
              CA
            </span>
            <div>
              <CardTitle>crm-admin</CardTitle>
              <CardDescription>Đăng nhập hệ thống quản trị ECommerce_API</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Email quản trị
              </label>
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                autoComplete="email"
                disabled={isLoading}
              />
            </div>
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Mật khẩu
              </label>
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                disabled={isLoading}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-sm border border-danger-border bg-danger-bg px-3 py-2 text-xs font-medium text-danger">
                {error}
              </p>
            )}

            <Button type="submit" variant="cta" size="lg" className="w-full" disabled={isLoading}>
              <LockKey className="h-4 w-4" aria-hidden="true" />
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập hệ thống"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
