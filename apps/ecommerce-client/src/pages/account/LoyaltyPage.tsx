import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Medal } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { accountApi } from "@/features/account";
import { cn } from "@/lib/cn";
import { formatDateTime, formatNumber, formatVND } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";

export default function LoyaltyPage() {
  const loyaltyQuery = useQuery({
    queryKey: queryKeys.account.loyalty,
    queryFn: accountApi.getLoyalty,
  });

  const tiersQuery = useQuery({
    queryKey: queryKeys.account.tiersConfig,
    queryFn: accountApi.getTiersConfig,
  });

  const profile = loyaltyQuery.data?.profile;
  const ledger = loyaltyQuery.data?.recentLedger ?? [];
  const tiers = tiersQuery.data ?? [];

  const currentTierIndex = tiers.findIndex(
    (t) =>
      t.tierName.toLowerCase() === (profile?.currentTier ?? "").toLowerCase()
  );

  const progressPercent = Math.min(
    100,
    Math.max(0, profile?.progressToNextTierPercent ?? 0)
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Hạng thành viên & Điểm thưởng
        </h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Tích lũy điểm trên mỗi đơn hàng và mở khóa đặc quyền theo hạng.
        </p>
      </div>

      {loyaltyQuery.isLoading ? (
        <Skeleton className="h-44 w-full rounded-xl" />
      ) : profile ? (
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Medal className="h-5 w-5 text-foreground" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground-muted">
                  Hạng hiện tại
                </span>
                <Badge variant="primary">{profile.currentTier}</Badge>
              </div>
              <p className="text-3xl font-semibold tracking-tight text-foreground price-text">
                {formatNumber(profile.pointsBalance)} điểm
              </p>
              <p className="text-xs text-foreground-muted">
                Tổng điểm đã tích lũy:{" "}
                <span className="font-medium text-foreground price-text">
                  {formatNumber(profile.lifetimePointsEarned)}
                </span>{" "}
                · Hệ số tích điểm: ×{profile.tierMultiplier}
              </p>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface-subtle px-4 py-3 text-right">
              <p className="text-xs text-foreground-muted">Chi tiêu năm nay</p>
              <p className="mt-0.5 text-base font-semibold text-foreground price-text">
                {formatVND(profile.annualSpendMinor)}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {profile.nextTier ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-foreground-muted">
                    Tiến trình lên hạng{" "}
                    <span className="font-semibold text-foreground">
                      {profile.nextTier}
                    </span>
                  </span>
                  <span className="font-medium text-foreground price-text">
                    Cần thêm {formatVND(profile.spendNeededForNextTierMinor)} (
                    {progressPercent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs font-medium text-success">
                Bạn đang ở hạng thành viên cao nhất ({profile.currentTier}).
              </p>
            )}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Hệ thống 4 hạng thành viên
        </h2>
        {tiersQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-44 rounded-xl" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {tiers.map((tier, idx) => {
              const isCurrent = idx === currentTierIndex;
              const isUnlocked =
                currentTierIndex >= 0 && idx <= currentTierIndex;

              return (
                <div
                  key={tier.tierName}
                  className={cn(
                    "rounded-xl border bg-surface p-5 transition-colors",
                    isCurrent
                      ? "border-primary ring-1 ring-primary"
                      : "border-border"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: tier.colorHex }}
                      />
                      <h3 className="text-base font-semibold text-foreground">
                        {tier.tierName}
                      </h3>
                    </div>
                    {isCurrent ? (
                      <Badge variant="primary">Hạng hiện tại</Badge>
                    ) : isUnlocked ? (
                      <Badge variant="success">Đã đạt</Badge>
                    ) : (
                      <Badge variant="neutral">
                        Từ {formatVND(tier.minAnnualSpendMinor)}
                      </Badge>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-foreground-muted">
                    {tier.description}
                  </p>

                  <ul className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2 text-xs text-foreground"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground-muted"
                          weight="bold"
                          aria-hidden="true"
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Lịch sử điểm thưởng gần đây
        </h2>

        <div className="mt-4">
          {loyaltyQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : ledger.length === 0 ? (
            <EmptyState
              icon={<Medal className="h-5 w-5" />}
              title="Chưa có biến động điểm"
              description="Điểm thưởng sẽ tự động cộng sau khi đơn hàng của bạn hoàn tất."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-foreground-muted">
                    <th className="py-2.5 pr-4 font-medium">Thời gian</th>
                    <th className="py-2.5 pr-4 font-medium">Nội dung</th>
                    <th className="py-2.5 pr-4 font-medium text-right">
                      Thay đổi
                    </th>
                    <th className="py-2.5 font-medium text-right">Số dư sau</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {ledger.map((item) => {
                    const isPositive = item.pointsDelta >= 0;
                    return (
                      <tr key={item.id}>
                        <td className="py-3 pr-4 text-xs text-foreground-muted whitespace-nowrap">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className="py-3 pr-4 text-foreground">
                          <p>{item.description}</p>
                          {item.orderId && (
                            <Link
                              to={`/account/orders/${item.orderId}`}
                              className="text-xs text-foreground-muted underline underline-offset-2 hover:text-foreground"
                            >
                              Xem đơn #{item.orderId}
                            </Link>
                          )}
                        </td>
                        <td
                          className={cn(
                            "py-3 pr-4 text-right font-semibold price-text whitespace-nowrap",
                            isPositive ? "text-success" : "text-danger"
                          )}
                        >
                          {isPositive ? "+" : ""}
                          {formatNumber(item.pointsDelta)}
                        </td>
                        <td className="py-3 text-right text-foreground-muted price-text whitespace-nowrap">
                          {formatNumber(item.balanceAfter)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
