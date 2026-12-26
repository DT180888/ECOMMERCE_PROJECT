import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Coins } from "@phosphor-icons/react";
import { formatDateTime, formatNumber } from "@/lib/format";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loyaltyApi } from "../api";

export interface CustomerLoyaltyCardProps {
  userId: string;
  pointsBalance: number;
  canAdjustPoints: boolean;
}

export function CustomerLoyaltyCard({
  userId,
  pointsBalance,
  canAdjustPoints,
}: CustomerLoyaltyCardProps) {
  const queryClient = useQueryClient();
  const [pointsDelta, setPointsDelta] = React.useState("100");
  const [pointsReason, setPointsReason] = React.useState("");

  const ledgerQuery = useQuery({
    queryKey: ["crm", "loyalty-ledger", userId],
    queryFn: () => loyaltyApi.getLedger(userId, 1, 20),
    enabled: Boolean(userId),
  });

  const adjustPointsMutation = useMutation({
    mutationFn: () =>
      loyaltyApi.adjustPoints(userId, {
        pointsDelta: Number(pointsDelta) || 0,
        reason: pointsReason,
      }),
    onSuccess: (res) => {
      toast(
        `Đã điều chỉnh điểm. Số dư mới: ${formatNumber(res.newBalance)}`,
        "success",
      );
      setPointsReason("");
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["crm", "loyalty-ledger", userId],
      });
    },
    onError: (err) =>
      toast(err instanceof Error ? err.message : "Lỗi điều chỉnh điểm", "error"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="h-4 w-4 text-primary" aria-hidden="true" />
          Loyalty & Điểm thưởng ({formatNumber(pointsBalance)} điểm)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {canAdjustPoints && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const delta = Number(pointsDelta) || 0;
              if (!pointsReason.trim() || delta === 0) return;
              adjustPointsMutation.mutate();
            }}
            className="space-y-3 rounded-xl bg-surface-subtle p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Điều chỉnh điểm thưởng thủ công
              </span>
              {(Number(pointsDelta) || 0) !== 0 && (
                <span className="font-mono text-[11px] text-foreground-muted tabular-nums">
                  Dự kiến:{" "}
                  <span className="font-semibold text-foreground">
                    {formatNumber(
                      Math.max(0, pointsBalance + (Number(pointsDelta) || 0)),
                    )}
                  </span>{" "}
                  điểm
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Input
                type="number"
                value={pointsDelta}
                onChange={(e) => setPointsDelta(e.target.value)}
                placeholder="+100 hoặc -50"
                className="bg-surface font-mono text-xs"
              />
              <Input
                required
                value={pointsReason}
                onChange={(e) => setPointsReason(e.target.value)}
                placeholder="Lý do điều chỉnh bắt buộc..."
                className="bg-surface text-xs sm:col-span-2"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={
                !pointsReason.trim() ||
                (Number(pointsDelta) || 0) === 0 ||
                adjustPointsMutation.isPending
              }
            >
              {adjustPointsMutation.isPending
                ? "Đang xử lý..."
                : "Xác nhận điều chỉnh điểm"}
            </Button>
          </form>
        )}

        <div className="space-y-2">
          <div className="text-xs font-semibold text-foreground-muted">
            Lịch sử biến động điểm
          </div>
          {(ledgerQuery.data?.items ?? []).length === 0 ? (
            <div className="rounded-xl bg-surface-subtle/60 py-6 text-center text-xs text-foreground-subtle">
              Chưa có giao dịch điểm.
            </div>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {(ledgerQuery.data?.items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-foreground">
                      {item.description}
                    </div>
                    <div className="font-mono text-[11px] text-foreground-subtle">
                      {item.sourceType} · {formatDateTime(item.createdAt)}
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <div
                      className={
                        item.pointsDelta >= 0
                          ? "font-semibold text-success"
                          : "font-semibold text-danger"
                      }
                    >
                      {item.pointsDelta >= 0
                        ? `+${item.pointsDelta}`
                        : item.pointsDelta}
                    </div>
                    <div className="text-[11px] text-foreground-subtle">
                      Dư {item.balanceAfter}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
