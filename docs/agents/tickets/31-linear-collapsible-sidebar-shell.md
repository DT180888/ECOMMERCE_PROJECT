# 31: Unified AppShell & Collapsible Linear Sidebar Layout

**What to build:** Xây dựng chế độ `Linear Sidebar` với Universal Header `h-14` (giữ cố định Logo trái và cụm công cụ phải theo ADR-0004 để tránh layout shift), vùng giữa hiển thị Breadcrumb động (`Module > Sub-tab`), Sidebar trái phân nhóm phẳng theo Module (thu gọn `240px` ↔ `64px` icon-only trên desktop, Drawer trượt trái trên `< 1024px`), và gộp với `TopNavShell` qua `AppShell` bọc quanh cùng một `<Outlet />` để giữ nguyên state trang khi chuyển đổi.

**Blocked by:** 29, 30

**Status:** ready-for-agent

- [ ] `router.tsx` dùng `AppShell` thay cho `TopNavShell` trực tiếp; khi chuyển `layoutMode` tại bất kỳ route nào, `<Outlet />` không bị reset state/Drawer đang mở.
- [ ] Ở chế độ `sidebar`, Header `h-14` giữ cố định Logo và cụm nút phải (`⌘K`, `ShellModeSwitcher`, `ThemeToggle`, `+ Tạo mới`, `UserAccountMenu`), phần giữa hiển thị Breadcrumb động theo route hiện tại.
- [ ] Trên desktop (`>= 1024px`), Sidebar trái hiển thị nhóm Module + sub-tabs phẳng kiểu Linear (lọc theo RBAC), có nút thu gọn về `64px` icon-only và vùng nội dung mở rộng `max-w-full`.
- [ ] Trên mobile (`< 1024px`), bấm nút menu mở Drawer trượt trái với danh sách điều hướng đầy đủ và tự đóng khi chuyển trang.
- [ ] `npm run lint` và `npm run build` tại `apps/crm-admin` pass.
