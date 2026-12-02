import { Link } from "react-router-dom";
import { 
  User, 
  Package, 
  MapPin, 
  Shield, 
  LogOut, 
  ChevronRight, 
  Ticket, 
  Crown, 
  Sparkles, 
  MessageSquare,
  Gift,
  Coins
} from "lucide-react";
import { useMyProfile } from "@hooks/useUser";
import { useMyOrders } from "@hooks/useOrder";
import { useAddressList } from "@hooks/useAddress";
import { useLogout } from "@hooks/useAuth";
import { useMyLoyalty, useMyTickets } from "@hooks/useCrmPortal";
import { getOrderStatusConfig } from "@my-project/shared-utils";
import { Button, Skeleton } from "@my-project/ui";

const formatVND = (minor?: number | null) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    (minor ?? 0)
  );

const getTierBadgeConfig = (tier?: string) => {
  const t = (tier || "Standard").toLowerCase();
  switch (t) {
    case "diamond":
      return {
        label: "Hạng Kim Cương",
        icon: "💎",
        colorClass: "text-cyan-400 bg-cyan-400/10 border-cyan-400/30",
        barClass: "bg-cyan-400",
      };
    case "gold":
      return {
        label: "Hạng Vàng",
        icon: "🥇",
        colorClass: "text-amber-400 bg-amber-400/10 border-amber-400/30",
        barClass: "bg-amber-400",
      };
    case "silver":
      return {
        label: "Hạng Bạc",
        icon: "🥈",
        colorClass: "text-slate-300 bg-slate-300/10 border-slate-300/30",
        barClass: "bg-slate-300",
      };
    default:
      return {
        label: "Hạng Tiêu Chuẩn",
        icon: "⭐",
        colorClass: "text-amber-700 bg-amber-700/10 border-amber-700/30",
        barClass: "bg-amber-600",
      };
  }
};

