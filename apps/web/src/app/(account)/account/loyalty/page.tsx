"use client";

import { useQuery } from "@tanstack/react-query";
import { Crown, Sparkle } from "@phosphor-icons/react";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateTime, formatNumber, formatVND } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  LoyaltyDashboardDto,
  LoyaltyTierConfigDto,
} from "@/features/account/types";

export default function LoyaltyPage() {
  const { user } = useSession();

  const loyaltyQuery = useQuery({
    queryKey: queryKeys.account.loyalty,
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<
        { data?: LoyaltyDashboardDto } & LoyaltyDashboardDto
      >("/api/v1/me/loyalty");
      return res?.data ?? res;
    },
  });

  const tiersQuery = useQuery({
    queryKey: ["loyalty", "tiers-config"],
    queryFn: async () => {
      const res = await api.get<
        | LoyaltyTierConfigDto[]
        | { items?: LoyaltyTierConfigDto[]; data?: LoyaltyTierConfigDto[] }
      >("/api/v1/loyalty/tiers-config");
      const raw = res;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.items)) return raw.items;
      if (Array.isArray(raw?.data)) return raw.data;
      return [] as LoyaltyTierConfigDto[];
    },
  });

  const loyalty = loyaltyQuery.data;
  const tiers = tiersQuery.data ?? [];
  const points = loyalty?.availablePoints ?? loyalty?.pointsBalance ?? 0;
  const tierName = loyalty?.tierName ?? loyalty?.currentTier ?? "Thành viên";
  const transactions =
    loyalty?.recentTransactions ?? loyalty?.transactions ?? [];

  return (
    <div className="space-y-6">
      {/* Loyalty Overview */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <Crown size={22} weight="fill" className="text-warning" />
            <div>
              <h1 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg">
                Hạng thành viên: {tierName}
              </h1>
              <p className="text-xs text-fg-muted">
                Hệ số tích điểm hiện tại:{" "}
                <span className="tabular-nums font-semibold text-fg">
                  ×{loyalty?.pointMultiplier ?? 1}
                </span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-fg-muted">Điểm khả dụng</p>
            <p className="tabular-nums text-2xl font-bold text-primary">
              {formatNumber(points)}
            </p>
          </div>
        </div>

        {loyaltyQuery.isLoading ? (
          <Skeleton className="mt-4 h-12 w-full" />
        ) : (
          <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-fg-muted">Chi tiêu tích lũy năm</p>
              <p className="tabular-nums mt-0.5 text-base font-bold text-fg">
                {formatVND(loyalty?.annualSpendMinor ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-xs text-fg-muted">Mục tiêu nâng hạng</p>
              <p className="mt-0.5 text-sm font-semibold text-fg">
                {loyalty?.nextTierName && loyalty?.spendToNextTierMinor != null ? (
                  <>
                    Còn{" "}
                    <span className="tabular-nums text-primary">
                      {formatVND(loyalty.spendToNextTierMinor)}
                    </span>{" "}
                    để lên hạng {loyalty.nextTierName}
                  </>
                ) : (
                  "Bạn đang ở hạng cao nhất"
                )}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Tier Rules Table */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Sparkle size={18} weight="bold" className="text-primary" />
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-fg">Quyền lợi các hạng</h2>
        </div>

        {tiersQuery.isLoading ? (
          <div className="mt-4 space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : tiers.length === 0 ? (
          <p className="py-5 text-sm text-fg-muted">
            Chưa có cấu hình hạng thành viên.
          </p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold text-fg-muted">
                  <th className="py-2.5 pr-4">Hạng</th>
                  <th className="py-2.5 pr-4">Chi tiêu tối thiểu</th>
                  <th className="py-2.5 pr-4">Nhân điểm</th>
                  <th className="py-2.5">Đặc quyền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tiers.map((tier) => (
                  <tr key={tier.tierName}>
                    <td className="py-3 pr-4 font-bold text-fg">
                      {tier.tierName}
                    </td>
                    <td className="tabular-nums py-3 pr-4 text-fg-muted">
                      {formatVND(tier.minAnnualSpendMinor)}
                    </td>
                    <td className="tabular-nums py-3 pr-4 font-semibold text-primary">
                      ×{tier.pointMultiplier}
                    </td>
                    <td className="py-3 text-xs text-fg-muted">
                      {tier.perks?.length
                        ? tier.perks.join(" · ")
                        : tier.description ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Points History */}
      <section className="rounded-2xl bg-surface p-5 sm:p-6">
        <h2 className="border-b border-border pb-3 text-base font-bold text-fg">
          Lịch sử điểm thưởng
        </h2>

        {transactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-fg-muted">
            Chưa có giao dịch tích hoặc đổi điểm nào.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {transactions.map((tx, idx) => {
              const delta = tx.pointsDelta ?? tx.points ?? 0;
              return (
                <li
                  key={tx.id ?? idx}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-fg">
                      {tx.description ?? tx.reason ?? "Giao dịch điểm"}
                    </p>
                    {tx.createdAt && (
                      <p className="text-xs text-fg-muted">
                        {formatDateTime(tx.createdAt)}
                      </p>
                    )}
                  </div>
                  <Badge tone={delta >= 0 ? "fresh" : "warning"}>
                    <span className="tabular-nums">
                      {delta >= 0 ? `+${delta}` : delta} điểm
                    </span>
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
