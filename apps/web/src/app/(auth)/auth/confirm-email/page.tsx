"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PasswordInput } from "@/features/auth/PasswordInput";
import {
  setPasswordSchema,
  type SetPasswordFormValues,
} from "@/features/auth/schemas";
import { useSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

function ConfirmEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const confirmEmailAndLogin = useSession((s) => s.confirmEmailAndLogin);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const userId = searchParams.get("userId") ?? "";
  const token = searchParams.get("token") ?? "";
  const missingParams = !userId || !token;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
  });

  const onSubmit = async (values: SetPasswordFormValues) => {
    setServerError(null);
    try {
      await confirmEmailAndLogin({
        userId,
        token,
        newPassword: values.newPassword,
      });
      toast.success("Kích hoạt tài khoản thành công.");
      router.replace("/");
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Liên kết kích hoạt không hợp lệ hoặc đã hết hạn.",
      );
    }
  };

  if (missingParams) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold text-fg">Liên kết không hợp lệ</h1>
        <p className="text-sm text-fg-muted">
          Thiếu mã xác nhận tài khoản. Vui lòng mở đúng liên kết trong hộp thư email của bạn.
        </p>
        <Button asChild className="w-full">
          <Link href="/auth/register">Đăng ký lại</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-fg">
          Kích hoạt &amp; Đặt mật khẩu
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          Tạo mật khẩu tối thiểu 6 ký tự (gồm chữ thường và chữ số) để hoàn tất đăng ký.
        </p>
      </div>

      {serverError && (
        <div className="rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="newPassword" className="text-sm font-medium text-fg">
            Mật khẩu mới
          </label>
          <PasswordInput
            id="newPassword"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu mới"
            {...register("newPassword")}
          />
          {errors.newPassword && (
            <p className="text-xs text-danger">{errors.newPassword.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-fg">
            Nhập lại mật khẩu
          </label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Xác nhận mật khẩu"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-danger">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Đang kích hoạt..." : "Hoàn tất & Đăng nhập"}
        </Button>
      </form>
    </div>
  );
}

export default function ConfirmEmailPage() {
  return (
    <React.Suspense fallback={<div className="h-64 animate-pulse rounded-md bg-surface-subtle" />}>
      <ConfirmEmailForm />
    </React.Suspense>
  );
}
