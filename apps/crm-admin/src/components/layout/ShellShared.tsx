import { useNavigate } from "react-router-dom";
import {
  GearSix,
  ImageSquare,
  Lifebuoy,
  Plus,
  SignOut,
  Swatches,
  Tag,
  UserCircle,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function QuickCreateMenu() {
  const navigate = useNavigate();
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const canCreateProduct = hasPermission(PERMISSIONS.Products.Create);
  const canCreatePromo = hasPermission(PERMISSIONS.Promotions.Create);
  const canCreateTicket =
    hasPermission(PERMISSIONS.Crm.ManageTickets) ||
    hasPermission(PERMISSIONS.Crm.ViewTickets);

  if (!canCreateProduct && !canCreatePromo && !canCreateTicket) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="cta" size="sm">
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          <span className="hidden sm:inline">Tạo mới</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Thao tác nhanh</DropdownMenuLabel>
        {canCreateProduct && (
          <DropdownMenuItem onClick={() => navigate("/catalog/products/new")}>
            <Swatches className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Thêm sản phẩm mới</span>
          </DropdownMenuItem>
        )}
        {canCreateTicket && (
          <DropdownMenuItem
            onClick={() => navigate("/orders/tickets?create=1")}
          >
            <Lifebuoy className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Tạo Ticket hỗ trợ</span>
          </DropdownMenuItem>
        )}
        {canCreatePromo && (
          <DropdownMenuItem
            onClick={() => navigate("/marketing/promotions?create=1")}
          >
            <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Chương trình khuyến mãi</span>
          </DropdownMenuItem>
        )}
        {canCreateProduct && (
          <DropdownMenuItem onClick={() => navigate("/marketing/banners/new")}>
            <ImageSquare className="h-4 w-4 text-info" aria-hidden="true" />
            <span>Thêm Banner / Hero</span>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function UserAccountMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const primaryName =
    user?.name?.trim() || user?.roles?.[0] || "Quản trị viên";
  const secondaryEmail =
    user?.email && user.email !== primaryName ? user.email : null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Tài khoản: ${primaryName}`}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-surface-subtle px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <UserCircle className="h-4 w-4 text-primary" weight="fill" aria-hidden="true" />
          <span className="hidden max-w-[120px] truncate sm:inline">
            {primaryName}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="truncate font-semibold text-foreground">
            {primaryName}
          </div>
          {secondaryEmail && (
            <div className="truncate font-normal text-foreground-subtle">
              {secondaryEmail}
            </div>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/system/settings")}>
          <GearSix className="h-4 w-4 text-foreground-muted" aria-hidden="true" />
          <span>Cấu hình giao diện</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            logout();
            navigate("/login", { replace: true });
          }}
          className="text-danger focus:text-danger"
        >
          <SignOut className="h-4 w-4" aria-hidden="true" />
          <span>Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
