# 38: Customers/Users `FilterColumn`, Overview URL Fix & Final Verification

**What to build:** Chuẩn hóa `CustomersListPage` sang `DataTable` + `useTableUrlFilters` + `HeaderColumnFilterPopover` (lọc `fullName`, `email`, `phone`, `role`, `isLocked`, `createdFrom`–`createdTo`), cập nhật `useUrlDateRange` trong `OverviewPages.tsx` sang functional updater, kiểm tra toàn diện lint/build/tokens và cập nhật `walkthrough.md`.

**Blocked by:** 33, 34, 35, 36, 37

**Status:** ready-for-agent

- [ ] `CustomersListPage` hỗ trợ lọc cột trên header và đồng bộ URL `searchParams` (giữ `?inspect=` hợp lệ); bảng trong Customer 360° Drawer vẫn dùng state cục bộ.
- [ ] `OverviewPages.tsx` dùng functional updater trong `useUrlDateRange` để không đè URL params.
- [ ] Quét toàn bộ `apps/crm-admin/src` xác nhận 0 lỗi `setSearchParams({})` ở bảng chính và 0 opacity modifier vi phạm rule.
- [ ] `npm run lint` và `npm run build` pass (`exit code 0`); cập nhật `walkthrough.md`.
