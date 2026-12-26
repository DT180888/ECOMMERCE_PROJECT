import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowsClockwise,
  CheckCircle,
  Crown,
  Info,
  PencilSimple,
} from "@phosphor-icons/react";
import {
  EditLoyaltyTierDialog,
  loyaltyApi,
  type LoyaltyTierConfigDto,
} from "@/features/customers";
import { useAuthStore } from "@/features/auth";
import { PERMISSIONS } from "@/app/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { KpiGridSkeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/cn";

export function LoyaltyTiersPage() {
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canAdjust = hasPermission(PERMISSIONS.Crm.ManageTiers);

  const [editingTier, setEditingTier] = useState<LoyaltyTierConfigDto | null>(
    null,
  );

  const tiersQuery = useQuery({
    queryKey: ["crm", "loyalty-tiers"],
    queryFn: () => loyaltyApi.getTiersConfig(),
  });

  const recalcMutation = useMutation({
    mutationFn: () => loyaltyApi.recalculateTiers(),
    onSuccess: (res) => {
      toast.success(
        `Đã đồng bộ ${res.totalProfiles} hồ sơ (cập nhật ${res.updatedProfiles} hạng thành viên)`,
      );
      queryClient.invalidateQueries({ queryKey: ["crm", "customers"] });
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Không thể đồng bộ lại hạng thành viên",
      );
    },
  });

  const tiers = tiersQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hạng thành viên Loyalty"
        description="Cấu hình ngưỡng chi tiêu tích lũy trong năm, hệ số nhân điểm và đặc quyền theo từng hạng"
        actions={
          canAdjust && (
            <Button
              variant="outline"
              onClick={() => recalcMutation.mutate()}
              disabled={recalcMutation.isPending}
            >
              <ArrowsClockwise
                className={cn(
                  "h-4 w-4",
                  recalcMutation.isPending && "animate-spin",
                )}
              />
              {recalcMutation.isPending
                ? "Đang đồng bộ..."
                : "Đồng bộ lại toàn bộ hạng"}
            </Button>
          )
        }
      />

      <div className="flex items-start gap-3 rounded-xl bg-surface-subtle p-4 text-sm text-foreground-muted">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink" />
        <div>
          Khi đơn hàng hoàn tất, hệ thống tự động cộng điểm theo công thức{" "}
          <span className="font-semibold text-foreground">
            (Giá trị đơn / 10.000đ) × Hệ số hạng
          </span>{" "}
          và xét nâng hạng dựa trên tổng chi tiêu trong năm.
        </div>
      </div>

      {tiersQuery.isLoading ? (
        <KpiGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {tiers.map((tier) => (
            <Card key={tier.tierName} className="overflow-hidden">
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: tier.colorHex }}
              />
              <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${tier.colorHex}1F`,
                      color: tier.colorHex,
                    }}
                  >
                    <Crown className="h-5 w-5" weight="fill" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{tier.tierName}</CardTitle>
                    <span className="text-xs font-medium text-foreground-subtle">
                      Hệ số điểm ×{tier.pointMultiplier}
                    </span>
                  </div>
                </div>
                {canAdjust && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setEditingTier(tier)}
                    title="Chỉnh sửa hạng"
                  >
                    <PencilSimple className="h-4 w-4" />
                  </Button>
                )}
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="rounded-xl bg-surface-subtle p-3">
                  <div className="text-[11px] font-medium uppercase tracking-wide text-foreground-subtle">
                    Chi tiêu tối thiểu / năm
                  </div>
                  <div className="mt-1 text-lg font-bold tabular-nums text-foreground">
                    {formatCurrency(tier.minAnnualSpendMinor)}
                  </div>
                </div>

                {tier.description && (
                  <p className="text-xs text-foreground-muted">
                    {tier.description}
                  </p>
                )}

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-foreground">
                    Đặc quyền:
                  </div>
                  {tier.perks.length === 0 ? (
                    <p className="text-xs text-foreground-subtle">
                      Chưa cấu hình đặc quyền.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {tier.perks.map((perk, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-foreground-muted"
                        >
                          <CheckCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            style={{ color: tier.colorHex }}
                            weight="fill"
                          />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <EditLoyaltyTierDialog
        open={Boolean(editingTier)}
        onOpenChange={(o) => !o && setEditingTier(null)}
        tier={editingTier}
        allTiers={tiers}
      />
    </div>
  );
}
