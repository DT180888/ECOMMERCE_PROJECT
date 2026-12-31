"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GuestOnly } from "@/features/auth/AuthGuards";
import { PasswordInput } from "@/features/auth/PasswordInput";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas";
import { useSession } from "@/lib/session";
import { sanitizeRedirectPath } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useSession((s) => s.login);
  const registerAccount = useSession((s) => s.register);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [resendMessage, setResendMessage] = React.useState<string | null>(null);
  const [isResending, setIsResending] = React.useState(false);

  const returnParam =
    searchParams.get("redirect") ?? searchParams.get("returnUrl");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const canResendActivation = Boolean(
    serverError &&
      (serverError.includes("xác thực email") ||
        serverError.includes("chưa thiết lập mật khẩu")),
  );

  const handleResendActivation = async () => {
    const email = getValues("email").trim();
    if (!email) return;
    setIsResending(true);
    try {
      const msg = await registerAccount({ email });
      toast.success(msg);
      setResendMessage(msg);
      setServerError(null);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Không thể gửi lại email kích hoạt lúc này.";
      toast.error(message);
      setServerError(message);
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    setResendMessage(null);
    try {
      await login(values);
      toast.success("Đăng nhập thành công.");
      const target = sanitizeRedirectPath(returnParam);
      router.replace(target);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Email hoặc mật khẩu chưa đúng.",
      );
    }
  };

  return (
    <GuestOnly>
      <div className="space-y-7">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-fg sm:text-3xl">
            Đăng nhập tài khoản
          </h1>
          <p className="mt-1.5 text-sm text-fg-muted">
            Tiếp tục đi chợ nhanh, đồng bộ giỏ hàng và quản lý điểm thưởng.
          </p>
        </div>

        {resendMessage && (
          <div className="rounded-xl bg-fresh-soft px-4 py-3 text-sm font-medium text-fresh">
            {resendMessage}
          </div>
        )}

        {serverError && (
          <div className="space-y-2.5 rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            <p>{serverError}</p>
            {canResendActivation && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isResending}
                onClick={handleResendActivation}
                className="border-danger/30 bg-surface text-danger hover:bg-danger/10 hover:border-danger/50"
              >
                {isResending ? "Đang gửi lại..." : "Gửi lại email kích hoạt"}
              </Button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-bold text-fg-muted">
              Địa chỉ Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="ban@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-danger">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-bold text-fg-muted"
              >
                Mật khẩu
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-danger">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang xác thực..." : "Đăng nhập"}
          </Button>
        </form>

        <p className="border-t border-border pt-5 text-center text-sm text-fg-muted">
          Chưa có tài khoản thành viên?{" "}
          <Link
            href="/auth/register"
            className="font-semibold text-primary hover:underline"
          >
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </GuestOnly>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-2xl bg-surface-subtle" />
      }
    >
      <LoginForm />
    </React.Suspense>
  );
}
