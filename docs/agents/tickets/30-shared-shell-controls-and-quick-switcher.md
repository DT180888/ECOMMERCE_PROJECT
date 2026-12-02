# 30: Shared Shell Controls & Top Bar Quick Switcher

**What to build:** Rút trích logic điều hướng RBAC (`useShellNavigation`), `QuickCreateMenu` và `UserAccountMenu` thành thành phần dùng chung, đồng thời tạo nút chuyển nhanh `ShellModeSwitcher` đặt trên thanh Top Bar ngay cạnh `ThemeToggle` để đổi tức thì giữa `Top-Nav` / `Sidebar` và `Micro SaaS` / `Linear`.

**Blocked by:** 29

**Status:** ready-for-agent

- [ ] Rút trích hook `useShellNavigation` lọc `NAV_MODULES` và sub-tabs theo `PERMISSIONS.*` / `roles` để dùng chung giữa mọi layout shell.
- [ ] Rút trích `QuickCreateMenu` và `UserAccountMenu` dùng chung không trùng lặp logic.
- [ ] Tạo `ShellModeSwitcher` (Popover gọn trên Top Bar cạnh `ThemeToggle`) cho phép chọn Layout (`Top-Nav` / `Sidebar`) và Style (`Micro SaaS` / `Linear`) với trạng thái active rõ ràng.
- [ ] `TopNavShell` sử dụng các thành phần dùng chung mới, giữ nguyên hành vi và vượt qua `npm run lint` + `npm run build`.
