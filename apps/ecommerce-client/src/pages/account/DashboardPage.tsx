import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowCounterClockwise,
  ArrowRight,
  CaretRight,
  ChatCenteredText,
  CheckCircle,
  Clock,
  Heart,
  Medal,
  Package,
  SignOut,
  Ticket,
  Truck,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  accountApi,
  ConfirmActionDialog,
  getLoyaltyTierLabel,
} from "@/features/account";
import { useAuthStore } from "@/features/auth/store";
import { useWishlistStore } from "@/features/wishlist/store";
import { formatNumber } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { toast } from "@/lib/toast";

const ORDER_QUICK_SHORTCUTS = [
  { label: "Chờ xác nhận", to: "/account/orders?tab=pending", icon: Clock },
  { label: "Đang xử lý", to: "/account/orders?tab=processing", icon: Package },
  { label: "Đang giao", to: "/account/orders?tab=shipping", icon: Truck },
  { label: "Hoàn tất", to: "/account/orders?tab=completed", icon: CheckCircle },
  { label: "Đã hủy", to: "/account/orders?tab=cancelled", icon: ArrowCounterClockwise },
] as const;

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loyaltyQuery = useQuery({
    queryKey: queryKeys.account.loyalty,
    queryFn: accountApi.getLoyalty,
  });

  const vouchersQuery = useQuery({
    queryKey: queryKeys.promotions.myVouchers,
    queryFn: accountApi.getVouchers,
  });

  const userInitials = useMemo(() => {
    const name = user?.displayName?.trim();
    if (!name) return "U";
    const parts = name.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [user?.displayName]);

  const availableVouchersCount = useMemo(() => {
    const items = vouchersQuery.data ?? [];
    const now = Date.now();
    return items.filter((v) => {
      if (v.isRedeemed) return false;
      const endsAt = v.promotion?.endsAt;
      if (!endsAt) return true;
      const parsed = Date.parse(endsAt);
      return Number.isNaN(parsed) || parsed >= now;
    }).length;
  }, [vouchersQuery.data]);

  const loyaltyProfile = loyaltyQuery.data?.profile;

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      setLogoutConfirmOpen(false);
      toast.info("Đã đăng xuất khỏi tài khoản.");
      navigate("/");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const hubCards = [
    {
      title: "Ví Voucher",
      description: "Quản lý và sao chép nhanh các mã ưu đãi đã sưu tầm.",
      to: "/account/vouchers",
      icon: Ticket,
      meta: vouchersQuery.isLoading
        ? null
        : !vouchersQuery.isError
          ? `${formatNumber(availableVouchersCount)} mã khả dụng`
          : "Xem ví ưu đãi",
    },
    {
      title: "Hạng & Điểm thưởng",
      description: "Kiểm tra quyền lợi thành viên, tiến độ nâng hạng và lịch sử điểm.",
      to: "/account/loyalty",
      icon: Medal,
      meta: loyaltyQuery.isLoading
        ? null
        : !loyaltyQuery.isError
          ? `${formatNumber(loyaltyProfile?.pointsBalance ?? 0)} điểm · Hạng ${getLoyaltyTierLabel(loyaltyProfile?.currentTier)}`
          : "Xem quyền lợi hạng",
    },
    {
      title: "Hỗ trợ & Đổi trả (RMA)",
      description: "Gửi yêu cầu hỗ trợ, đổi trả hoàn tiền và trò chuyện với CSKH.",
      to: "/account/tickets",
      icon: ChatCenteredText,
      meta: "Trung tâm CSKH",
    },
    {
      title: "Sản phẩm yêu thích",
      description: "Danh sách sản phẩm bạn đã lưu để theo dõi giá và mua nhanh.",
      to: "/account/wishlist",
      icon: Heart,
      meta: `${formatNumber(wishlistCount)} sản phẩm đang lưu`,
    },
  ] as const;

  return (
    <>
      <h1 className="sr-only">Tài khoản của tôi</h1>
      <div className="flex flex-col gap-3 sm:gap-5">
        {/* 1. Profile & Membership Header (directly on page background) */}
        <section className="flex flex-wrap items-center justify-between gap-4 px-4 pt-4 pb-1 sm:px-0 sm:py-1">
          <div className="flex min-w-0 items-center gap-4">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-surface text-lg font-bold text-primary ring-1 ring-border shadow-card"
            >
              {userInitials}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  {user?.displayName || "Khách hàng"}
                </p>
                {loyaltyQuery.isLoading ? (
                  <Skeleton className="h-5 w-20 rounded-pill" />
                ) : !loyaltyQuery.isError ? (
                  <Badge variant="primary">
                    Hạng {getLoyaltyTierLabel(loyaltyProfile?.currentTier)}
                  </Badge>
                ) : null}
              </div>
              <p className="truncate text-xs text-foreground-muted sm:text-sm">
                {user?.email}
                {!loyaltyQuery.isLoading && !loyaltyQuery.isError && (
                  <span className="price-text">
                    {" · "}
                    <strong className="font-semibold text-foreground">
                      {formatNumber(loyaltyProfile?.pointsBalance ?? 0)} điểm
                    </strong>
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild className="bg-surface shadow-card">
              <Link to="/account/profile">Hồ sơ & Địa chỉ</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={isLoggingOut}
              onClick={() => setLogoutConfirmOpen(true)}
              className="text-foreground-muted hover:bg-danger-bg hover:text-danger"
            >
              <SignOut className="h-4 w-4" aria-hidden="true" />
              Đăng xuất
            </Button>
          </div>
        </section>

        {/* 2. Shopee-style Order Lifecycle Quick Strip */}
        <section className="rounded-none border-x-0 border-y border-border bg-surface p-4 shadow-card sm:rounded-lg sm:border sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold tracking-tight text-foreground sm:text-base">
              Đơn mua của tôi
            </h2>
            <Link
              to="/account/orders"
              className="inline-flex items-center gap-1 rounded-sm text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Xem lịch sử mua hàng</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-1 sm:gap-2.5">
            {ORDER_QUICK_SHORTCUTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex flex-col items-center justify-start gap-1.5 rounded-lg px-1 py-2 text-center transition-colors hover:bg-primary-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-2 sm:px-3 sm:py-3"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft/70 text-primary transition-transform group-hover:scale-105 sm:h-10 sm:w-10">
                    <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-medium leading-tight text-foreground sm:text-xs">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Account Utility Menu List (Single flat surface, zero stacked boxes) */}
        <section
          aria-label="Danh mục tiện ích tài khoản"
          className="overflow-hidden rounded-none border-x-0 border-y border-border bg-surface shadow-card sm:rounded-lg sm:border"
        >
          <div className="divide-y divide-border-subtle">
            {hubCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6 sm:py-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft/70 text-primary">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold tracking-tight text-foreground group-hover:text-primary sm:text-[15px]">
                        {card.title}
                      </h2>
                      <p className="truncate text-xs text-foreground-muted">
                        {card.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {card.meta === null ? (
                      <Skeleton className="h-4 w-20 rounded" />
                    ) : (
                      <span className="price-text hidden text-xs font-semibold text-primary sm:inline">
                        {card.meta}
                      </span>
                    )}
                    <CaretRight
                      className="h-4 w-4 shrink-0 text-foreground-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <ConfirmActionDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title="Đăng xuất khỏi tài khoản?"
        description="Bạn sẽ cần đăng nhập lại để xem đơn hàng, ví voucher và điểm thưởng thành viên."
        confirmLabel="Đăng xuất"
        variant="danger"
        isPending={isLoggingOut}
        onConfirm={() => void handleConfirmLogout()}
      />
    </>
  );
}
