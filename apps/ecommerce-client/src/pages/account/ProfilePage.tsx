import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { authApi } from "@/features/auth/api";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/auth/schemas";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { useAuthStore } from "@/features/auth/store";
import {
  accountApi,
  AddressBookSection,
  updateProfileSchema,
  type UpdateProfileFormValues,
} from "@/features/account";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";

export default function ProfilePage() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: queryKeys.account.profile,
    queryFn: accountApi.getProfile,
  });

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      dateOfBirth: "",
    },
  });

  useEffect(() => {
    if (!profileQuery.data) return;
    resetProfile({
      fullName: profileQuery.data.fullName ?? "",
      phone: profileQuery.data.phone ?? "",
      dateOfBirth: profileQuery.data.dateOfBirth ?? "",
    });
  }, [profileQuery.data, resetProfile]);

  const updateProfileMutation = useMutation({
    mutationFn: (values: UpdateProfileFormValues) =>
      accountApi.updateProfile({
        fullName: values.fullName.trim(),
        phone: values.phone?.trim() || null,
        dateOfBirth: values.dateOfBirth?.trim() || null,
      }),
    onSuccess: (_data, variables) => {
      useAuthStore.getState().updateDisplayName(variables.fullName);
      queryClient.invalidateQueries({ queryKey: queryKeys.account.profile });
      toast.success("Đã cập nhật thông tin hồ sơ.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể cập nhật hồ sơ."
      );
    },
  });

  const {
    register: registerPwd,
    handleSubmit: handlePwdSubmit,
    reset: resetPwd,
    formState: { errors: pwdErrors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const changePwdMutation = useMutation({
    mutationFn: (values: ChangePasswordFormValues) =>
      authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: () => {
      resetPwd();
      toast.success("Đã đổi mật khẩu thành công.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể đổi mật khẩu."
      );
    },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Hồ sơ & Sổ địa chỉ
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Cập nhật thông tin cá nhân, bảo mật tài khoản và địa chỉ giao hàng.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Thông tin cá nhân
        </h2>

        {profileQuery.isLoading ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 rounded-lg" />
            <Skeleton className="h-10 rounded-lg" />
            <Skeleton className="h-10 rounded-lg" />
            <Skeleton className="h-10 rounded-lg" />
          </div>
        ) : (
          <form
            onSubmit={handleProfileSubmit((values) =>
              updateProfileMutation.mutate(values)
            )}
            className="mt-4 space-y-4"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Email" htmlFor="profile-email">
                <Input
                  id="profile-email"
                  value={profileQuery.data?.email ?? ""}
                  disabled
                />
              </FormField>

              <FormField
                label="Họ và tên"
                htmlFor="profile-fullname"
                required
                error={profileErrors.fullName?.message}
              >
                <Input
                  id="profile-fullname"
                  placeholder="Nhập họ và tên"
                  {...registerProfile("fullName")}
                />
              </FormField>

              <FormField
                label="Số điện thoại"
                htmlFor="profile-phone"
                error={profileErrors.phone?.message}
              >
                <Input
                  id="profile-phone"
                  placeholder="0901234567"
                  {...registerProfile("phone")}
                />
              </FormField>

              <FormField
                label="Ngày sinh"
                htmlFor="profile-dob"
                error={profileErrors.dateOfBirth?.message}
              >
                <Input
                  id="profile-dob"
                  type="date"
                  {...registerProfile("dateOfBirth")}
                />
              </FormField>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={updateProfileMutation.isPending}
              >
                {updateProfileMutation.isPending
                  ? "Đang lưu..."
                  : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
        )}
      </section>

      <AddressBookSection />

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Đổi mật khẩu
        </h2>
        <p className="mt-0.5 text-sm text-foreground-muted">
          Mật khẩu mới cần ít nhất 6 ký tự, bao gồm chữ thường và chữ số.
        </p>

        <form
          onSubmit={handlePwdSubmit((values) => changePwdMutation.mutate(values))}
          className="mt-4 max-w-md space-y-4"
        >
          <FormField
            label="Mật khẩu hiện tại"
            htmlFor="pwd-current"
            required
            error={pwdErrors.currentPassword?.message}
          >
            <PasswordInput
              id="pwd-current"
              autoComplete="current-password"
              {...registerPwd("currentPassword")}
            />
          </FormField>

          <FormField
            label="Mật khẩu mới"
            htmlFor="pwd-new"
            required
            error={pwdErrors.newPassword?.message}
          >
            <PasswordInput
              id="pwd-new"
              autoComplete="new-password"
              {...registerPwd("newPassword")}
            />
          </FormField>

          <FormField
            label="Xác nhận mật khẩu mới"
            htmlFor="pwd-confirm"
            required
            error={pwdErrors.confirmPassword?.message}
          >
            <PasswordInput
              id="pwd-confirm"
              autoComplete="new-password"
              {...registerPwd("confirmPassword")}
            />
          </FormField>

          <Button type="submit" disabled={changePwdMutation.isPending}>
            {changePwdMutation.isPending ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
          </Button>
        </form>
      </section>
    </div>
  );
}
