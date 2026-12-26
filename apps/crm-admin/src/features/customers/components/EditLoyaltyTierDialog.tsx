import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/lib/toast";
import { loyaltyApi, type LoyaltyTierConfigDto } from "../api";

const CANONICAL_ORDER = ["Standard", "Silver", "Gold", "Diamond"];

export interface EditLoyaltyTierDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tier: LoyaltyTierConfigDto | null;
  allTiers: LoyaltyTierConfigDto[];
}

export function EditLoyaltyTierDialog({
  open,
  onOpenChange,
  tier,
  allTiers,
}: EditLoyaltyTierDialogProps) {
  const queryClient = useQueryClient();

  const [minSpend, setMinSpend] = useState("0");
  const [multiplier, setMultiplier] = useState("1");
  const [colorHex, setColorHex] = useState("#71717A");
  const [description, setDescription] = useState("");
  const [perksText, setPerksText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (tier && open) {
      setMinSpend(String(tier.minAnnualSpendMinor));
      setMultiplier(String(tier.pointMultiplier));
      setColorHex(tier.colorHex);
      setDescription(tier.description);
      setPerksText(tier.perks.join("\n"));
      setErrorMsg(null);
    }
  }, [tier, open]);

  const mutation = useMutation({
    mutationFn: (updatedTiers: LoyaltyTierConfigDto[]) =>
      loyaltyApi.updateTiersConfig(updatedTiers),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["crm", "loyalty-tiers"] });
      toast(`Đã cập nhật cấu hình hạng ${tier?.tierName ?? ""}`, "success");
      onOpenChange(false);
    },
    onError: (err: Error) => {
      setErrorMsg(
        err.message || "Không thể cập nhật cấu hình hạng thành viên.",
      );
    },
  });

  if (!tier) return null;

  const isStandard = tier.tierName.toLowerCase() === "standard";
  const parsedMinSpend = Number(minSpend);
  const parsedMultiplier = Number(multiplier);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!Number.isFinite(parsedMinSpend) || parsedMinSpend < 0) {
      setErrorMsg("Ngưỡng chi tiêu phải là số không âm hợp lệ.");
      return;
    }

    if (isStandard && parsedMinSpend !== 0) {
      setErrorMsg("Hạng Standard luôn phải có ngưỡng chi tiêu tối thiểu là 0 đ.");
      return;
    }

    if (!Number.isFinite(parsedMultiplier) || parsedMultiplier < 1.0) {
      setErrorMsg("Hệ số tích điểm phải từ 1.0 trở lên.");
      return;
    }

    const perks = perksText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const updatedTiers = allTiers.map((item) =>
      item.tierName.toLowerCase() === tier.tierName.toLowerCase()
        ? {
            ...item,
            minAnnualSpendMinor: Math.round(parsedMinSpend),
            pointMultiplier: Math.round(parsedMultiplier * 100) / 100,
            colorHex: colorHex.trim() || item.colorHex,
            description: description.trim(),
            perks,
          }
        : item,
    );

    const byName = new Map(
      updatedTiers.map((t) => [t.tierName.toLowerCase(), t]),
    );
    for (let i = 1; i < CANONICAL_ORDER.length; i++) {
      const prev = byName.get(CANONICAL_ORDER[i - 1].toLowerCase());
      const curr = byName.get(CANONICAL_ORDER[i].toLowerCase());
      if (prev && curr && curr.minAnnualSpendMinor <= prev.minAnnualSpendMinor) {
        setErrorMsg(
          `Ngưỡng của hạng ${curr.tierName} (${formatCurrency(curr.minAnnualSpendMinor)}) phải lớn hơn hạng ${prev.tierName} (${formatCurrency(prev.minAnnualSpendMinor)}).`,
        );
        return;
      }
    }

    mutation.mutate(updatedTiers);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={`Chỉnh sửa hạng ${tier.tierName}`}
        description={`Điều chỉnh ngưỡng chi tiêu năm, hệ số tích điểm và quyền lợi của hạng ${tier.tierName}.`}
        className="sm:max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tier-min-spend">
                Chi tiêu tối thiểu / năm (VNĐ)
              </Label>
              <Input
                id="tier-min-spend"
                type="number"
                min={0}
                step={100000}
                disabled={isStandard}
                value={minSpend}
                onChange={(e) => setMinSpend(e.target.value)}
                className="font-mono"
              />
              <p className="text-xs text-foreground-muted">
                {isStandard
                  ? "Hạng mặc định luôn bắt đầu từ 0 đ."
                  : `Hiển thị: ${Number.isFinite(parsedMinSpend) ? formatCurrency(parsedMinSpend) : "—"}`}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tier-multiplier">Hệ số tích điểm (x)</Label>
              <Input
                id="tier-multiplier"
                type="number"
                min={1}
                step={0.1}
                value={multiplier}
                onChange={(e) => setMultiplier(e.target.value)}
                className="font-mono"
              />
              <p className="text-xs text-foreground-muted">
                Tối thiểu x1.0 (ví dụ: 1.2, 1.5, 2.0)
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tier-color">Màu nhận diện (Hex)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="tier-color-picker"
                type="color"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                className="h-9 w-12 cursor-pointer p-1"
              />
              <Input
                id="tier-color"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                maxLength={16}
                placeholder="#F59E0B"
                className="font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tier-description">Mô tả hạng</Label>
            <Textarea
              id="tier-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả ngắn về điều kiện và giá trị của hạng..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tier-perks">
              Danh sách quyền lợi (mỗi dòng 1 quyền lợi)
            </Label>
            <Textarea
              id="tier-perks"
              rows={4}
              value={perksText}
              onChange={(e) => setPerksText(e.target.value)}
              placeholder={"Hệ số tích điểm x1.2\nVoucher sinh nhật 100.000 đ"}
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger">
              {errorMsg}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              Hủy
            </Button>
            <Button type="submit" variant="cta" disabled={mutation.isPending}>
              {mutation.isPending ? "Đang lưu..." : "Lưu cấu hình"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
