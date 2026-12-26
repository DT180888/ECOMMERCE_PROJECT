import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  PencilSimple,
  Plus,
  Star,
  Trash,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";
import { accountApi } from "../api";
import type { UserAddressDto } from "../types";
import { AddressFormDialog } from "./AddressFormDialog";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import { QueryErrorState } from "./QueryErrorState";

export function AddressBookSection() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddressDto | null>(
    null
  );
  const [confirmDeleteAddress, setConfirmDeleteAddress] =
    useState<UserAddressDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [settingDefaultId, setSettingDefaultId] = useState<number | null>(null);

  const addressesQuery = useQuery({
    queryKey: queryKeys.account.addresses({ page: 1, size: 50 }),
    queryFn: () => accountApi.getAddresses({ page: 1, size: 50 }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      setDeletingId(id);
      await accountApi.deleteAddress(id);
    },
    onSuccess: () => {
      setConfirmDeleteAddress(null);
      void queryClient.invalidateQueries({ queryKey: ["me", "addresses"] });
      toast.success("Đã xóa địa chỉ.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể xóa địa chỉ."
      );
    },
    onSettled: () => {
      setDeletingId(null);
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id: number) => {
      setSettingDefaultId(id);
      await accountApi.setDefaultAddress(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me", "addresses"] });
      toast.success("Đã cập nhật địa chỉ mặc định.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể đặt làm mặc định."
      );
    },
    onSettled: () => {
      setSettingDefaultId(null);
    },
  });

  const addresses = addressesQuery.data?.items ?? [];

  const handleCreate = () => {
    setEditingAddress(null);
    setDialogOpen(true);
  };

  const handleEdit = (addr: UserAddressDto) => {
    setEditingAddress(addr);
    setDialogOpen(true);
  };

  return (
    <section className="px-4 sm:px-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
            Sổ địa chỉ giao hàng
          </h2>
          <p className="mt-0.5 text-sm text-foreground-muted">
            Quản lý địa chỉ nhận hàng để đặt đơn nhanh hơn.
          </p>
        </div>

        <Button size="sm" onClick={handleCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Thêm địa chỉ
        </Button>
      </div>

      <div className="mt-5">
        {addressesQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-32 rounded-md" />
            <Skeleton className="h-32 rounded-md" />
          </div>
        ) : addressesQuery.isError ? (
          <QueryErrorState
            title="Không thể tải sổ địa chỉ"
            onRetry={() => void addressesQuery.refetch()}
            isRetrying={addressesQuery.isFetching}
          />
        ) : addresses.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface shadow-card">
            <EmptyState
              icon={<MapPin className="h-5 w-5" />}
              title="Chưa có địa chỉ nào"
              description="Thêm địa chỉ giao hàng đầu tiên để tiết kiệm thời gian khi thanh toán."
              action={
                <Button variant="outline" size="sm" onClick={handleCreate}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Thêm địa chỉ mới
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => {
              const fullLine = [
                addr.line1,
                addr.line2,
                addr.state,
                addr.city,
                addr.country,
              ]
                .filter(Boolean)
                .join(", ");

              const isDeletingThis = deletingId === addr.addressId;
              const isSettingDefaultThis = settingDefaultId === addr.addressId;

              return (
                <div
                  key={addr.addressId}
                  className="flex flex-col justify-between rounded-lg border border-border bg-surface p-4 shadow-card transition-colors hover:border-border-strong"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {addr.recipientName}
                      </span>
                      {addr.label && (
                        <Badge variant="neutral">{addr.label}</Badge>
                      )}
                      {addr.isDefault && (
                        <Badge variant="primary">Mặc định</Badge>
                      )}
                    </div>
                    {addr.phone && (
                      <p className="price-text text-xs text-foreground-muted">
                        {addr.phone}
                      </p>
                    )}
                    <p className="text-sm text-foreground-muted">{fullLine}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                    {!addr.isDefault ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={setDefaultMutation.isPending}
                        onClick={() => setDefaultMutation.mutate(addr.addressId)}
                      >
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSettingDefaultThis ? "Đang lưu..." : "Đặt mặc định"}
                      </Button>
                    ) : (
                      <span className="text-xs text-foreground-subtle">
                        Địa chỉ ưu tiên
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(addr)}
                      >
                        <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:bg-danger-bg hover:text-danger"
                        disabled={deleteMutation.isPending}
                        onClick={() => setConfirmDeleteAddress(addr)}
                      >
                        <Trash className="h-3.5 w-3.5" aria-hidden="true" />
                        {isDeletingThis ? "Đang xóa..." : "Xóa"}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AddressFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingAddress={editingAddress}
      />

      <ConfirmActionDialog
        open={confirmDeleteAddress !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteAddress(null);
        }}
        title="Xóa địa chỉ giao hàng?"
        description={
          confirmDeleteAddress
            ? `Bạn có chắc muốn xóa địa chỉ của "${confirmDeleteAddress.recipientName}" khỏi sổ địa chỉ?`
            : undefined
        }
        confirmLabel="Xóa địa chỉ"
        variant="danger"
        isPending={deleteMutation.isPending}
        onConfirm={() => {
          if (confirmDeleteAddress) {
            deleteMutation.mutate(confirmDeleteAddress.addressId);
          }
        }}
      />
    </section>
  );
}
