# Ticket 40: CardView Component, TableView Split & Toolbar View Switcher

**Spec:** [data-view-card-view.md](../specs/data-view-card-view.md)
**Depends on:** Ticket 39
**Scope:** Vertical Slice 2 — Tách `table-view.tsx`, xây dựng `card-view.tsx`, hoàn thiện `data-view.tsx` với View Switcher (`Bảng | Thẻ`) và Toolbar Filter/Sort cho chế độ `CardView`.

## Checklist công việc
1. Tạo `apps/crm-admin/src/components/ui/data-view/table-view.tsx`:
   - Tách phần render `<Table>` (`TableHeader` với sort + `HeaderColumnFilterPopover`, `TableBody` với loading/empty/rows) ra khỏi `data-view.tsx`.
2. Tạo `apps/crm-admin/src/components/ui/data-view/card-view.tsx`:
   - Render lưới responsive mặc định `grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4` (override qua `cardGridClassName`).
   - Hỗ trợ `isLoading` (6 skeleton cards chuẩn semantic tokens), `emptyMessage` (empty state card), `onRowClick`, và truyền `CardRenderContext` (`{ isSelected, onToggleSelect, index }`) vào `renderCard`.
3. Nâng cấp `apps/crm-admin/src/components/ui/data-view/data-view.tsx`:
   - Hỗ trợ `viewMode` (controlled & uncontrolled với `defaultView = "table"`).
   - Render Segmented Control `Bảng | Thẻ` trên Toolbar **chỉ khi `renderCard` được truyền**.
   - Khi ở `CardView`: ẩn nút "Cột hiển thị"; tự động hiện Popover **"Bộ lọc"** (nếu `columns` có `meta.filter`) và Select **"Sắp xếp"** (nếu `columns` có cột sortable).
   - Export `DataView` và alias `DataTable = DataView` để giữ tương thích ngược.

## Acceptance Criteria
- Chuyển đổi `TableView` <-> `CardView` mượt mà, không mất filter/search/sort/pagination state.
- Ở `CardView`, người dùng vẫn lọc được dữ liệu theo các cột có `meta.filter` và sắp xếp được dữ liệu.
- 100% Solid Semantic Tokens, `lint` và `build` pass 100%.
