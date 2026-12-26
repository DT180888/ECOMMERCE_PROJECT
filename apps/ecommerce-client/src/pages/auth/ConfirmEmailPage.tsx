import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/input";
import { toast } from "@/lib/toast";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import {
  setPasswordSchema,
  type SetPasswordFormValues,
} from "@/features/auth/schemas";
import { useAuthStore } from "@/features/auth/store";

export default function ConfirmEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const confirmEmailAndLogin = useAuthStore((s) => s.confirmEmailAndLogin);
  const [serverError, setServerError] = useState<string | null>(null);

  const userId = searchParams.get("userId")?.trim() || "";
  const token = searchParams.get("token")?.trim() || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  if (!userId || !token) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Liên kết không hợp lệ
        </h1>
        <p className="text-sm text-foreground-muted">
          Liên kết kích hoạt bị thiếu thông tin hoặc đã hết hạn. Vui lòng đăng
          ký lại để nhận liên kết mới.
        </p>
        <Button asChild className="w-full">
          <Link to="/auth/register">Quay lại trang đăng ký</Link>
        </Button>
      </div>
    );
  }

  const onSubmit = async (values: SetPasswordFormValues) => {
    setServerError(null);
    try {
      await confirmEmailAndLogin({
        userId,
        token,
        newPassword: values.newPassword,
      });
      toast.success("Kích hoạt tài khoản thành công!");
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Không thể kích hoạt tài khoản. Vui lòng thử lại."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Hoàn tất kích hoạt tài khoản
        </h1>
        <p className="text-sm text-foreground-muted">
          Tạo mật khẩu đăng nhập để bắt đầu mua sắm tại Mart24.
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
          label="Mật khẩu mới"
          htmlFor="confirm-new-password"
          hint="Tối thiểu 6 ký tự, gồm ít nhất 1 chữ thường và 1 chữ số."
          error={errors.newPassword?.message}
          required
        >
          <PasswordInput
            id="confirm-new-password"
            autoComplete="new-password"
            placeholder="Nhập mật khẩu"
            {...register("newPassword")}
          />
        </FormField>

        <FormField
          label="Xác nhận mật khẩu"
          htmlFor="confirm-repeat-password"
          error={errors.confirmPassword?.message}
          required
        >
          <PasswordInput
            id="confirm-repeat-password"
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu"
            {...register("confirmPassword")}
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Đang kích hoạt..." : "Kích hoạt & Đăng nhập"}
        </Button>
      </form>
    </div>
  );
}
