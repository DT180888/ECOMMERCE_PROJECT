import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/lib/toast";
import { accountApi } from "../api";
import { VIETNAM_PROVINCES } from "../labels";
import { addressSchema, type AddressFormValues } from "../schemas";
import type { UpsertAddressPayload, UserAddressDto } from "../types";

export interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress: UserAddressDto | null;
}

function toPayload(values: AddressFormValues): UpsertAddressPayload {
  return {
    label: values.label?.trim() || null,
    recipientName: values.recipientName.trim(),
    phone: values.phone.trim() || null,
    line1: values.line1.trim(),
    line2: values.line2?.trim() || null,
    city: values.city.trim(),
    state: values.state?.trim() || null,
    postalCode: values.postalCode?.trim() || null,
    country: values.country.trim(),
    isDefault: values.isDefault,
  };
}

export function AddressFormDialog({
  open,
  onOpenChange,
  editingAddress,
}: AddressFormDialogProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: "",
      recipientName: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "Việt Nam",
      isDefault: false,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingAddress) {
      reset({
        label: editingAddress.label ?? "",
        recipientName: editingAddress.recipientName,
        phone: editingAddress.phone ?? "",
        line1: editingAddress.line1,
        line2: editingAddress.line2 ?? "",
        city: editingAddress.city.trim(),
        state: editingAddress.state ?? "",
        postalCode: editingAddress.postalCode ?? "",
        country: editingAddress.country || "Việt Nam",
        isDefault: editingAddress.isDefault,
      });
    } else {
      reset({
        label: "",
        recipientName: "",
        phone: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        country: "Việt Nam",
        isDefault: false,
      });
    }
  }, [open, editingAddress, reset]);

  const saveMutation = useMutation({
    mutationFn: async (values: AddressFormValues) => {
      const payload = toPayload(values);
      if (editingAddress) {
        await accountApi.updateAddress(editingAddress.addressId, payload);
      } else {
        await accountApi.createAddress(payload);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["me", "addresses"] });
      toast.success(
        editingAddress
          ? "Đã cập nhật địa chỉ giao hàng."
          : "Đã thêm địa chỉ mới."
      );
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Không thể lưu địa chỉ."
      );
    },
  });

  const isDefault = watch("isDefault");
  const selectedCity = watch("city");

  const provinceOptions = useMemo(() => {
    const trimmed = selectedCity.trim();
    if (trimmed && !VIETNAM_PROVINCES.includes(trimmed)) {
      return [trimmed, ...VIETNAM_PROVINCES];
    }
    return VIETNAM_PROVINCES;
  }, [selectedCity]);

  const isPending = saveMutation.isPending;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isPending) return;
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        title={editingAddress ? "Cập nhật địa chỉ" : "Thêm địa chỉ mới"}
        description="Thông tin địa chỉ dùng để giao hàng nhanh chóng khi đặt đơn."
        className="max-h-[90vh] overflow-y-auto"
        onEscapeKeyDown={(e) => {
          if (isPending) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          if (isPending) e.preventDefault();
        }}
      >
        <form
          onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Nhãn gợi nhớ"
              htmlFor="addr-label"
              error={errors.label?.message}
              hint="Ví dụ: Nhà riêng, Văn phòng"
            >
              <Input
                id="addr-label"
                placeholder="Nhà riêng"
                {...register("label")}
              />
            </FormField>

            <FormField
              label="Tên người nhận"
              htmlFor="addr-recipient"
              required
              error={errors.recipientName?.message}
            >
              <Input
                id="addr-recipient"
                placeholder="Nguyễn Văn A"
                {...register("recipientName")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Số điện thoại"
              htmlFor="addr-phone"
              required
              error={errors.phone?.message}
            >
              <Input
                id="addr-phone"
                placeholder="0901234567"
                {...register("phone")}
              />
            </FormField>

            <FormField
              label="Tỉnh / Thành phố"
              htmlFor="addr-city"
              required
              error={errors.city?.message}
            >
              <Select
                value={selectedCity}
                onValueChange={(val) =>
                  setValue("city", val, { shouldValidate: true })
                }
              >
                <SelectTrigger id="addr-city">
                  <SelectValue placeholder="Chọn Tỉnh / Thành phố" />
                </SelectTrigger>
                <SelectContent>
                  {provinceOptions.map((province) => (
                    <SelectItem key={province} value={province}>
                      {province}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </div>

          <FormField
            label="Địa chỉ chi tiết"
            htmlFor="addr-line1"
            required
            error={errors.line1?.message}
          >
            <Input
              id="addr-line1"
              placeholder="Số nhà, tên đường..."
              {...register("line1")}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Phường / Xã"
              htmlFor="addr-line2"
              error={errors.line2?.message}
            >
              <Input
                id="addr-line2"
                placeholder="Phường Bến Nghé"
                {...register("line2")}
              />
            </FormField>

            <FormField
              label="Quận / Huyện"
              htmlFor="addr-state"
              error={errors.state?.message}
            >
              <Input
                id="addr-state"
                placeholder="Quận 1"
                {...register("state")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Mã bưu chính"
              htmlFor="addr-postal"
              error={errors.postalCode?.message}
            >
              <Input
                id="addr-postal"
                placeholder="700000"
                {...register("postalCode")}
              />
            </FormField>

            <FormField
              label="Quốc gia"
              htmlFor="addr-country"
              required
              error={errors.country?.message}
            >
              <Input id="addr-country" {...register("country")} />
            </FormField>
          </div>

          <div className="flex items-center gap-2.5">
            <Checkbox
              id="addr-is-default"
              checked={isDefault}
              onCheckedChange={(checked) => setValue("isDefault", checked)}
            />
            <label
              htmlFor="addr-is-default"
              className="text-sm text-foreground cursor-pointer select-none"
            >
              Đặt làm địa chỉ giao hàng mặc định
            </label>
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Đang lưu..." : "Lưu địa chỉ"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