export default function AccountDashboardPage() {
  const { data: profile, isLoading: isProfileLoading } = useMyProfile();
  const { data: ordersData, isLoading: isOrdersLoading } = useMyOrders({ page: 1, size: 1 });
  const { data: addressesData, isLoading: isAddressesLoading } = useAddressList({ page: 1, size: 5 });
  const { data: loyaltyData, isLoading: isLoyaltyLoading } = useMyLoyalty();
  const { data: ticketsData, isLoading: isTicketsLoading } = useMyTickets({ page: 1, pageSize: 3 });
  const logout = useLogout();

  const recentOrder = ordersData?.items?.[0] ?? null;
  const defaultAddress = addressesData?.items?.find((a) => a.isDefault) ?? addressesData?.items?.[0] ?? null;
  const displayName = profile?.fullName ?? profile?.email ?? "Thành viên";

  const loyaltyProfile = loyaltyData?.profile;
  const tierConfig = getTierBadgeConfig(loyaltyProfile?.currentTier);
  const activeTicketsCount =
    ticketsData?.items?.filter(
      (t) => t.status === "Open" || t.status === "InProgress" || t.status === "WaitingCustomer"
    ).length ?? 0;

  const isLoading = isProfileLoading || isOrdersLoading || isAddressesLoading;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Skeleton className="h-48 lg:col-span-1" />
          <Skeleton className="h-48 lg:col-span-2" />
          <Skeleton className="h-48 lg:col-span-1" />
          <Skeleton className="h-48 lg:col-span-1" />
          <Skeleton className="h-48 lg:col-span-1" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="responsive-h2 text-foreground tracking-tight">Trung tâm tài khoản</h1>
        <p className="text-muted text-sm mt-1">
          Quản lý thông tin cá nhân, theo dõi đơn hàng, tích điểm thành viên và gửi yêu cầu hỗ trợ
        </p>
      </div>

      {/* Grid Dashboard Widgets Container */}
      <section className="bg-background rounded-card p-6 md:p-8 shadow-neo-inset transition-all duration-300">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Widget 1: Hồ sơ cá nhân (1 cột) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-inner bg-background shadow-neo-inset text-primary">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display">
                    Hồ sơ cá nhân
                  </h2>
                  <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Thông tin tài khoản</p>
                </div>
              </div>
              
              <div className="pt-2 text-sm space-y-1 text-muted">
                <div className="font-bold text-foreground truncate">{displayName}</div>
                <div className="truncate text-xs">{profile?.email}</div>
                {profile?.phone && <div className="font-mono text-xs">{profile.phone}</div>}
              </div>
            </div>

            <div className="pt-6 mt-4 flex justify-end">
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-primary border-primary/20 hover:bg-primary/5">
                <Link to="profile?tab=info">
                  Chi tiết <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Widget 2: Khách Hàng Thân Thiết & Loyalty Tier (2 cột - CRM Context) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-inner bg-background shadow-neo-inset text-amber-500">
                    <Crown size={24} />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display flex items-center gap-2">
                      Khách hàng thân thiết
                      <Sparkles size={14} className="text-amber-500 animate-pulse" />
                    </h2>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Chương trình Loyalty & Hạng VIP</p>
                  </div>
                </div>

                {/* Badge Hạng Thành Viên */}
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shadow-neo-inset-sm flex items-center gap-1.5 ${tierConfig.colorClass}`}>
                  <span>{tierConfig.icon}</span>
                  <span>{loyaltyProfile?.currentTier || "Standard"}</span>
                </div>
              </div>

              {/* Thông tin Điểm & Tiến trình thăng hạng */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-inner shadow-neo-inset-sm flex items-center gap-3">
                  <div className="p-2.5 rounded-full bg-amber-500/10 text-amber-500">
                    <Coins size={20} />
                  </div>
                  <div>
                    <div className="text-[11px] text-muted font-bold uppercase tracking-wider">Điểm khả dụng</div>
                    <div className="text-2xl font-extrabold text-foreground font-mono">
                      {(loyaltyProfile?.pointsBalance ?? 0).toLocaleString()} <span className="text-xs font-normal text-muted">pts</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-inner shadow-neo-inset-sm flex flex-col justify-center space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted font-medium">
                      {loyaltyProfile?.nextTier ? `Lên hạng ${loyaltyProfile.nextTier}` : "Đã đạt hạng cao nhất"}
                    </span>
                    <span className="font-bold text-foreground font-mono">
                      {Math.round(
                        !loyaltyProfile?.nextTier && loyaltyProfile
                          ? 100
                          : (loyaltyProfile?.progressToNextTierPercent ?? 0)
                      )}%
                    </span>
                  </div>

                  {/* Thanh tiến trình */}
                  <div className="w-full h-2 rounded-full bg-muted/20 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${tierConfig.barClass}`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            !loyaltyProfile?.nextTier && loyaltyProfile
                              ? 100
                              : (loyaltyProfile?.progressToNextTierPercent ?? 0)
                          )
                        )}%`,
                      }}
                    />
                  </div>

                  {loyaltyProfile?.spendNeededForNextTierMinor ? (
                    <div className="text-[10px] text-muted truncate">
                      Chi tiêu thêm <strong className="text-foreground">{formatVND(loyaltyProfile.spendNeededForNextTierMinor)}</strong>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-2 flex items-center justify-between">
              <span className="text-[11px] text-muted font-medium flex items-center gap-1">
                <Gift size={13} className="text-accent" />
                Hệ số tích điểm: <strong className="text-foreground font-mono">x{loyaltyProfile?.tierMultiplier ?? 1.0}</strong>
              </span>
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-amber-500 border-amber-500/20 hover:bg-amber-500/5">
                <Link to="vouchers">
                  Đổi Voucher <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Widget 3: Đơn hàng gần nhất (2 cột) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-2">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-inner bg-background shadow-neo-inset text-success">
                  <Package size={24} />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display">
                    Đơn hàng gần đây
                  </h2>
                  <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Lịch sử mua sắm</p>
                </div>
              </div>

              {recentOrder ? (
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-inner shadow-neo-inset-sm">
                  <div>
                    <div className="text-xs text-muted mb-1">Mã đơn hàng</div>
                    <div className="font-mono font-bold text-primary">{recentOrder.orderNumber}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted mb-1">Tổng thanh toán</div>
                    <div className="font-extrabold text-foreground">{formatVND(recentOrder.totalMinor)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted mb-1">Trạng thái</div>
                    {(() => {
                      const statusConfig = getOrderStatusConfig(recentOrder.status);
                      return (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-neo-inset-sm ${statusConfig.colorClass}`}>
                          <span>{statusConfig.icon}</span>
                          <span>{statusConfig.label}</span>
                        </span>
                      );
                    })()}
                  </div>
                </div>
              ) : (
                <div className="pt-2 text-sm text-muted italic p-4 rounded-inner shadow-neo-inset-sm">
                  Bạn chưa có đơn đặt hàng nào.
                </div>
              )}
            </div>

            <div className="pt-6 mt-4 flex justify-end">
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-success border-success/20 hover:bg-success/5">
                <Link to="orders">
                  Xem tất cả <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Widget 4: Kho Voucher (1 cột) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-inner bg-background shadow-neo-inset text-accent">
                  <Ticket size={24} />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display">
                    Kho Voucher
                  </h2>
                  <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Mã giảm giá</p>
                </div>
              </div>

              <div className="pt-2 text-sm text-muted">
                Quản lý các mã giảm giá và ưu đãi đặc quyền bạn đã lưu.
              </div>
            </div>

            <div className="pt-6 mt-4 flex justify-end">
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-accent border-accent/20 hover:bg-accent/5">
                <Link to="vouchers">
                  Tới kho <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Widget 5: Trung Tâm Hỗ Trợ & Khiếu Nại RMA (1 cột - CRM Helpdesk) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-inner bg-background shadow-neo-inset text-indigo-500">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display">
                    Hỗ trợ & Đổi trả
                  </h2>
                  <p className="text-[10px] text-muted font-bold uppercase tracking-wider">CRM Helpdesk & RMA</p>
                </div>
              </div>

              <div className="pt-2 text-xs text-muted space-y-1">
                {activeTicketsCount > 0 ? (
                  <div className="p-3 rounded-inner bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-medium">
                    Bạn có <strong className="font-bold">{activeTicketsCount}</strong> yêu cầu đang được nhân viên xử lý.
                  </div>
                ) : (
                  <div className="text-muted">
                    Gửi yêu cầu đổi trả, bảo hành sản phẩm hoặc chat trực tiếp với đội ngũ CSKH.
                  </div>
                )}
              </div>
            </div>

            <div className="pt-6 mt-4 flex justify-end">
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-indigo-400 border-indigo-400/20 hover:bg-indigo-500/5">
                <Link to="tickets">
                  Quản lý <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Widget 6: Sổ địa chỉ (1 cột) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-inner bg-background shadow-neo-inset text-primary">
                  <MapPin size={24} />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display">
                    Sổ địa chỉ
                  </h2>
                  <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Địa chỉ giao hàng</p>
                </div>
              </div>

              {defaultAddress ? (
                <div className="pt-2 text-xs space-y-1.5 text-muted">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground text-sm">{defaultAddress.recipientName}</span>
                    {defaultAddress.isDefault && (
                      <span className="text-[9px] font-bold uppercase bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                        Mặc định
                      </span>
                    )}
                  </div>
                  <div className="font-mono">{defaultAddress.phone}</div>
                  <div className="truncate text-foreground/80">{defaultAddress.line1}, {defaultAddress.city}</div>
                </div>
              ) : (
                <div className="pt-2 text-sm text-muted italic">
                  Chưa thiết lập địa chỉ mặc định.
                </div>
              )}
            </div>

            <div className="pt-6 mt-4 flex justify-end">
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-primary border-primary/20 hover:bg-primary/5">
                <Link to="profile?tab=address">
                  Quản lý <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

          {/* Widget 7: Bảo mật & Đăng xuất (1 cột) */}
          <div className="bg-background rounded-card shadow-neo p-6 flex flex-col justify-between hover:shadow-neo-hover transition-all duration-300 group lg:col-span-1">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-inner bg-background shadow-neo-inset text-primary">
                  <Shield size={24} />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-foreground uppercase tracking-wider font-display">
                    Bảo mật
                  </h2>
                  <p className="text-[10px] text-muted font-bold uppercase tracking-wider">Thiết lập tài khoản</p>
                </div>
              </div>

              <div className="pt-2 text-sm text-muted">
                Đổi mật khẩu bảo mật và đăng xuất khỏi thiết bị của bạn.
              </div>
            </div>

            <div className="pt-6 mt-4 flex gap-2 justify-end">
              <Button 
                variant="outline"
                size="sm"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
                className="gap-2 text-xs uppercase tracking-wider text-error border-error/20 hover:bg-error/5"
              >
                <LogOut size={14} /> Thoát
              </Button>
              <Button asChild variant="outline" size="sm" className="gap-2 text-xs uppercase tracking-wider text-primary border-primary/20 hover:bg-primary/5">
                <Link to="profile?tab=info">
                  Bảo mật <ChevronRight size={14} />
                </Link>
              </Button>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
