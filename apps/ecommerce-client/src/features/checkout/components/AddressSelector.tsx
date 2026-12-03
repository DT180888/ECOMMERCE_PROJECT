import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  CheckCircle,
  MapPin,
  Phone,
  Plus,
  SpinnerGap,
} from "@phosphor-icons/react";
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  FormField,
  Input,
  Skeleton,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { useAddresses, useCreateAddress } from "../hooks";
import type { AddressDto } from "../types";

const createAddressSchema = z.object({
  label: z.string().trim().max(64, "Nhãn tối đa 64 ký tự").optional(),
  recipientName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên người nhận")
    .max(128, "Tên người nhận tối đa 128 ký tự"),
  phone: z
    .string()
    .trim()
    .min(8, "Số điện thoại tối thiểu 8 ký tự")
    .max(20, "Số điện thoại tối đa 20 ký tự"),
  line1: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập địa chỉ chi tiết")
    .max(256, "Địa chỉ tối đa 256 ký tự"),
  line2: z.string().trim().max(256, "Thông tin bổ sung tối đa 256 ký tự").optional(),
  state: z.string().trim().max(64, "Quận/Huyện tối đa 64 ký tự").optional(),
  city: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập Tỉnh/Thành phố")
    .max(128, "Tỉnh/Thành phố tối đa 128 ký tự"),
  postalCode: z.string().trim().max(32, "Mã bưu chính tối đa 32 ký tự").optional(),
  country: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập quốc gia")
    .max(64, "Quốc gia tối đa 64 ký tự"),
  isDefault: z.boolean(),
});

type CreateAddressFormValues = z.infer<typeof createAddressSchema>;

interface AddressSelectorProps {
  selectedAddressId: number | null;
  onSelectAddress: (addressId: number) => void;
}

function formatFullAddress(addr: AddressDto): string {
  return [addr.line1, addr.line2, addr.state, addr.city, addr.country]
    .filter((part) => Boolean(part && part.trim()))
    .join(", ");
}

