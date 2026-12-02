# Spec: CRM Admin Dual Layout (`Top-Nav` ↔ `Linear Sidebar`) & Style Preset Switcher

## Problem Statement

Hiện tại `apps/crm-admin` chỉ hỗ trợ một bố cục duy nhất là thanh điều hướng ngang 2 tầng (`TopNavShell`) với bảng màu Micro SaaS (nền tím lavender `#f5f3ff` / navy `#090b16`, Indigo `#6366f1`, Emerald CTA `#059669`). Người dùng vận hành quen workspace kiểu Linear (Sidebar trái phân nhóm phẳng có thể thu gọn, bảng màu trung tính lạnh sắc nét) chưa có lựa chọn chuyển đổi bố cục hoặc phong cách hiển thị ngay trong ứng dụng.

## Solution

Xây dựng cơ chế **Dual Layout + Style Preset Switcher** giữ nguyên toàn bộ 15 trang nghiệp vụ bên trong `<Outlet />` và tuân thủ tuyệt đối 100% Solid Semantic Tokens:

1. **Tách độc lập 2 chiều tùy chỉnh:**
   - `layoutMode`: `"topnav"` (Top-Nav 2 tầng hiện tại) | `"sidebar"` (Linear Sidebar trái thu gọn `240px` ↔ `64px`).
   - `stylePreset`: `"micro-saas"` (bảng màu hiện tại) | `"linear"` (bảng màu trung tính lạnh Light `#fafafa` / Dark `#09090b`, accent `#5e6ad2`, CTA `#18181b`/`#f4f4f5`).
2. **Lưu trữ client-side (`localStorage`):** Mở rộng store theme hiện tại (`crm_admin_layout`, `crm_admin_style`, `crm_admin_sidebar_collapsed`), không thay đổi backend `ECommerce_BE`.
3. **Chống giật khung (Zero Layout Shift theo ADR-0004):** Giữ thanh Header đỉnh `h-14` cố định vị trí Logo (trái) và cụm công cụ hệ thống (phải: `CommandSearch`, `ShellModeSwitcher`, `ThemeToggle`, `QuickCreate`, `UserAccount`), chỉ thay vùng giữa (Menu ngang ở `topnav` hoặc Breadcrumb ở `sidebar`) và vùng dưới Header.
4. **Bảo toàn state trang khi chuyển đổi:** Dùng một `AppShell` bọc quanh một `<Outlet />` cố định duy nhất để giữ nguyên URL, bộ lọc và Drawer đang mở.

## User Stories

1. As an admin operator, I want to switch between Top-Nav and Linear Sidebar layouts directly from the top bar, so that I can pick the navigation ergonomics that best suit my screen and workflow.
2. As an admin operator, I want to switch between Micro SaaS and Linear Neutral color presets independently from the layout mode, so that I can work in a monochrome neutral palette even with Top-Nav or keep brand colors with Sidebar.
3. As a power user on a 1280px–1440px laptop, I want to collapse the Linear Sidebar into a 64px icon-only rail, so that wide data tables (Orders, SKUs, Reports) keep maximum horizontal breathing room.
4. As a mobile/tablet operator (`< 1024px`), I want the Sidebar layout to open via a left slide-over drawer, so that navigation remains accessible on narrow viewports.
5. As an admin user, I want my layout, style preset, and sidebar collapse preferences persisted in `localStorage` and synced with the System Settings page, so that my workspace stays consistent across reloads.
6. As a restricted staff member, I want both Top-Nav and Linear Sidebar to enforce the exact same `PERMISSIONS.*` RBAC filtering, so that unauthorized modules and quick-create actions stay hidden in every layout.

## Implementation Decisions

- **State & Persistence (`useThemeStore`):**
  - Bổ sung `layoutMode: "topnav" | "sidebar"`, `stylePreset: "micro-saas" | "linear"`, `sidebarCollapsed: boolean`, cùng các action `setLayoutMode`, `setStylePreset`, `toggleSidebarCollapsed`.
  - Đồng bộ thuộc tính `data-style="micro-saas" | "linear"` trên `document.documentElement` ngay lúc khởi tạo module (tránh FOUC) và mỗi khi đổi preset.
- **Solid Semantic Tokens (`index.css`):**
  - Định nghĩa `[data-style="linear"][data-theme="light"]` và `[data-style="linear"][data-theme="dark"]` ghi đè các biến `--color-*` đang có mà không thêm opacity modifier hoặc backdrop blur/glassmorphism (ưu tiên rule dự án hơn gợi ý glassmorphism).
- **Seam Kiến trúc (`AppShell` + `ShellShared`):**
  - Rút trích `useShellNavigation()`, `QuickCreateMenu`, `UserAccountMenu`, `ShellModeSwitcher` thành shared module để cả `TopNavShell` và `SidebarShell` dùng chung 100% logic RBAC và `Ctrl+K`.
  - `AppShell` render `<Outlet />` tại một vị trí ổn định trong DOM tree; trong `sidebar` mode hiển thị Breadcrumb động (`Module > Sub-tab`) ở vùng giữa Header và nhóm các Module mở phẳng ở Sidebar trái.
- **Settings Synchronization:**
  - `SettingsPage` thêm 2 select control cho `layoutMode` và `stylePreset`, đọc/ghi trực tiếp vào cùng store với `ShellModeSwitcher` trên Top Bar.

## Testing Decisions

- Kiểm tra external behavior ở cấp ứng dụng:
  - Chuyển đổi tất cả 4 tổ hợp (`topnav`/`sidebar` × `micro-saas`/`linear`) kết hợp `light`/`dark` đều áp đúng thuộc tính DOM (`data-theme`, `data-style`, `.dark`) và giữ nguyên route/URL hiện tại.
  - Kiểm tra `localStorage` khôi phục đúng cấu hình sau reload.
  - Chạy `npm run lint` và `npm run build` (`tsc -b && vite build`) trong `apps/crm-admin` đạt exit code `0`.
  - Quét mã nguồn `apps/crm-admin/src` xác nhận không có opacity modifier tùy tiện (`border-border/`, `bg-surface/`, `text-foreground/`).

## Out of Scope

- Đồng bộ layout/style preference lên database của `ECommerce_BE`.
- Tùy biến kéo-thả sắp xếp lại thứ tự menu hoặc đổi màu tự do ngoài 2 preset (`micro-saas`, `linear`).
- Thiết kế lại cấu trúc bên trong các trang nghiệp vụ (`OrdersPages`, `CatalogPages`, v.v.).

## Further Notes

- Tham chiếu `docs/adr/0004-universal-header-three-column-workspace-architecture.md` cho nguyên tắc giữ Header `h-14` cố định để triệt tiêu layout shift khi đổi `topnav` ↔ `sidebar`, nhưng áp dụng **100% Solid Semantic Tokens** theo `.agents/rules/rule.md`.
