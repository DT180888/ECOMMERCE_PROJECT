import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, EnvelopeSimple, Phone } from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import {
  customer360Api,
  CustomerLoyaltyCard,
  CustomerNotesTagsCard,
} from "@/features/customers";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StickyPageBar } from "@/components/ui/page-header";

export function CustomerDetailPage() {
  const { customerId: userId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canManageNotes = hasPermission(PERMISSIONS.Crm.ManageNotes);
  const canManageTags = hasPermission(PERMISSIONS.Crm.ManageTags);
  const canAdjustPoints = hasPermission(PERMISSIONS.Crm.AdjustPoints);

  const profileQuery = useQuery({
    queryKey: ["crm", "customer-360", userId],
    queryFn: () => customer360Api.get360(userId!),
    enabled: Boolean(userId),
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/customers/list");
    }
  };

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-9 w-48 animate-pulse rounded-md bg-surface-subtle" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-lg border border-border bg-surface lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
        </div>
      </div>
    );
  }

  const data = profileQuery.data;
  if (profileQuery.isError || !data) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại danh sách
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-sm text-danger">
            {profileQuery.error instanceof Error
              ? profileQuery.error.message
              : `Không tải được hồ sơ khách hàng ${userId}.`}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <StickyPageBar onBack={handleBack} title="Hồ sơ Customer 360°" />

      {/* 2-Column 360 Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2/3 */}
        <div className="space-y-6 lg:col-span-2">
          {/* Metrics & Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Tổng quan Customer 360°</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div className="text-xs text-foreground-subtle">
                    Tổng chi tiêu (CLV)
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                    {formatCurrency(data.metrics.lifetimeSpendMinor)}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div className="text-xs text-foreground-subtle">
                    Giá trị TB (AOV)
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                    {formatCurrency(data.metrics.aovMinor)}
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-surface-subtle p-3.5">
                  <div className="text-xs text-foreground-subtle">
                    Số đơn hoàn tất / Tổng
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums">
                    {data.metrics.completedOrderCount} /{" "}
                    {data.metrics.totalOrderCount}
                  </div>
                </div>
              </div>

              {data.activities.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-foreground-muted">
                    Hoạt động gần đây
                  </div>
                  <div className="space-y-2">
                    {data.activities.slice(0, 6).map((act) => (
                      <div
                        key={act.id}
                        className="rounded-md border border-border-subtle px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-foreground">
                            {act.title}
                          </span>
                          <span className="font-mono text-[11px] text-foreground-subtle">
                            {formatDateTime(act.createdAt)}
                          </span>
                        </div>
                        {act.description && (
                          <div className="mt-0.5 text-foreground-muted">
                            {act.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Orders with Cross-Linking */}
          <Card>
            <CardHeader>
              <CardTitle>
                Đơn hàng gần đây ({data.recentOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.recentOrders.length === 0 ? (
                <div className="text-xs text-foreground-subtle">
                  Khách chưa có đơn hàng nào.
                </div>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {data.recentOrders.map((o) => (
                    <Link
                      key={o.orderId}
                      to={`/orders/list/${o.orderId}`}
                      className="flex items-center justify-between gap-2 rounded-md border border-border px-3.5 py-2.5 text-xs transition-colors hover:border-border-strong hover:bg-surface-hover"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono font-semibold text-primary-ink">
                          {o.orderNumber}
                        </div>
                        <div className="text-foreground-subtle">
                          {o.itemCount} SP · {formatDate(o.createdAt)}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-mono font-medium text-foreground tabular-nums">
                          {formatCurrency(o.totalMinor)}
                        </div>
                        <Badge variant="neutral">{o.statusText}</Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Loyalty & Points */}
          <CustomerLoyaltyCard
            userId={userId!}
            pointsBalance={data.loyalty?.pointsBalance ?? 0}
            canAdjustPoints={canAdjustPoints}
          />
        </div>

        {/* Right 1/3 Sticky Sidebar */}
        <div className="order-first space-y-5 lg:order-none lg:sticky lg:top-[72px] lg:self-start lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:pr-1">
          {/* Customer Profile Card */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-ink"
                >
                  {(data.profile.fullName || data.profile.email || "K")
                    .trim()
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-base font-semibold text-foreground">
                    {data.profile.fullName || "Khách hàng"}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge variant="primary">
                      {data.loyalty?.currentTier ?? "Standard"}
                    </Badge>
                    {data.rfm && (
                      <Badge variant="neutral">
                        RFM: {data.rfm.segmentKey} ({data.rfm.rScore}-
                        {data.rfm.fScore}-{data.rfm.mScore})
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-1.5 border-t border-border-subtle pt-3 text-xs text-foreground-muted">
                <div className="flex items-center gap-2 min-w-0">
                  <EnvelopeSimple
                    className="h-3.5 w-3.5 shrink-0 text-foreground-subtle"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {data.profile.email ?? userId}
                  </span>
                </div>
                <div className="flex items-center gap-2 min-w-0">
                  <Phone
                    className="h-3.5 w-3.5 shrink-0 text-foreground-subtle"
                    aria-hidden="true"
                  />
                  <span className="font-mono tabular-nums">
                    {data.profile.phone ?? "Chưa có SĐT"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <CustomerNotesTagsCard
            userId={userId!}
            assignedTags={data.tags ?? []}
            pinnedNotes={data.pinnedNotes}
            canManageTags={canManageTags}
            canManageNotes={canManageNotes}
          >
            {data.addresses.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Sổ địa chỉ</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {data.addresses.map((addr) => (
                    <div
                      key={addr.addressId}
                      className="rounded-md border border-border-subtle p-2.5 text-foreground-muted"
                    >
                      <div className="font-medium text-foreground">
                        {addr.recipientName} ({addr.phone ?? "—"})
                      </div>
                      <div className="mt-0.5">{addr.fullAddress}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </CustomerNotesTagsCard>
        </div>
      </div>
    </div>
  );
}
