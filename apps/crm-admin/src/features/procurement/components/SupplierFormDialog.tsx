import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { procurementApi, procurementKeys } from "../api";
import type { SupplierDto } from "../types";

export interface SupplierFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (supplier: SupplierDto) => void;
}

export function SupplierFormDialog({
  open,
  onOpenChange,
  onCreated,
}: SupplierFormDialogProps) {
  const queryClient = useQueryClient();

  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [contactName, setContactName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [address, setAddress] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setCode("");
      setName("");
      setContactName("");
      setPhone("");
      setEmail("");
      setAddress("");
    }
  }, [open]);

  const mutation = useMutation({
    mutationFn: () =>
      procurementApi.createSupplier({
        code: code.trim(),
        name: name.trim(),
        contactName: contactName.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
        address: address.trim() || null,
      }),
    onSuccess: (created) => {
      toast.success(`Đã thêm nhà cung cấp "${created.name}"`);
      void queryClient.invalidateQueries({ queryKey: procurementKeys.all });
      onOpenChange(false);
      onCreated?.(created);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Tạo nhà cung cấp thất bại",
      );
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.warning("Vui lòng nhập mã nhà cung cấp");
      return;
    }
    if (!name.trim()) {
      toast.warning("Vui lòng nhập tên nhà cung cấp");
      return;
    }
    mutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Thêm nhà cung cấp"
        description="Khai báo thông tin đối tác cung ứng hàng hóa để tạo đơn nhập hàng (PO)."
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="supplier-code">
                Mã nhà cung cấp <span className="text-danger">*</span>
              </Label>
              <Input
                id="supplier-code"
                required
                maxLength={50}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="VD: NCC-ROAST-01"
                className="font-mono uppercase"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="supplier-name">
                Tên nhà cung cấp <span className="text-danger">*</span>
              </Label>
              <Input
                id="supplier-name"
                required
                maxLength={200}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Công ty TNHH Cà phê..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="supplier-contact">Người liên hệ</Label>
              <Input
                id="supplier-contact"
                maxLength={200}
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Họ và tên"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="supplier-phone">Số điện thoại</Label>
              <Input
                id="supplier-phone"
                maxLength={50}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xx xxx xxx"
                className="font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="supplier-email">Email</Label>
            <Input
              id="supplier-email"
              type="email"
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sales@supplier.vn"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="supplier-address">Địa chỉ</Label>
            <Textarea
              id="supplier-address"
              maxLength={500}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Địa chỉ kho / văn phòng giao dịch..."
              className="min-h-[72px]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Đang lưu..." : "Lưu nhà cung cấp"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
