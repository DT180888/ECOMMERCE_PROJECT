# Ticket 39: DataView Folder Structure, Types & URL ViewMode Sync

**Spec:** [data-view-card-view.md](../specs/data-view-card-view.md)
**Scope:** Vertical Slice 1 — Nền tảng cấu trúc thư mục `components/ui/data-view/`, mở rộng types cho `CardView`, giữ shim `data-table.tsx` và hỗ trợ `viewMode` trong `useTableUrlFilters`.

## Checklist công việc
1. Tạo thư mục `apps/crm-admin/src/components/ui/data-view/`:
   - `types.ts`: Kế thừa từ `data-table-types.ts`, bổ sung `DataViewMode = "table" | "card"`, `CardRenderContext`, và các props mới trên `DataViewProps<TData>` (`renderCard`, `viewMode`, `defaultView`, `onViewModeChange`, `cardGridClassName`), giữ alias `DataTableProps<TData> = DataViewProps<TData>`.
   - Di chuyển `data-table-filter-popover.tsx` -> `filter-popover.tsx`, `data-table-filter-chips.tsx` -> `filter-chips.tsx`, `data-table-pagination.tsx` -> `pagination.tsx`.
   - `index.ts`: Barrel export sạch toàn bộ components và types (tránh lỗi ESLint `react-refresh/only-export-components`).
2. Cập nhật `apps/crm-admin/src/components/ui/data-table.tsx` thành shim re-export từ `./data-view` (xóa các file `data-table-*.tsx` cũ ở cấp ngoài sau khi chuyển).
3. Mở rộng `apps/crm-admin/src/lib/use-table-url-filters.ts`:
   - Thêm `viewMode: "table" | "card"` (đọc từ param `view`, mặc định `"table"`).
   - Thêm `onViewModeChange(mode)` (set `view=card` hoặc xóa `view` khi về `"table"`).

## Acceptance Criteria
- Toàn bộ các trang hiện tại (`CatalogPages`, `OrdersPages`, `MarketingPages`, `CustomersPages`) import từ `@/components/ui/data-table` vẫn hoạt động bình thường, 0 lỗi TypeScript.
- `npm --prefix apps/crm-admin run lint` và `npm --prefix apps/crm-admin run build` pass 100%.
