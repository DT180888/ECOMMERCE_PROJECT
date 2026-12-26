import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EnvelopeSimple, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import { authApi } from "@/features/auth/api";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/features/auth/schemas";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [serverMessage, setServerMessage] = useState<string>("");
  const [serverError, setServerError] = useState<string | null>(null);

  const redirectParam = searchParams.get("redirect");
  const loginHref = redirectParam
    ? `/auth/login?redirect=${encodeURIComponent(redirectParam)}`
    : "/auth/login";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const msg = await authApi.register({ email: values.email });
      setServerMessage(msg);
      setSubmittedEmail(values.email);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Không thể gửi yêu cầu đăng ký."
      );
    }
  };

  if (submittedEmail) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <EnvelopeSimple className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Kiểm tra hộp thư của bạn
          </h1>
          <p className="text-sm leading-relaxed text-foreground-muted">
            {serverMessage || "Liên kết kích hoạt đã được gửi tới"}{" "}
            <strong className="font-medium text-foreground">
              {submittedEmail}
            </strong>
            . Nhấn vào liên kết trong email để tạo mật khẩu và hoàn tất đăng ký.
          </p>
        </div>
        <div className="flex flex-col gap-2 pt-2">
          <Button asChild variant="primary" className="w-full">
            <Link to={loginHref}>Đến trang đăng nhập</Link>
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setSubmittedEmail(null);
              setServerError(null);
            }}
          >
            Dùng địa chỉ email khác
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Tạo tài khoản mới
        </h1>
        <p className="text-sm text-foreground-muted">
          Nhập địa chỉ email của bạn để nhận liên kết kích hoạt tài khoản Mart24.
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
          label="Địa chỉ email"
          htmlFor="register-email"
          error={errors.email?.message}
          required
        >
          <Input
            id="register-email"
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
          {isSubmitting ? "Đang gửi liên kết..." : "Gửi liên kết kích hoạt"}
        </Button>
      </form>

      <p className="border-t border-border-subtle pt-5 text-center text-sm text-foreground-muted">
        Đã có tài khoản?{" "}
        <Link
          to={loginHref}
          className="rounded-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
