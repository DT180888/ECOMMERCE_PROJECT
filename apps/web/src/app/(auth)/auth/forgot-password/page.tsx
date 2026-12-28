"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle } from "@phosphor-icons/react";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas";
import { useSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const forgotPassword = useSession((s) => s.forgotPassword);
  const [doneMessage, setDoneMessage] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      const msg = await forgotPassword(values);
      setDoneMessage(msg);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Không thể gửi yêu cầu lúc này.",
      );
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-fg sm:text-3xl">
          Khôi phục mật khẩu
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Nhập email đăng ký để nhận liên kết đặt lại mật khẩu mới.
        </p>
      </div>

      {doneMessage ? (
        <div className="space-y-4 rounded-2xl bg-fresh-soft p-5 text-sm text-fresh">
          <div className="flex items-start gap-2.5">
            <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0" />
            <p className="text-fg-muted">{doneMessage}</p>
          </div>
          <Button asChild variant="outline" className="w-full">
            <Link href="/auth/login">Quay lại Đăng nhập</Link>
          </Button>
        </div>
      ) : (
        <>
          {serverError && (
            <div className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
              {serverError}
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

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang gửi..." : "Gửi liên kết đặt lại"}
            </Button>
          </form>

          <p className="border-t border-border pt-5 text-center text-sm text-fg-muted">
            <Link
              href="/auth/login"
              className="font-semibold text-primary hover:underline"
            >
              Quay lại Đăng nhập
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
