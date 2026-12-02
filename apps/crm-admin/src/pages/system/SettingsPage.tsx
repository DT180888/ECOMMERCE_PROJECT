import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/ui/page-header";
import {
  useThemeStore,
  type LayoutMode,
  type StylePreset,
  type ThemePreference,
} from "@/lib/theme";
import { toast } from "@/lib/toast";

export function SettingsPage() {
  const [storeName, setStoreName] = React.useState("E-Commerce Storefront VN");
  const [supportEmail, setSupportEmail] = React.useState(
    "support@crm-admin.vn",
  );
  const {
    preference,
    setTheme,
    layoutMode,
    setLayoutMode,
    stylePreset,
    setStylePreset,
  } = useThemeStore();
  const apiUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    "http://localhost:5152";

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast("Đã lưu cấu hình hệ thống");
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cấu hình hệ thống"
        description="Thiết lập thông tin cửa hàng và kiểm tra endpoint kết nối backend."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle>Thông tin vận hành chung</CardTitle>
            <CardDescription>
              Thông số đồng bộ toàn workspace crm-admin
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label
                htmlFor="cfg-store"
                className="mb-1 block text-xs font-medium"
              >
                Tên cửa hàng
              </label>
              <Input
                id="cfg-store"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="cfg-email"
                className="mb-1 block text-xs font-medium"
              >
                Email CSKH mặc định
              </label>
              <Input
                id="cfg-email"
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="cfg-theme"
                className="mb-1 block text-xs font-medium"
              >
                Giao diện hiển thị (Light / Dark)
              </label>
              <Select
                value={preference}
                onValueChange={(val) => {
                  const next = val as ThemePreference;
                  setTheme(next);
                  toast(`Đã chuyển chế độ giao diện: ${next}`);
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cfg-layout"
                  className="mb-1 block text-xs font-medium"
                >
                  Bố cục điều hướng
                </label>
                <Select
                  value={layoutMode}
                  onValueChange={(val) => {
                    const next = val as LayoutMode;
                    setLayoutMode(next);
                    toast(
                      `Đã chuyển bố cục: ${next === "sidebar" ? "Linear Sidebar" : "Top-Nav"}`,
                    );
                  }}
                >
                  <SelectTrigger id="cfg-layout" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="topnav">Top-Nav 2 tầng</SelectItem>
                    <SelectItem value="sidebar">Sidebar kiểu Linear</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label
                  htmlFor="cfg-style"
                  className="mb-1 block text-xs font-medium"
                >
                  Phong cách màu sắc
                </label>
                <Select
                  value={stylePreset}
                  onValueChange={(val) => {
                    const next = val as StylePreset;
                    setStylePreset(next);
                    toast(
                      `Đã chuyển bảng màu: ${next === "linear" ? "Linear Neutral" : "Micro SaaS"}`,
                    );
                  }}
                >
                  <SelectTrigger id="cfg-style" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="micro-saas">
                      Micro SaaS (Indigo / Emerald)
                    </SelectItem>
                    <SelectItem value="linear">Linear Neutral (Monochrome)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <div className="mb-1 text-xs font-medium text-foreground-muted">
                VITE_API_BASE_URL
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle px-3 py-2 font-mono text-xs text-foreground">
                {apiUrl}
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="cta">
                Lưu cấu hình
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
