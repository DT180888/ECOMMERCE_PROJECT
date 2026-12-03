import { useNavigate } from "react-router-dom";
import {
  Cube,
  Layout,
  Plus,
  ShoppingBag,
  SidebarSimple,
  SignOut,
  Tag,
  UserCircle,
} from "@phosphor-icons/react";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { useThemeStore } from "@/lib/theme";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "@/lib/toast";

export function QuickCreateMenu() {
  const navigate = useNavigate();
  const hasPermission = useAuthStore((s) => s.hasPermission);

  const canCreateOrder = hasPermission(PERMISSIONS.Orders.Create);
  const canCreateProduct = hasPermission(PERMISSIONS.Products.Create);
  const canCreatePromotion = hasPermission(PERMISSIONS.Promotions.Create);

  if (!canCreateOrder && !canCreateProduct && !canCreatePromotion) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="cta" size="md">
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          <span className="hidden sm:inline">Tạo mới</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-lg p-1.5">
        {canCreateOrder && (
          <DropdownMenuItem
            onSelect={() => navigate("/orders/list?create=1")}
            className="py-2"
          >
            <ShoppingBag className="h-4 w-4 text-primary" aria-hidden="true" />
            Tạo đơn hàng
          </DropdownMenuItem>
        )}
        {canCreateProduct && (
          <DropdownMenuItem
            onSelect={() => navigate("/catalog/products/new")}
            className="py-2"
          >
            <Cube className="h-4 w-4 text-primary" aria-hidden="true" />
            Thêm sản phẩm
          </DropdownMenuItem>
        )}
        {canCreatePromotion && (
          <DropdownMenuItem
            onSelect={() => navigate("/marketing/promotions?create=1")}
            className="py-2"
          >
            <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
            Tạo mã khuyến mãi
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function UserAccountMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="md"
          className="px-2.5"
          aria-label="Tài khoản quản trị"
        >
          <UserCircle className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="hidden md:inline max-w-[120px] truncate text-xs font-medium">
            {user?.name ?? "Admin"}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-lg p-1.5">
        <div className="px-2.5 py-2 border-b border-border-subtle">
          <div className="text-sm font-semibold text-foreground">
            {user?.name ?? "Quản trị viên"}
          </div>
          <div className="text-xs text-foreground-muted truncate">
            {user?.email ?? "admin@crm-admin.local"}
          </div>
        </div>
        <DropdownMenuItem
          onSelect={() => {
            void logout().then(() => {
              navigate("/login", { replace: true });
            });
          }}
          className="mt-1 py-2 text-danger focus:bg-danger-bg focus:text-danger"
        >
          <SignOut className="h-4 w-4" aria-hidden="true" />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Quick switcher on the Top Bar to toggle Layout (Top-Nav / Linear Sidebar)
 * and Color Style Preset (Micro SaaS / Linear Neutral).
 */
export function ShellModeSwitcher() {
  const { layoutMode, setLayoutMode, stylePreset, setStylePreset } =
    useThemeStore();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label="Chuyển đổi bố cục và giao diện"
          title="Chuyển bố cục & bảng màu"
        >
          {layoutMode === "sidebar" ? (
            <SidebarSimple className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Layout className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 rounded-lg space-y-3">
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-foreground-subtle">
            Bố cục điều hướng
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => {
                setLayoutMode("topnav");
                toast("Đã chuyển sang Top-Nav");
              }}
              className={cn(
                "rounded-sm px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                layoutMode === "topnav"
                  ? "bg-surface text-foreground border border-border"
                  : "text-foreground-muted hover:text-foreground",
              )}
            >
              Top-Nav
            </button>
            <button
              type="button"
              onClick={() => {
                setLayoutMode("sidebar");
                toast("Đã chuyển sang Linear Sidebar");
              }}
              className={cn(
                "rounded-sm px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                layoutMode === "sidebar"
                  ? "bg-surface text-foreground border border-border"
                  : "text-foreground-muted hover:text-foreground",
              )}
            >
              Sidebar
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-foreground-subtle">
            Phong cách màu sắc
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => {
                setStylePreset("micro-saas");
                toast("Bảng màu Micro SaaS");
              }}
              className={cn(
                "rounded-sm px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                stylePreset === "micro-saas"
                  ? "bg-surface text-foreground border border-border"
                  : "text-foreground-muted hover:text-foreground",
              )}
            >
              Micro SaaS
            </button>
            <button
              type="button"
              onClick={() => {
                setStylePreset("linear");
                toast("Bảng màu Linear Neutral");
              }}
              className={cn(
                "rounded-sm px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                stylePreset === "linear"
                  ? "bg-surface text-foreground border border-border"
                  : "text-foreground-muted hover:text-foreground",
              )}
            >
              Linear
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
