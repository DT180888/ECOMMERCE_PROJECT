import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WarningCircle } from "@phosphor-icons/react";
import { sanitizeRedirectPath } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import { toast } from "@/lib/toast";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas";
import { useAuthStore } from "@/features/auth/store";

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [serverError, setServerError] = useState<string | null>(null);

  const redirectParam = searchParams.get("redirect");
  const nextPath = sanitizeRedirectPath(redirectParam);
  const registerHref = redirectParam
    ? `/auth/register?redirect=${encodeURIComponent(redirectParam)}`
    : "/auth/register";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const user = await login(values);
      toast.success(`Xin chào, ${user.displayName}!`);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Đăng nhập không thành công."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Đăng nhập
        </h1>
        <p className="text-sm text-foreground-muted">
          Đăng nhập vào Mart24 để theo dõi đơn hàng, tích điểm và sử dụng ví voucher.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-danger-border bg-danger-bg px-3.5 py-3 text-sm text-danger"
        >
          <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" weight="fill" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField
          label="Email"
          htmlFor="login-email"
          error={errors.email?.message}
          required
        >
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="ban@email.com"
            {...register("email")}
          />
        </FormField>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-sm font-medium text-foreground"
            >
              Mật khẩu <span className="text-danger">*</span>
            </label>
            <Link
              to="/auth/forgot-password"
              className="rounded-sm text-xs font-medium text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu của bạn"
            {...register("password")}
          />
          {errors.password?.message && (
            <p className="text-xs text-danger" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
      </form>

      <p className="border-t border-border-subtle pt-5 text-center text-sm text-foreground-muted">
        Chưa có tài khoản?{" "}
        <Link
          to={registerHref}
          className="rounded-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
