import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Medal } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  accountApi,
  getLoyaltyTierLabel,
  QueryErrorState,
} from "@/features/account";
import { cn } from "@/lib/cn";
import { formatDateTime, formatNumber, formatVND } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";

function getTierCardTheme(tierName: string): string {
  switch (tierName.trim().toLowerCase()) {
    case "diamond":
    case "kim cương":
      return "border-primary/25 bg-gradient-to-br from-primary-soft/85 via-primary-soft/35 to-surface";
    case "gold":
    case "vàng":
      return "border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-amber-50/35 to-surface";
    case "silver":
    case "bạc":
      return "border-slate-200 bg-gradient-to-br from-slate-100/85 via-slate-50/40 to-surface";
    default:
      return "border-border bg-gradient-to-br from-surface-subtle to-surface";
  }
}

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
    <>
      <h1 className="sr-only">Hạng thành viên & Điểm thưởng</h1>
      <div className="flex flex-col gap-4 sm:gap-6">

      {loyaltyQuery.isLoading ? (
        <Skeleton className="h-44 w-full rounded-none sm:rounded-lg" />
      ) : loyaltyQuery.isError ? (
        <div className="px-4 sm:px-0">
          <QueryErrorState
            title="Không thể tải thông tin hạng thành viên"
            onRetry={() => void loyaltyQuery.refetch()}
            isRetrying={loyaltyQuery.isFetching}
          />
        </div>
      ) : profile ? (
        <section
          className={cn(
            "rounded-none border-x-0 border-y p-4 sm:rounded-xl sm:border sm:p-6",
            getTierCardTheme(profile.currentTier)
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Medal className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground-muted">
                  Hạng hiện tại
                </span>
                <Badge variant="primary">
                  {getLoyaltyTierLabel(profile.currentTier)}
                </Badge>
              </div>
              <p className="price-text text-3xl font-bold tracking-tight text-foreground">
                {formatNumber(profile.pointsBalance)} điểm
              </p>
              <p className="price-text text-xs text-foreground-muted">
                Tổng điểm đã tích lũy:{" "}
                <span className="font-medium text-foreground">
                  {formatNumber(profile.lifetimePointsEarned)}
                </span>{" "}
                · Hệ số tích điểm: ×{profile.tierMultiplier}
              </p>
            </div>

            <div className="rounded-lg border border-border-subtle bg-surface/85 px-4 py-3 text-right">
              <p className="text-xs text-foreground-muted">Chi tiêu năm nay</p>
              <p className="price-text mt-0.5 text-base font-bold text-foreground">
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
                      {getLoyaltyTierLabel(profile.nextTier)}
                    </span>
                  </span>
                  <span className="price-text font-medium text-foreground">
                    Cần thêm {formatVND(profile.spendNeededForNextTierMinor)} (
                    {progressPercent}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Tiến trình lên hạng ${getLoyaltyTierLabel(profile.nextTier)}`}
                  className="h-2.5 w-full overflow-hidden rounded-full bg-surface/90 ring-1 ring-border-subtle"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="text-xs font-medium text-success">
                Bạn đang ở hạng thành viên cao nhất (
                {getLoyaltyTierLabel(profile.currentTier)}).
              </p>
            )}
          </div>
        </section>
      ) : null}

      <section className="space-y-4 px-4 sm:px-0">
        <h2 className="text-base font-bold tracking-tight text-foreground sm:text-lg">
          Hệ thống 4 hạng thành viên
        </h2>
        {tiersQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-44 rounded-lg" />
            <Skeleton className="h-44 rounded-lg" />
            <Skeleton className="h-44 rounded-lg" />
            <Skeleton className="h-44 rounded-lg" />
          </div>
        ) : tiersQuery.isError ? (
          <QueryErrorState
            title="Không thể tải cấu hình hạng thành viên"
            onRetry={() => void tiersQuery.refetch()}
            isRetrying={tiersQuery.isFetching}
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {tiers.map((tier, idx) => {
              const isCurrent = idx === currentTierIndex;
              const isUnlocked =
                currentTierIndex >= 0 && idx <= currentTierIndex;

              return (
                <div
                  key={tier.tierName}
                  className={cn(
                    "rounded-lg border p-4 transition-colors",
                    isCurrent
                      ? "border-primary/40 bg-surface ring-2 ring-primary shadow-card"
                      : "border-border bg-surface shadow-card"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: tier.colorHex }}
                      />
                      <h3 className="text-base font-bold text-foreground">
                        {getLoyaltyTierLabel(tier.tierName)}
                      </h3>
                    </div>
                    {isCurrent ? (
                      <Badge variant="primary">Đang đạt</Badge>
                    ) : isUnlocked ? (
                      <Badge variant="success">Đã đạt</Badge>
                    ) : (
                      <Badge variant="neutral" className="price-text">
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
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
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

      <section className="space-y-4 rounded-none border-x-0 border-y border-border bg-surface p-4 shadow-card sm:rounded-lg sm:border sm:p-6">
        <h2 className="border-b border-border pb-3 text-base font-bold tracking-tight text-foreground sm:text-lg">
          Lịch sử điểm thưởng gần đây
        </h2>

        {loyaltyQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-12 w-full rounded-md" />
          </div>
        ) : loyaltyQuery.isError ? (
          <QueryErrorState
            title="Không thể tải lịch sử điểm thưởng"
            onRetry={() => void loyaltyQuery.refetch()}
            isRetrying={loyaltyQuery.isFetching}
          />
        ) : ledger.length === 0 ? (
          <EmptyState
            icon={<Medal className="h-5 w-5" />}
            title="Chưa có biến động điểm"
            description="Điểm thưởng sẽ tự động cộng sau khi đơn hàng của bạn hoàn tất."
          />
        ) : (
          <>
            {/* Mobile stacked rows (<640px) */}
            <div className="divide-y divide-border-subtle sm:hidden">
              {ledger.map((item) => {
                const isPositive = item.pointsDelta >= 0;
                return (
                  <div key={item.id} className="space-y-1 py-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-foreground">
                        {item.description}
                      </p>
                      <span
                        className={cn(
                          "price-text shrink-0 font-bold",
                          isPositive ? "text-success" : "text-danger"
                        )}
                      >
                        {isPositive ? "+" : ""}
                        {formatNumber(item.pointsDelta)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-foreground-muted">
                      <span className="price-text">
                        {formatDateTime(item.createdAt)}
                      </span>
                      <span className="price-text">
                        Số dư: {formatNumber(item.balanceAfter)}
                      </span>
                    </div>
                    {item.orderId && (
                      <Link
                        to={`/account/orders/${item.orderId}`}
                        className="price-text inline-block text-xs font-medium text-primary underline underline-offset-2"
                      >
                        Xem đơn #{item.orderId}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop flat table (>=640px) */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-foreground-muted">
                    <th className="py-2.5 pr-4 font-medium">Thời gian</th>
                    <th className="py-2.5 pr-4 font-medium">Nội dung</th>
                    <th className="py-2.5 pr-4 text-right font-medium">
                      Thay đổi
                    </th>
                    <th className="py-2.5 text-right font-medium">Số dư sau</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {ledger.map((item) => {
                    const isPositive = item.pointsDelta >= 0;
                    return (
                      <tr key={item.id}>
                        <td className="price-text whitespace-nowrap py-3 pr-4 text-xs text-foreground-muted">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className="py-3 pr-4 text-foreground">
                          <p>{item.description}</p>
                          {item.orderId && (
                            <Link
                              to={`/account/orders/${item.orderId}`}
                              className="price-text rounded-sm text-xs font-medium text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              Xem đơn #{item.orderId}
                            </Link>
                          )}
                        </td>
                        <td
                          className={cn(
                            "price-text whitespace-nowrap py-3 pr-4 text-right font-bold",
                            isPositive ? "text-success" : "text-danger"
                          )}
                        >
                          {isPositive ? "+" : ""}
                          {formatNumber(item.pointsDelta)}
                        </td>
                        <td className="price-text whitespace-nowrap py-3 text-right text-foreground-muted">
                          {formatNumber(item.balanceAfter)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
      </div>
    </>
  );
}
