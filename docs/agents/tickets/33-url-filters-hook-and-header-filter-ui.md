# 33: `useTableUrlFilters` Hook, `HeaderColumnFilterPopover` & `ActiveFilterChips`

**What to build:** Xây dựng hạ tầng lọc cột trên tiêu đề bảng (`HeaderColumnFilterPopover`), hàng `ActiveFilterChips` dưới toolbar và hook `useTableUrlFilters` đồng bộ URL `searchParams` theo functional update (giữ nguyên `?inspect=`/`?create=`/`?tab=`, debounce ô search), tích hợp trực tiếp vào `DataTable`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Hook `useTableUrlFilters` đọc/ghi `page`, `size`, `sortBy`, `sortDir`, `search` và filter cột bằng functional updater (`replace: true`), tự reset `page = 1` khi đổi filter.
- [ ] `HeaderColumnFilterPopover` hỗ trợ 5 kiểu: `text`, `number-range`, `date-range`, `multi-select`, `select` với nút **Áp dụng** (`Enter`) và **Đặt lại**.
- [ ] `ActiveFilterChips` hiển thị toàn bộ filter đang bật dạng `flex-wrap` kèm nút `×` xóa từng điều kiện và **Xóa tất cả**.
- [ ] Sử dụng 100% Solid Semantic Tokens, `npm run lint` và `npm run build` pass.