export function AddressSelector({
  selectedAddressId,
  onSelectAddress,
}: AddressSelectorProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useAddresses();
  const createAddressMutation = useCreateAddress();

  const addresses = useMemo(() => data?.items ?? [], [data?.items]);

  useEffect(() => {
    if (addresses.length === 0) return;
    const exists = addresses.some((a) => a.addressId === selectedAddressId);
    if (!exists) {
      const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
      if (defaultAddr) {
        onSelectAddress(defaultAddr.addressId);
      }
    }
  }, [addresses, selectedAddressId, onSelectAddress]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateAddressFormValues>({
    resolver: zodResolver(createAddressSchema),
    defaultValues: {
      label: "",
      recipientName: "",
      phone: "",
      line1: "",
      line2: "",
      state: "",
      city: "",
      postalCode: "",
      country: "Việt Nam",
      isDefault: addresses.length === 0,
    },
  });

  const isDefaultChecked = watch("isDefault");

  const handleOpenModal = () => {
    reset({
      label: "",
      recipientName: "",
      phone: "",
      line1: "",
      line2: "",
      state: "",
      city: "",
      postalCode: "",
      country: "Việt Nam",
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CreateAddressFormValues) => {
    const res = await createAddressMutation.mutateAsync({
      label: values.label || null,
      recipientName: values.recipientName,
      phone: values.phone || null,
      line1: values.line1,
      line2: values.line2 || null,
      state: values.state || null,
      city: values.city,
      postalCode: values.postalCode || null,
      country: values.country,
      isDefault: values.isDefault,
    });
    if (res?.addressId) {
      onSelectAddress(res.addressId);
    }
    setModalOpen(false);
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-foreground" weight="duotone" />
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Địa chỉ giao hàng
          </h2>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleOpenModal}
        >
          <Plus className="h-4 w-4" />
          Thêm địa chỉ mới
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-danger-border bg-danger-bg p-4 text-sm text-danger">
          <p>Không thể tải danh sách địa chỉ. Vui lòng thử lại.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => void refetch()}
          >
            Tải lại
          </Button>
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border-strong bg-surface-subtle/50 p-6 text-center">
          <MapPin className="mx-auto h-8 w-8 text-foreground-subtle" />
          <p className="mt-2 text-sm font-medium text-foreground">
            Bạn chưa có địa chỉ giao hàng nào
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            Thêm địa chỉ nhận hàng để tính phí vận chuyển và hoàn tất đơn hàng.
          </p>
          <Button
            type="button"
            size="sm"
            className="mt-4"
            onClick={handleOpenModal}
          >
            <Plus className="h-4 w-4" />
            Thêm địa chỉ giao hàng
          </Button>
        </div>
      ) : (
        <div className="space-y-3" role="radiogroup" aria-label="Chọn địa chỉ giao hàng">
          {addresses.map((addr) => {
            const isSelected = addr.addressId === selectedAddressId;
            return (
              <button
                key={addr.addressId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectAddress(addr.addressId)}
                className={cn(
                  "flex w-full items-start justify-between gap-3 rounded-lg border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary bg-surface-subtle/60"
                    : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover/50"
                )}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {addr.recipientName}
                    </span>
                    {addr.phone ? (
                      <span className="inline-flex items-center gap-1 text-xs text-foreground-muted">
                        <Phone className="h-3.5 w-3.5" />
                        {addr.phone}
                      </span>
                    ) : null}
                    {addr.label ? (
                      <Badge variant="neutral">{addr.label}</Badge>
                    ) : null}
                    {addr.isDefault ? (
                      <Badge variant="primary">Mặc định</Badge>
                    ) : null}
                  </div>
                  <p className="text-sm text-foreground-muted">
                    {formatFullAddress(addr)}
                  </p>
                </div>

                <div className="mt-0.5 shrink-0">
                  {isSelected ? (
                    <CheckCircle
                      className="h-5 w-5 text-primary"
                      weight="fill"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="block h-5 w-5 rounded-full border border-border-strong bg-surface" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          title="Thêm địa chỉ giao hàng"
          description="Địa chỉ này sẽ được lưu vào sổ địa chỉ của bạn."
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Tên người nhận"
                required
                error={errors.recipientName?.message}
              >
                <Input
                  placeholder="Nguyễn Văn A"
                  className={cn(errors.recipientName && "border-danger")}
                  {...register("recipientName")}
                />
              </FormField>

              <FormField
                label="Số điện thoại"
                required
                error={errors.phone?.message}
              >
                <Input
                  placeholder="0901234567"
                  className={cn(errors.phone && "border-danger")}
                  {...register("phone")}
                />
              </FormField>
            </div>

            <FormField
              label="Địa chỉ (Số nhà, tên đường)"
              required
              error={errors.line1?.message}
            >
              <Input
                placeholder="123 Nguyễn Huệ, Phường Bến Nghé"
                className={cn(errors.line1 && "border-danger")}
                {...register("line1")}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Quận / Huyện" error={errors.state?.message}>
                <Input
                  placeholder="Quận 1"
                  className={cn(errors.state && "border-danger")}
                  {...register("state")}
                />
              </FormField>

              <FormField
                label="Tỉnh / Thành phố"
                required
                error={errors.city?.message}
              >
                <Input
                  placeholder="TP. Hồ Chí Minh"
                  className={cn(errors.city && "border-danger")}
                  {...register("city")}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Nhãn gợi nhớ (tùy chọn)">
                <Input
                  placeholder="Nhà riêng, Văn phòng..."
                  {...register("label")}
                />
              </FormField>

              <FormField
                label="Quốc gia"
                required
                error={errors.country?.message}
              >
                <Input
                  className={cn(errors.country && "border-danger")}
                  {...register("country")}
                />
              </FormField>
            </div>

            <label
              htmlFor="checkout-address-default"
              className="flex items-center gap-2.5 text-sm text-foreground cursor-pointer select-none"
            >
              <Checkbox
                id="checkout-address-default"
                checked={isDefaultChecked}
                onCheckedChange={(checked) => setValue("isDefault", checked)}
              />
              <span>Đặt làm địa chỉ mặc định</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={createAddressMutation.isPending}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={createAddressMutation.isPending}
              >
                {createAddressMutation.isPending ? (
                  <>
                    <SpinnerGap className="h-4 w-4 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu địa chỉ"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
