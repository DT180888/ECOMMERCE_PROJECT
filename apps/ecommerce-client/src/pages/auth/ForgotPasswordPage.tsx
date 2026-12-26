import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import { authApi } from "@/features/auth/api";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      await authApi.forgotPassword({ email: values.email });
      setSentTo(values.email);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Không thể gửi yêu cầu khôi phục mật khẩu."
      );
    }
  };

  if (sentTo) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-bg text-success">
          <CheckCircle className="h-6 w-6" weight="fill" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Đã gửi hướng dẫn khôi phục
          </h1>
          <p className="text-sm leading-relaxed text-foreground-muted">
            Nếu địa chỉ{" "}
            <strong className="font-medium text-foreground">{sentTo}</strong> đã
            được đăng ký, bạn sẽ nhận được email đặt lại mật khẩu trong ít phút.
          </p>
        </div>
        <Button asChild className="w-full">
          <Link to="/auth/login">Quay lại đăng nhập</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Quên mật khẩu
        </h1>
        <p className="text-sm text-foreground-muted">
          Nhập email tài khoản của bạn để nhận liên kết đặt lại mật khẩu mới.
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
          label="Email tài khoản"
          htmlFor="forgot-email"
          error={errors.email?.message}
          required
        >
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="ban@email.com"
            {...register("email")}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Đang gửi..." : "Gửi liên kết đặt lại"}
        </Button>
      </form>

      <p className="border-t border-border-subtle pt-5 text-center text-sm text-foreground-muted">
        Nhớ mật khẩu của bạn?{" "}
        <Link
          to="/auth/login"
          className="rounded-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
