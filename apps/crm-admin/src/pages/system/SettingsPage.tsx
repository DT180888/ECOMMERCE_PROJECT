import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PERMISSIONS } from "@/app/navigation";
import { useAuthStore } from "@/features/auth";
import { settingsApi, type StoreSettingsDto } from "@/features/system";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import {
  BRAND_ACCENT_PRESETS,
  useThemeStore,
  type ThemePreference,
} from "@/lib/theme";
import { cn } from "@/lib/cn";
import { toast } from "@/lib/toast";

const DEFAULT_PRIMARY_HEX = BRAND_ACCENT_PRESETS[0].hex;

const THEME_LABELS: Record<ThemePreference, string> = {
  light: "Sáng",
  dark: "Tối",
  system: "Theo hệ thống",
};

export function SettingsPage() {
  const queryClient = useQueryClient();
  const hasPermission = useAuthStore((s) => s.hasPermission);
  const canEditStoreSettings = hasPermission(PERMISSIONS.Settings.Edit);

  const {
    preference,
    setTheme,
    primaryColor,
    setPrimaryColor,
    sidebarCollapsed,
    setSidebarCollapsed,
  } = useThemeStore();

  const storeSettingsQuery = useQuery({
    queryKey: ["crm", "store-settings"],
    queryFn: () => settingsApi.get(),
  });

  const [storeForm, setStoreForm] = React.useState<StoreSettingsDto>({
    storeName: "",
    supportEmail: "",
    supportPhone: "",
    storeAddress: "",
    freeShippingThresholdMinor: 500000,
    pointValueMinor: 1000,
    maxRedeemPercent: 50,
  });

  React.useEffect(() => {
    if (storeSettingsQuery.data) {
      setStoreForm(storeSettingsQuery.data);
    }
  }, [storeSettingsQuery.data]);

  const saveStoreMutation = useMutation({
    mutationFn: () => settingsApi.update(storeForm),
    onSuccess: (updated) => {
      setStoreForm(updated);
      toast.success("Đã lưu cấu hình cửa hàng");
      void queryClient.invalidateQueries({ queryKey: ["crm", "store-settings"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Lưu cấu hình cửa hàng thất bại",
      );
    },
  });

  const activeHex = (primaryColor ?? DEFAULT_PRIMARY_HEX).toLowerCase();

  const apiUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    "http://localhost:5152";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cấu hình hệ thống"
        description="Tùy chỉnh giao diện làm việc cá nhân và kiểm tra thông tin kết nối hệ thống."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle>Giao diện làm việc</CardTitle>
            <CardDescription>
              Tùy chỉnh chế độ hiển thị, thanh điều hướng và màu nhấn thương
              hiệu. Thay đổi được lưu tự động trên trình duyệt này.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cfg-theme">Chế độ giao diện</Label>
              <Select
                value={preference}
                onValueChange={(val) => {
                  const next = val as ThemePreference;
                  setTheme(next);
                  toast.success(
                    `Đã chuyển chế độ giao diện: ${THEME_LABELS[next] ?? next}`,
                  );
                }}
              >
                <SelectTrigger id="cfg-theme" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Sáng (Light)</SelectItem>
                  <SelectItem value="dark">Tối (Dark)</SelectItem>
                  <SelectItem value="system">Theo hệ thống (System)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cfg-sidebar">Thanh điều hướng bên trái</Label>
              <Select
                value={sidebarCollapsed ? "collapsed" : "expanded"}
                onValueChange={(val) => {
                  const collapsed = val === "collapsed";
                  setSidebarCollapsed(collapsed);
                  toast.success(
                    collapsed
                      ? "Đã thu gọn thanh điều hướng"
                      : "Đã mở rộng thanh điều hướng",
                  );
                }}
              >
                <SelectTrigger id="cfg-sidebar" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="expanded">Mở rộng mặc định</SelectItem>
                  <SelectItem value="collapsed">Thu gọn (chỉ icon)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label id="cfg-accent-label">Màu nhấn thương hiệu</Label>
              {primaryColor && primaryColor !== DEFAULT_PRIMARY_HEX && (
                <button
                  type="button"
                  onClick={() => {
                    setPrimaryColor(null);
                    toast.success("Đã khôi phục màu nhấn mặc định");
                  }}
                  className="cursor-pointer rounded text-xs font-medium text-primary-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  Khôi phục mặc định
                </button>
              )}
            </div>
            <div
              role="group"
              aria-labelledby="cfg-accent-label"
              className="flex flex-wrap items-center gap-2"
            >
              {BRAND_ACCENT_PRESETS.map((preset) => {
                const active = activeHex === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setPrimaryColor(
                        preset.hex === DEFAULT_PRIMARY_HEX ? null : preset.hex,
                      );
                      toast.success(`Đã chọn màu nhấn: ${preset.label}`);
                    }}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      active
                        ? "bg-primary-soft font-semibold text-primary-ink ring-1 ring-primary/40"
                        : "bg-surface-subtle text-foreground-muted hover:bg-surface-hover hover:text-foreground",
                    )}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: preset.hex }}
                      aria-hidden="true"
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-foreground-subtle">
              Bảng màu đã kiểm định độ tương phản (WCAG AA) và tách biệt với màu
              cảnh báo trạng thái.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle>Cấu hình cửa hàng</CardTitle>
            <CardDescription>
              Thông tin liên hệ, ngưỡng miễn phí vận chuyển và quy đổi điểm
              Loyalty được lưu trực tiếp trong cơ sở dữ liệu.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {storeSettingsQuery.isLoading ? (
            <div className="py-4 text-xs text-foreground-subtle">
              Đang tải cấu hình cửa hàng...
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!canEditStoreSettings) return;
                saveStoreMutation.mutate();
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-store-name">Tên cửa hàng</Label>
                  <Input
                    id="cfg-store-name"
                    value={storeForm.storeName}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        storeName: e.target.value,
                      }))
                    }
                    disabled={!canEditStoreSettings}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-store-email">Email hỗ trợ</Label>
                  <Input
                    id="cfg-store-email"
                    type="email"
                    value={storeForm.supportEmail}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        supportEmail: e.target.value,
                      }))
                    }
                    disabled={!canEditStoreSettings}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-store-phone">Hotline hỗ trợ</Label>
                  <Input
                    id="cfg-store-phone"
                    value={storeForm.supportPhone}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        supportPhone: e.target.value,
                      }))
                    }
                    disabled={!canEditStoreSettings}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-store-address">Địa chỉ cửa hàng</Label>
                  <Input
                    id="cfg-store-address"
                    value={storeForm.storeAddress}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        storeAddress: e.target.value,
                      }))
                    }
                    disabled={!canEditStoreSettings}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-freeship">Ngưỡng Freeship (VNĐ)</Label>
                  <Input
                    id="cfg-freeship"
                    type="number"
                    min={0}
                    value={storeForm.freeShippingThresholdMinor}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        freeShippingThresholdMinor: Math.max(
                          0,
                          Number(e.target.value) || 0,
                        ),
                      }))
                    }
                    disabled={!canEditStoreSettings}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-point-value">
                    Giá trị quy đổi 1 điểm (VNĐ)
                  </Label>
                  <Input
                    id="cfg-point-value"
                    type="number"
                    min={1}
                    value={storeForm.pointValueMinor}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        pointValueMinor: Math.max(
                          1,
                          Number(e.target.value) || 1000,
                        ),
                      }))
                    }
                    disabled={!canEditStoreSettings}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="cfg-max-redeem">
                    % tối đa đơn hàng được trừ bằng điểm Loyalty
                  </Label>
                  <Input
                    id="cfg-max-redeem"
                    type="number"
                    min={1}
                    max={100}
                    value={storeForm.maxRedeemPercent}
                    onChange={(e) =>
                      setStoreForm((prev) => ({
                        ...prev,
                        maxRedeemPercent: Math.min(
                          100,
                          Math.max(1, Number(e.target.value) || 50),
                        ),
                      }))
                    }
                    disabled={!canEditStoreSettings}
                    className="font-mono"
                  />
                </div>
              </div>
              {canEditStoreSettings && (
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={saveStoreMutation.isPending}
                  >
                    {saveStoreMutation.isPending
                      ? "Đang lưu..."
                      : "Lưu cấu hình cửa hàng"}
                  </Button>
                </div>
              )}
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle>Thông tin kết nối hệ thống</CardTitle>
            <CardDescription>
              Thông số môi trường máy chủ đang kết nối (chỉ đọc).
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-surface-subtle p-3.5">
            <div className="text-xs font-medium text-foreground-subtle">
              Máy chủ API
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-foreground">
              {apiUrl}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
