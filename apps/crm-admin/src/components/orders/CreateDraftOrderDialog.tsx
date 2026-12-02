import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash } from "@phosphor-icons/react";
import { catalogApi } from "@/services/catalogApi";
import { usersApi } from "@/services/crmApi";
import { ordersApi } from "@/services/ordersApi";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/combobox";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/lib/toast";

interface DraftLine {
  skuId: number;
  skuCode: string;
  productName: string;
  unitPriceMinor: number;
  quantity: number;
}

export function CreateDraftOrderDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();

  const [customerId, setCustomerId] = React.useState("");
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [shippingAddress, setShippingAddress] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [shippingFeeMinor, setShippingFeeMinor] = React.useState("0");
  const [discountMinor, setDiscountMinor] = React.useState("0");
  const [paymentMethod, setPaymentMethod] = React.useState("Cash");
  const [isPaid, setIsPaid] = React.useState(true);

  const [selectedSkuId, setSelectedSkuId] = React.useState("");
  const [lines, setLines] = React.useState<DraftLine[]>([]);

  const usersQuery = useQuery({
    queryKey: ["draft-order", "users"],
    queryFn: () => usersApi.list({ page: 1, size: 50 }),
    enabled: open,
  });

  const skusQuery = useQuery({
    queryKey: ["draft-order", "skus"],
    queryFn: () => catalogApi.listSkus({ page: 1, size: 100, isActive: true }),
    enabled: open,
  });

  const handleSelectCustomer = (id: string) => {
    setCustomerId(id);
    const u = (usersQuery.data?.items ?? []).find((item) => item.id === id);
    if (u) {
      setCustomerName(u.fullName || u.email);
      setCustomerPhone(u.phone ?? "");
      setCustomerEmail(u.email);
    }
  };

  const addSkuLine = () => {
    const id = Number(selectedSkuId);
    if (!id) return;
    const sku = (skusQuery.data?.items ?? []).find((s) => s.skuId === id);
    if (!sku) return;

    setLines((prev) => {
      const existing = prev.find((l) => l.skuId === sku.skuId);
      if (existing) {
        return prev.map((l) =>
          l.skuId === sku.skuId ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      return [
        ...prev,
        {
          skuId: sku.skuId,
          skuCode: sku.skuCode,
          productName: sku.productName,
          unitPriceMinor: sku.priceMinor,
          quantity: 1,
        },
      ];
    });
    setSelectedSkuId("");
  };

  const subtotal = lines.reduce(
    (sum, l) => sum + l.unitPriceMinor * l.quantity,
    0,
  );
  const totalPreview = Math.max(
    0,
    subtotal +
      (Number(shippingFeeMinor) || 0) -
      (Number(discountMinor) || 0),
  );

  const createMutation = useMutation({
    mutationFn: () =>
      ordersApi.createDraft({
        customerId: customerId || null,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim() || null,
        customerEmail: customerEmail.trim() || null,
        shippingAddress: shippingAddress.trim() || null,
        notes: notes.trim() || null,
        items: lines.map((l) => ({
          skuId: l.skuId,
          quantity: l.quantity,
          customUnitPriceMinor: l.unitPriceMinor,
        })),
        shippingFeeMinor: Number(shippingFeeMinor) || 0,
        discountMinor: Number(discountMinor) || 0,
        paymentMethod,
        isPaid,
      }),
    onSuccess: (res) => {
      toast(`Đã tạo đơn hàng ${res.orderNumber}`);
      setLines([]);
      setCustomerId("");
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setShippingAddress("");
      setNotes("");
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["stats"] });
      void queryClient.invalidateQueries({ queryKey: ["catalog", "skus"] });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Tạo đơn hàng thất bại", "error"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Tạo đơn hàng trực tiếp (POS / CSKH)" className="max-w-2xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customerName.trim() || lines.length === 0) {
              toast("Vui lòng nhập tên khách hàng và chọn ít nhất 1 SKU.", "error");
              return;
            }
            createMutation.mutate();
          }}
          className="space-y-3.5 text-sm"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Chọn khách hàng có sẵn (tùy chọn)
              </label>
              <Combobox
                portaled={false}
                allowClear
                value={customerId}
                onChange={(val) => handleSelectCustomer(val)}
                placeholder="-- Khách lẻ / Nhập tay --"
                searchPlaceholder="Tìm tên hoặc email khách..."
                isLoading={usersQuery.isLoading}
                options={(usersQuery.data?.items ?? []).map((u) => ({
                  value: u.id,
                  label: u.fullName || u.email,
                  description: u.email,
                }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tên người nhận *</label>
              <Input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nguyễn Văn A"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Số điện thoại</label>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="090..."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <Input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="khach@domain.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Địa chỉ giao</label>
              <Input
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="TP. Hồ Chí Minh"
              />
            </div>
          </div>

          {/* Add SKU line */}
          <div className="rounded-lg border border-border bg-surface-subtle p-3 space-y-2.5">
            <div className="text-xs font-semibold text-foreground">Sản phẩm đặt mua</div>
            <div className="flex items-center gap-2">
              <Combobox
                portaled={false}
                allowClear
                value={selectedSkuId}
                onChange={(val) => setSelectedSkuId(val)}
                placeholder="-- Chọn SKU --"
                searchPlaceholder="Tìm mã SKU hoặc tên sản phẩm..."
                isLoading={skusQuery.isLoading}
                className="flex-1"
                options={(skusQuery.data?.items ?? []).map((sku) => ({
                  value: String(sku.skuId),
                  label: `${sku.skuCode} — ${sku.productName}`,
                  description: `${formatCurrency(sku.priceMinor)} · Khả dụng: ${sku.available}`,
                }))}
              />
              <Button type="button" variant="primary" size="sm" onClick={addSkuLine}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Thêm
              </Button>
            </div>

            {lines.length > 0 && (
              <div className="space-y-1.5">
                {lines.map((line) => (
                  <div
                    key={line.skuId}
                    className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-mono font-semibold text-primary-ink">
                        {line.skuCode}
                      </span>{" "}
                      <span className="text-foreground">{line.productName}</span>
                    </div>
                    <Input
                      type="number"
                      min={1}
                      className="h-7 w-16 px-2 text-xs font-mono"
                      value={line.quantity}
                      onChange={(e) => {
                        const q = Math.max(1, Number(e.target.value) || 1);
                        setLines((prev) =>
                          prev.map((l) =>
                            l.skuId === line.skuId ? { ...l, quantity: q } : l,
                          ),
                        );
                      }}
                    />
                    <span className="w-24 text-right font-mono tabular-nums">
                      {formatCurrency(line.unitPriceMinor * line.quantity)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Xóa ${line.skuCode}`}
                      onClick={() =>
                        setLines((prev) => prev.filter((l) => l.skuId !== line.skuId))
                      }
                    >
                      <Trash className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Phí ship (VNĐ)</label>
              <Input
                type="number"
                min={0}
                value={shippingFeeMinor}
                onChange={(e) => setShippingFeeMinor(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Giảm giá (VNĐ)</label>
              <Input
                type="number"
                min={0}
                value={discountMinor}
                onChange={(e) => setDiscountMinor(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Thanh toán</label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Tiền mặt (Cash)</SelectItem>
                  <SelectItem value="BankTransfer">Chuyển khoản</SelectItem>
                  <SelectItem value="COD">COD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <Checkbox checked={isPaid} onCheckedChange={setIsPaid} />
                Đã thanh toán
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Ghi chú đơn</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi chú nội bộ..."
              className="min-h-[60px]"
            />
          </div>

          <div className="flex items-center justify-between border-t border-border-subtle pt-3">
            <div className="text-xs text-foreground-muted">
              Tổng thanh toán:{" "}
              <span className="font-mono text-base font-bold text-foreground">
                {formatCurrency(totalPreview)}
              </span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="cta" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Đang tạo..." : "Tạo đơn hàng"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
