import * as React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeSlash, LockKey } from "@phosphor-icons/react";
import { useAuthStore } from "@/features/auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { toast } from "@/lib/toast";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading, user } = useAuthStore();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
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
      toast("Đăng nhập thành công", "success");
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
    <div className="relative flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md shadow-popover">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-mono text-xs font-bold text-primary-foreground">
              CC
            </span>
            <div>
              <CardTitle className="text-base">Commerce CRM</CardTitle>
              <CardDescription>
                Đăng nhập cổng quản trị vận hành thương mại điện tử
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email quản trị</Label>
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
            <div className="space-y-1.5">
              <Label htmlFor="login-password">Mật khẩu</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  disabled={isLoading}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-foreground-muted transition-colors hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  {showPassword ? (
                    <EyeSlash className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="cta"
              size="lg"
              className="w-full"
              disabled={isLoading}
            >
              <LockKey className="h-4 w-4" aria-hidden="true" />
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập hệ thống"}
            </Button>

            <p className="pt-1 text-center text-xs text-foreground-subtle">
              Quên mật khẩu? Liên hệ Quản trị viên hệ thống để cấp lại quyền truy cập.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
