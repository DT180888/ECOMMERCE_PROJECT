"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Key, MapPin, PencilSimple, Plus, Trash, User } from "@phosphor-icons/react";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { AddressFormDialog } from "@/features/account/components/AddressFormDialog";
import type { AddressDto, UserProfileDto } from "@/features/account/types";

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { user } = useSession();

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [dateOfBirth, setDateOfBirth] = React.useState("");

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingAddress, setEditingAddress] = React.useState<AddressDto | null>(
    null,
  );

  const profileQuery = useQuery({
    queryKey: queryKeys.account.profile,
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<{ data?: UserProfileDto } & UserProfileDto>(
        "/api/v1/me/profile",
      );
      return res?.data ?? res;
    },
  });

  React.useEffect(() => {
    if (profileQuery.data) {
      setFullName(profileQuery.data.fullName ?? "");
      setPhone(profileQuery.data.phone ?? "");
      setDateOfBirth(
        profileQuery.data.dateOfBirth
          ? profileQuery.data.dateOfBirth.slice(0, 10)
          : "",
      );
    }
  }, [profileQuery.data]);

  const addressesQuery = useQuery({
    queryKey: queryKeys.account.addresses,
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<
        AddressDto[] | { items?: AddressDto[]; data?: AddressDto[] }
      >("/api/v1/me/addresses");
      const raw = res;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.items)) return raw.items;
      if (Array.isArray(raw?.data)) return raw.data;
      return [] as AddressDto[];
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      await api.put("/api/v1/me/profile", {
        fullName: fullName.trim() || null,
        phone: phone.trim() || null,
        dateOfBirth: dateOfBirth || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.account.profile });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
      toast.success("Đã cập nhật thông tin cá nhân");
    },
    onError: () => {
      toast.error("Không thể cập nhật hồ sơ");
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async () => {
      await api.post("/api/v1/auth/change-password", {
        currentPassword,
        newPassword,
      });
    },
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Đổi mật khẩu thành công");
    },
    onError: () => {
      toast.error("Mật khẩu hiện tại không đúng hoặc mật khẩu mới không hợp lệ");
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/v1/me/addresses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.account.addresses });
      toast.success("Đã xóa địa chỉ");
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.put(`/api/v1/me/addresses/${id}/set-default`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.account.addresses });
      toast.success("Đã đặt làm địa chỉ mặc định");
    },
  });

  const addresses = addressesQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* 1. Personal Info */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <User size={18} weight="bold" className="text-primary" />
          <h1 className="text-base font-bold text-fg">Thông tin cá nhân</h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfileMutation.mutate();
          }}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Họ và tên
            </label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Email
            </label>
            <Input
              value={profileQuery.data?.email ?? user?.email ?? ""}
              disabled
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Số điện thoại
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0901234567"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Ngày sinh
            </label>
            <Input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2">
            <Button type="submit" disabled={updateProfileMutation.isPending}>
              {updateProfileMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </section>

      {/* 2. Address Book */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <MapPin size={18} weight="bold" className="text-primary" />
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg">Sổ địa chỉ</h2>
          </div>
          <Button
            size="sm"
            variant="soft"
            onClick={() => {
              setEditingAddress(null);
              setDialogOpen(true);
            }}
          >
            <Plus size={14} weight="bold" />
            Thêm địa chỉ
          </Button>
        </div>

        {addressesQuery.isLoading ? (
          <div className="mt-4 space-y-2.5">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : addresses.length === 0 ? (
          <p className="py-6 text-center text-sm text-fg-muted">
            Bạn chưa lưu địa chỉ giao hàng nào.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {addresses.map((addr) => (
              <li
                key={addr.id}
                className="flex flex-wrap items-start justify-between gap-3 py-4 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-fg">
                      {addr.recipientName}
                    </span>
                    {addr.phone && (
                      <span className="tabular-nums text-fg-muted">
                        {addr.phone}
                      </span>
                    )}
                    {addr.label && <Badge tone="neutral">{addr.label}</Badge>}
                    {addr.isDefault && <Badge tone="primary">Mặc định</Badge>}
                  </div>
                  <p className="mt-1 text-fg-muted">
                    {[addr.line1, addr.line2, addr.state, addr.city]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {!addr.isDefault && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDefaultMutation.mutate(addr.id)}
                      disabled={setDefaultMutation.isPending}
                    >
                      Đặt mặc định
                    </Button>
                  )}
                  <button
                    type="button"
                    aria-label="Sửa địa chỉ"
                    onClick={() => {
                      setEditingAddress(addr);
                      setDialogOpen(true);
                    }}
                    className="grid h-9 w-9 place-items-center rounded-md text-fg-muted hover:bg-surface-subtle hover:text-fg"
                  >
                    <PencilSimple size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Xóa địa chỉ"
                    onClick={() => deleteAddressMutation.mutate(addr.id)}
                    className="grid h-9 w-9 place-items-center rounded-md text-fg-subtle hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 3. Change Password */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Key size={18} weight="bold" className="text-primary" />
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg">Đổi mật khẩu</h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            changePasswordMutation.mutate();
          }}
          className="mt-4 grid gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Mật khẩu hiện tại
            </label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Mật khẩu mới
            </label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              type="submit"
              variant="outline"
              disabled={changePasswordMutation.isPending}
            >
              {changePasswordMutation.isPending
                ? "Đang cập nhật..."
                : "Cập nhật mật khẩu"}
            </Button>
          </div>
        </form>
      </section>

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingAddress={editingAddress}
      />
    </div>
  );
}
