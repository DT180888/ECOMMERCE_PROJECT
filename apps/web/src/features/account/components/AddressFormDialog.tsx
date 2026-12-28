"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AddressDto, AddressFormPayload } from "@/features/account/types";

export interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress?: AddressDto | null;
  onSaved?: (savedId?: number) => void;
}

export function AddressFormDialog({
  open,
  onOpenChange,
  editingAddress,
  onSaved,
}: AddressFormDialogProps) {
  const queryClient = useQueryClient();
  const [label, setLabel] = React.useState("");
  const [recipientName, setRecipientName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [line1, setLine1] = React.useState("");
  const [line2, setLine2] = React.useState("");
  const [city, setCity] = React.useState("TP. Hồ Chí Minh");
  const [state, setState] = React.useState("");
  const [postalCode, setPostalCode] = React.useState("");
  const [isDefault, setIsDefault] = React.useState(false);
  const [latitude, setLatitude] = React.useState("");
  const [longitude, setLongitude] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setLabel(editingAddress?.label ?? "Nhà riêng");
      setRecipientName(editingAddress?.recipientName ?? "");
      setPhone(editingAddress?.phone ?? "");
      setLine1(editingAddress?.line1 ?? "");
      setLine2(editingAddress?.line2 ?? "");
      setCity(editingAddress?.city ?? "TP. Hồ Chí Minh");
      setState(editingAddress?.state ?? "");
      setPostalCode(editingAddress?.postalCode ?? "");
      setIsDefault(Boolean(editingAddress?.isDefault));
      setLatitude(
        editingAddress?.latitude != null ? String(editingAddress.latitude) : "",
      );
      setLongitude(
        editingAddress?.longitude != null
          ? String(editingAddress.longitude)
          : "",
      );
    }
  }, [open, editingAddress]);

  const mutation = useMutation({
    mutationFn: async (payload: AddressFormPayload) => {
      if (editingAddress) {
        const res = await api.put<{ id?: number }>(
          `/api/v1/me/addresses/${editingAddress.id}`,
          payload,
        );
        return res?.id ?? editingAddress.id;
      }
      const res = await api.post<{ id?: number; data?: { id?: number } }>(
        "/api/v1/me/addresses",
        payload,
      );
      return res?.id ?? res?.data?.id;
    },
    onSuccess: (savedId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.account.addresses });
      toast.success(
        editingAddress ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ mới",
      );
      onOpenChange(false);
      onSaved?.(savedId);
    },
    onError: () => {
      toast.error("Không thể lưu địa chỉ, vui lòng kiểm tra lại thông tin.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !line1.trim() || !city.trim()) {
      toast.error("Vui lòng nhập đầy đủ họ tên, địa chỉ và tỉnh/thành phố.");
      return;
    }
    const latNum = latitude.trim() ? Number(latitude) : null;
    const lngNum = longitude.trim() ? Number(longitude) : null;

    mutation.mutate({
      label: label.trim() || null,
      recipientName: recipientName.trim(),
      phone: phone.trim() || null,
      line1: line1.trim(),
      line2: line2.trim() || null,
      city: city.trim(),
      state: state.trim() || null,
      postalCode: postalCode.trim() || null,
      country: "VN",
      isDefault,
      latitude: Number.isFinite(latNum) ? latNum : null,
      longitude: Number.isFinite(lngNum) ? lngNum : null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingAddress ? "Cập nhật địa chỉ" : "Thêm địa chỉ giao hàng"}
          </DialogTitle>
          <DialogDescription>
            Thông tin địa chỉ dùng để tính phí vận chuyển và giao hàng tận nơi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Tên người nhận *
              </label>
              <Input
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nguyễn Văn A"
                required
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
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Nhãn địa chỉ
              </label>
              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Nhà riêng / Văn phòng"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Tỉnh / Thành phố *
              </label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="TP. Hồ Chí Minh"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-fg-muted">
              Địa chỉ chi tiết (Số nhà, đường, phường/xã) *
            </label>
            <Input
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="123 Nguyễn Huệ, Phường Bến Nghé"
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Quận / Huyện
              </label>
              <Input
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Quận 1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Ghi chú tòa nhà / tầng
              </label>
              <Input
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                placeholder="Tòa A, tầng 5"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Mã bưu chính
              </label>
              <Input
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="700000"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Latitude (tùy chọn)
              </label>
              <Input
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="10.7769"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-fg-muted">
                Longitude (tùy chọn)
              </label>
              <Input
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="106.7009"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-fg">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-primary focus:ring-primary"
            />
            Đặt làm địa chỉ mặc định
          </label>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Đang lưu..." : "Lưu địa chỉ"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
