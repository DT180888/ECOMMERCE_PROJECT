import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  marketingApi,
  PROMOTION_SCOPE_LABELS,
  PROMOTION_TYPE_LABELS,
  type PromotionDto,
} from "../api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/lib/toast";

export interface PromotionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: PromotionDto | null;
}

export function PromotionFormDialog({
  open,
  onOpenChange,
  editing,
}: PromotionFormDialogProps) {
  const queryClient = useQueryClient();

  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState("0");
  const [value, setValue] = React.useState("15");
  const [scope, setScope] = React.useState("0");
  const [maxRedemptions, setMaxRedemptions] = React.useState("");
  const [minOrderAmount, setMinOrderAmount] = React.useState("");
  const [maxDiscountAmount, setMaxDiscountAmount] = React.useState("");
  const [startsAt, setStartsAt] = React.useState("");
  const [endsAt, setEndsAt] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setCode(editing.code ?? "");
      setName(editing.name);
      setType(String(editing.type));
      setValue(String(editing.value));
      const resolvedScope =
        editing.scope !== undefined && editing.scope !== null
          ? String(editing.scope)
          : editing.categoryIds.length > 0
            ? "1"
            : editing.productIds.length > 0
              ? "2"
              : "0";
      setScope(resolvedScope);
      setMaxRedemptions(
        editing.maxRedemptions ? String(editing.maxRedemptions) : "",
      );
      setMinOrderAmount(
        editing.minOrderAmount != null ? String(editing.minOrderAmount) : "",
      );
      setMaxDiscountAmount(
        editing.maxDiscountAmount != null
          ? String(editing.maxDiscountAmount)
          : "",
      );
      setStartsAt(editing.startsAt ? editing.startsAt.slice(0, 16) : "");
      setEndsAt(editing.endsAt ? editing.endsAt.slice(0, 16) : "");
      setIsActive(editing.isActive);
    } else {
      setCode("");
      setName("");
      setType("0");
      setValue("15");
      setScope("0");
      setMaxRedemptions("");
      setMinOrderAmount("");
      setMaxDiscountAmount("");
      setStartsAt("");
      setEndsAt("");
      setIsActive(true);
    }
  }, [open, editing]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        code: code.trim() ? code.trim().toUpperCase() : null,
        name: name.trim(),
        type: Number(type),
        value: Math.max(1, Number(value) || 1),
        scope: Number(scope),
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
        maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : null,
        startsAt: startsAt ? new Date(startsAt).toISOString() : null,
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
        isActive,
        categoryIds: editing?.categoryIds,
        productIds: editing?.productIds,
      };
      if (editing) {
        await marketingApi.updatePromotion(editing.promotionId, payload);
      } else {
        await marketingApi.createPromotion(payload);
      }
    },
    onSuccess: () => {
      toast(
        editing ? "Đã cập nhật khuyến mãi" : "Đã tạo chương trình khuyến mãi",
      );
      onOpenChange(false);
      void queryClient.invalidateQueries({
        queryKey: ["marketing", "promotions"],
      });
    },
    onError: (err) =>
      toast(
        err instanceof Error ? err.message : "Lưu khuyến mãi thất bại",
        "error",
      ),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editing ? "Cập nhật khuyến mãi" : "Tạo chương trình khuyến mãi"}
        className="max-w-xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            saveMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Mã giảm giá (Code)
              </label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="WELCOME15"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Phạm vi áp dụng
              </label>
              <Select value={scope} onValueChange={setScope}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PROMOTION_SCOPE_LABELS).map(([k, label]) => (
                    <SelectItem key={k} value={k}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              Tên chương trình *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Giảm 15% cho đơn hàng đầu tiên"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Loại giảm
              </label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PROMOTION_TYPE_LABELS).map(([k, label]) => (
                    <SelectItem key={k} value={k}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Giá trị *
              </label>
              <Input
                type="number"
                min={1}
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Đơn tối thiểu
              </label>
              <Input
                type="number"
                min={0}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Giảm tối đa
              </label>
              <Input
                type="number"
                min={0}
                value={maxDiscountAmount}
                onChange={(e) => setMaxDiscountAmount(e.target.value)}
                placeholder="Không giới hạn"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Giới hạn lượt
              </label>
              <Input
                type="number"
                min={1}
                value={maxRedemptions}
                onChange={(e) => setMaxRedemptions(e.target.value)}
                placeholder="Không giới hạn"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Bắt đầu</label>
              <DatePicker
                showTime
                portaled={false}
                value={startsAt}
                max={endsAt || undefined}
                onChange={setStartsAt}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Kết thúc</label>
              <DatePicker
                showTime
                portaled={false}
                value={endsAt}
                min={startsAt || undefined}
                onChange={setEndsAt}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <Checkbox checked={isActive} onCheckedChange={setIsActive} />
            Kích hoạt chương trình ngay
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="cta"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "Đang lưu..." : "Lưu chương trình"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
