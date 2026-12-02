# 29: Layout/Style State Persistence & Linear Neutral Solid Tokens

**What to build:** Mở rộng store giao diện để quản lý `layoutMode` (`topnav` / `sidebar`), `stylePreset` (`micro-saas` / `linear`) và `sidebarCollapsed` lưu bền vững trong `localStorage`, đồng bộ `data-style` lên DOM cùng bộ biến màu `Linear Neutral` (Light & Dark) dùng 100% Solid Semantic Tokens, và hiển thị tùy chọn cấu hình tại trang Cài đặt chung.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `useThemeStore` hỗ trợ `layoutMode`, `stylePreset`, `sidebarCollapsed` với persistence `localStorage` và cập nhật `data-style` ngay khi khởi động (không FOUC).
- [ ] `index.css` bổ sung biến màu cho `[data-style="linear"][data-theme="light"]` và `[data-style="linear"][data-theme="dark"]` dùng 100% màu đặc (Solid Semantic Tokens, độ tương phản >= 4.5:1, không glassmorphism).
- [ ] Trang Cấu hình chung (`SettingsPage`) có Select cho Bố cục điều hướng và Phong cách màu sắc, đồng bộ tức thì với store.
- [ ] `npm run lint` và `npm run build` tại `apps/crm-admin` pass.
