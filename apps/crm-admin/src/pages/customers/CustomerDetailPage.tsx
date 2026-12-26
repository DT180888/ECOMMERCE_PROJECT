import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Crown,
  Envelope,
  LockOpen,
  LockSimple,
  MapPin,
  Phone,
  PushPin,
  ShoppingBag,
  Tag,
  Ticket,
  TrendUp,
  Wallet,
} from "@phosphor-icons/react";
import {
  customer360Api,
  CustomerActivitiesTab,
  CustomerLoyaltyCard,
  CustomerNotesCard,
  CustomerOrdersTab,
  CustomerTagsModal,
  loyaltyApi,
  usersApi,
} from "@/features/customers";
import { useAuthStore } from "@/features/auth";
import { PERMISSIONS } from "@/app/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { StickyPageBar } from "@/components/ui/page-header";
import { DetailPageSkeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/lib/toast";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

export function CustomerDetailPage() {
  const { customerId: userId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canAdjustPoints = hasPermission(PERMISSIONS.Crm.AdjustPoints);
  const canManageNotes = hasPermission(PERMISSIONS.Crm.ManageNotes);
  const canManageTags = hasPermission(PERMISSIONS.Crm.ManageTags);
  const canEditUsers = hasPermission(PERMISSIONS.Users.Edit);

  const [tagsModalOpen, setTagsModalOpen] = React.useState(false);
  const [addressModalOpen, setAddressModalOpen] = React.useState(false);
  const [lockModalOpen, setLockModalOpen] = React.useState(false);

  const lockMutation = useMutation({
    mutationFn: (nextLocked: boolean) =>
      usersApi.setLockStatus(userId!, nextLocked),
    onSuccess: (_data, nextLocked) => {
      toast(
        nextLocked
          ? "Đã khóa tài khoản khách hàng"
          : "Đã mở khóa tài khoản khách hàng",
        "success",
      );
      setLockModalOpen(false);
      void queryClient.invalidateQueries({
        queryKey: ["crm", "customer-360", userId],
      });
      void queryClient.invalidateQueries({ queryKey: ["crm", "users"] });
    },
    onError: (err) =>
      toast(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật trạng thái khóa tài khoản",
        "error",
      ),
  });

  const query = useQuery({
    queryKey: ["crm", "customer-360", userId],
    queryFn: () => customer360Api.get360(userId!),
    enabled: Boolean(userId),
  });

  const tiersQuery = useQuery({
    queryKey: ["crm", "loyalty-tiers"],
    queryFn: () => loyaltyApi.getTiersConfig(),
    staleTime: 60_000,
  });

  if (query.isLoading) {
    return <DetailPageSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <div className="space-y-4">
        <StickyPageBar
          onBack={() => navigate("/customers/list")}
          title="Không tìm thấy khách hàng"
        />
        <Card>
          <CardContent className="p-8 text-center text-sm text-foreground-subtle">
            Hồ sơ khách hàng không tồn tại hoặc đã bị xóa.
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = query.data;
  const {
    profile,
    metrics,
    loyalty,
    rfm,
    tags,
    recentOrders,
    addresses,
    availableVouchers,
    pinnedNotes,
    activities,
  } = data;

  const displayName =
    profile.fullName?.trim() || profile.email || "Khách hàng ẩn danh";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");

  const tierName = loyalty?.currentTier || "Standard";
  const tierConfig = (tiersQuery.data ?? []).find(
    (t) => t.tierName.toLowerCase() === tierName.toLowerCase(),
  );
  const tierColor = tierConfig?.colorHex || "#71717A";

  return (
    <div className="space-y-6">
      <StickyPageBar
        onBack={() => navigate("/customers/list")}
        title={displayName}
        badges={
          profile.isLocked ? (
            <Badge variant="danger" className="gap-1">
              <LockSimple className="h-3 w-3" />
              Đã khóa
            </Badge>
          ) : (
            <Badge variant="success">Đang hoạt động</Badge>
          )
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canManageTags && (
              <Button variant="outline" onClick={() => setTagsModalOpen(true)}>
                <Tag className="h-4 w-4" />
                Gắn nhãn
              </Button>
            )}
            {canEditUsers && (
              <Button
                variant="outline"
                className={profile.isLocked ? undefined : "text-danger hover:text-danger"}
                onClick={() => setLockModalOpen(true)}
              >
                {profile.isLocked ? (
                  <>
                    <LockOpen className="h-4 w-4" />
                    Mở khóa
                  </>
                ) : (
                  <>
                    <LockSimple className="h-4 w-4" />
                    Khóa tài khoản
                  </>
                )}
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-start justify-between rounded-xl bg-surface p-4 shadow-card">
              <div>
                <div className="text-xs font-medium text-foreground-subtle">
                  Tổng chi tiêu (CLV)
                </div>
                <div className="mt-1.5 text-xl font-bold tabular-nums text-foreground">
                  {formatCurrency(metrics.lifetimeSpendMinor)}
                </div>
                <div className="mt-1 text-xs text-foreground-subtle">
                  {formatNumber(metrics.completedOrderCount)} đơn hoàn tất
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary-ink">
                <Wallet className="h-5 w-5" weight="duotone" />
              </div>
            </div>

            <div className="flex items-start justify-between rounded-xl bg-surface p-4 shadow-card">
              <div>
                <div className="text-xs font-medium text-foreground-subtle">
                  Giá trị TB/đơn (AOV)
                </div>
                <div className="mt-1.5 text-xl font-bold tabular-nums text-foreground">
                  {formatCurrency(metrics.aovMinor)}
                </div>
                <div className="mt-1 text-xs text-foreground-subtle">
                  {metrics.lastOrderDate
                    ? `Đơn cuối: ${formatDate(metrics.lastOrderDate)}`
                    : "Chưa phát sinh đơn"}
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-bg text-success">
                <TrendUp className="h-5 w-5" weight="duotone" />
              </div>
            </div>

            <div className="flex items-start justify-between rounded-xl bg-surface p-4 shadow-card">
              <div>
                <div className="text-xs font-medium text-foreground-subtle">
                  Tổng số đơn hàng
                </div>
                <div className="mt-1.5 text-xl font-bold tabular-nums text-foreground">
                  {formatNumber(metrics.totalOrderCount)}
                </div>
                <div className="mt-1 text-xs text-foreground-subtle">
                  {formatNumber(metrics.cancelledOrderCount)} đơn đã hủy
                </div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info-bg text-info">
                <ShoppingBag className="h-5 w-5" weight="duotone" />
              </div>
            </div>
          </div>

          <Tabs defaultValue="orders" className="w-full">
            <TabsList>
              <TabsTrigger value="orders">
                Đơn hàng ({recentOrders.length})
              </TabsTrigger>
              <TabsTrigger value="loyalty">
                Điểm thưởng ({formatNumber(loyalty?.pointsBalance ?? 0)})
              </TabsTrigger>
              <TabsTrigger value="notes">Ghi chú nội bộ</TabsTrigger>
              <TabsTrigger value="activities">
                Hoạt động ({activities.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="mt-4">
              <CustomerOrdersTab orders={recentOrders} />
            </TabsContent>

            <TabsContent value="loyalty" className="mt-4 space-y-4">
              <CustomerLoyaltyCard
                userId={profile.userId}
                pointsBalance={loyalty?.pointsBalance ?? 0}
                canAdjustPoints={canAdjustPoints}
              />

              {availableVouchers.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Ticket className="h-4 w-4 text-primary-ink" />
                      Mã giảm giá khả dụng ({availableVouchers.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {availableVouchers.map((v) => (
                      <div
                        key={v.couponId}
                        className="flex items-center justify-between rounded-xl bg-surface-subtle p-3"
                      >
                        <div>
                          <div className="font-mono text-xs font-bold text-primary-ink">
                            {v.code}
                          </div>
                          <div className="text-xs text-foreground-muted">
                            {v.promotionName}
                          </div>
                        </div>
                        <Badge variant="primary">
                          {v.discountType === 1
                            ? `-${v.discountValue}%`
                            : `-${formatCurrency(v.discountValue)}`}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <CustomerNotesCard
                userId={profile.userId}
                canManageNotes={canManageNotes}
              />
            </TabsContent>

            <TabsContent value="activities" className="mt-4">
              <CustomerActivitiesTab activities={activities} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4 lg:col-span-4 lg:sticky lg:top-16 lg:self-start">
          <Card>
            <CardContent className="space-y-5 p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary-ink">
                  {initials || "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold text-foreground">
                    {displayName}
                  </h2>
                  <p className="text-xs text-foreground-subtle">
                    Tham gia {formatDate(profile.createdAt)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: `${tierColor}1A`,
                        color: tierColor,
                      }}
                    >
                      <Crown className="h-3 w-3" weight="fill" />
                      {tierName}
                    </span>
                    {rfm && (
                      <Badge variant="neutral">
                        RFM: {rfm.segmentKey} ({rfm.rScore}-{rfm.fScore}-
                        {rfm.mScore})
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl bg-surface-subtle p-3.5 text-sm">
                <div className="flex items-center justify-between gap-2 text-xs text-foreground-subtle">
                  <span>Mã khách hàng</span>
                  <span className="truncate font-mono text-foreground-muted">
                    {profile.userId}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-foreground-muted">
                  <Envelope className="h-4 w-4 shrink-0 text-foreground-subtle" />
                  <span className="truncate">{profile.email || "—"}</span>
                </div>
                <div className="flex items-center gap-2.5 text-foreground-muted">
                  <Phone className="h-4 w-4 shrink-0 text-foreground-subtle" />
                  <span className="font-mono text-xs">
                    {profile.phone || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-foreground-muted">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-foreground-subtle" />
                    <span>{addresses.length} địa chỉ giao hàng</span>
                  </div>
                  {addresses.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setAddressModalOpen(true)}
                      className="h-7 px-2 text-xs text-primary-ink"
                    >
                      Xem tất cả
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-foreground-subtle">
                    Nhãn khách hàng
                  </span>
                  {canManageTags && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setTagsModalOpen(true)}
                      className="h-7 px-2 text-xs text-primary-ink"
                    >
                      Chỉnh sửa
                    </Button>
                  )}
                </div>
                {tags.length === 0 ? (
                  <p className="text-xs text-foreground-subtle">
                    Chưa gắn nhãn phân loại nào.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {tags.map((t) => (
                      <span
                        key={t.tagId}
                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: `${t.colorHex}1F`,
                          color: t.colorHex,
                        }}
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {pinnedNotes.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-warning">
                    <PushPin className="h-3.5 w-3.5" weight="fill" />
                    Ghi chú đã ghim ({pinnedNotes.length})
                  </div>
                  <div className="space-y-2">
                    {pinnedNotes.map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl bg-warning-bg p-3 text-xs text-foreground"
                      >
                        <p className="whitespace-pre-wrap">{n.content}</p>
                        <div className="mt-1.5 text-[11px] text-foreground-subtle">
                          {n.authorName} • {formatDate(n.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <CustomerTagsModal
        open={tagsModalOpen}
        onOpenChange={setTagsModalOpen}
        userId={profile.userId}
        assignedTags={tags}
      />

      <Dialog open={addressModalOpen} onOpenChange={setAddressModalOpen}>
        <DialogContent
          title="Sổ địa chỉ khách hàng"
          description={`${addresses.length} địa chỉ đã lưu của ${displayName}`}
          className="max-w-lg"
        >
          <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
            {addresses.map((addr) => (
              <div
                key={addr.addressId}
                className="rounded-xl bg-surface-subtle p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {addr.recipientName}
                  </span>
                  {addr.isDefault && <Badge variant="primary">Mặc định</Badge>}
                </div>
                {addr.phone && (
                  <div className="mt-0.5 font-mono text-xs text-foreground-muted">
                    {addr.phone}
                  </div>
                )}
                <div className="mt-1 text-xs text-foreground-subtle">
                  {addr.fullAddress}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={lockModalOpen} onOpenChange={setLockModalOpen}>
        <DialogContent
          title={
            profile.isLocked
              ? "Xác nhận mở khóa tài khoản"
              : "Xác nhận khóa tài khoản"
          }
          description={
            profile.isLocked
              ? `Cho phép "${displayName}" đăng nhập và sử dụng hệ thống trở lại.`
              : `Tài khoản "${displayName}" sẽ bị chặn đăng nhập và thu hồi toàn bộ phiên hiện tại.`
          }
          className="max-w-md"
        >
          <div className="mt-4 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setLockModalOpen(false)}
              disabled={lockMutation.isPending}
            >
              Hủy
            </Button>
            <Button
              variant={profile.isLocked ? "primary" : "danger"}
              disabled={lockMutation.isPending}
              onClick={() => lockMutation.mutate(!profile.isLocked)}
            >
              {lockMutation.isPending
                ? "Đang xử lý..."
                : profile.isLocked
                  ? "Mở khóa tài khoản"
                  : "Xác nhận khóa"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
