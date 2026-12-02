# Spec: DataView Architecture & CardView Mode

## 1. User Stories
- **US-01:** Là nhân viên vận hành CRM, tôi muốn chuyển đổi qua lại giữa chế độ **Bảng (TableView)** và **Thẻ (CardView)** trên các màn hình có hỗ trợ `renderCard`, để xem dữ liệu trực quan hơn (ví dụ xem ảnh sản phẩm ở dạng lưới thẻ).
- **US-02:** Là nhân viên vận hành CRM, khi chuyển sang chế độ **Thẻ (CardView)**, tôi vẫn có thể **tìm kiếm, lọc dữ liệu theo cột, sắp xếp, phân trang và chọn nhiều bản ghi** giống như trên bảng.
- **US-03:** Là người dùng, khi tôi chia sẻ URL hoặc tải lại trang (`F5`), chế độ xem hiện tại (`?view=card`) được giữ nguyên.

---

## 2. Scope & Non-Goals
### In-Scope
1. Tái cấu trúc cụm `apps/crm-admin/src/components/ui/data-table*` thành thư mục chuẩn `apps/crm-admin/src/components/ui/data-view/`.
2. Giữ file shim `apps/crm-admin/src/components/ui/data-table.tsx` re-export từ `./data-view` để bảo toàn **100% backward compatibility** cho toàn bộ trang hiện tại.
3. Mở rộng `useTableUrlFilters` hỗ trợ đồng bộ `viewMode` (`"table" | "card"`) qua URL param `view`.
4. Xây dựng `CardView` (`card-view.tsx`), tách `TableView` (`table-view.tsx`), nâng cấp `DataView` (`data-view.tsx`) với View Switcher + Toolbar Filter/Sort fallback khi ở `CardView`.
5. Tích hợp mẫu `CardView` cho **`ProductsPage`** (`CatalogPages.tsx`).

### Non-Goals
- Không bắt buộc viết `renderCard` cho tất cả các trang (Orders, Customers, Marketing...) trong đợt này; các trang chưa truyền `renderCard` vẫn chạy `TableView` bình thường và không hiển thị nút chuyển view.
- Không thay đổi API backend (`ECommerce_BE`).

---

## 3. Technical Decisions
1. **Cấu trúc thư mục (`components/ui/data-view/`):**
   ```text
   components/ui/data-view/
   ├── index.ts              # Barrel export (TS thuần, tránh lỗi react-refresh)
   ├── types.ts              # DataViewMode, CardRenderContext, DataViewProps, ColumnFilterConfig...
   ├── data-view.tsx         # Orchestrator: Toolbar, ActiveFilterChips, Table/Card switch, Pagination
   ├── table-view.tsx        # TanStack Table rendering (<Table> + HeaderColumnFilterPopover)
   ├── card-view.tsx         # Responsive grid cards, loading skeletons, empty state
   ├── filter-popover.tsx    # HeaderColumnFilterPopover
   ├── filter-chips.tsx      # ActiveFilterChips
   └── pagination.tsx        # DataTablePagination (shared pagination footer)
   ```
2. **State `viewMode` (Controlled + Uncontrolled):**
   - `DataView` nhận `viewMode?: DataViewMode`, `defaultView?: DataViewMode` (mặc định `"table"`), `onViewModeChange?: (mode: DataViewMode) => void`.
   - `useTableUrlFilters` đọc `searchParams.get("view") === "card" ? "card" : "table"` và cung cấp `viewMode`, `onViewModeChange` (xóa param `view` khi về `"table"` để giữ Clean URL).
3. **Toolbar Filter & Sort khi ở `CardView`:**
   - Khi `effectiveView === "card"`:
     - Ẩn nút **"Cột hiển thị"**.
     - Tự động lấy các cột có `columnDef.meta?.filter` hiển thị trong nút Popover **"Bộ lọc"** (kèm badge đếm số filter đang active), tái sử dụng logic `HeaderColumnFilterPopover` / `filterValues` / `onFilterChange`.
     - Nếu `manualSorting` hoặc có cột sortable, hiển thị `<Select>` **"Sắp xếp"** cho phép chọn cột + chiều (`asc` / `desc`).
4. **Row Selection trong `CardView`:**
   - `renderCard?: (item: TData, ctx: CardRenderContext) => React.ReactNode` với `CardRenderContext = { isSelected: boolean; onToggleSelect: () => void; index: number }`.
5. **Design Tokens:** 100% Solid Semantic Tokens (`bg-surface`, `bg-surface-subtle`, `border-border`, `text-foreground`, `text-foreground-muted`, `bg-primary-soft`, `text-primary`). Không dùng opacity class tùy tiện trên nền/chữ.

---

## 4. UI Structure (`ProductsPage` Card Mẫu)
- Grid: `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4`.
- Card layout:
  - Header: Checkbox chọn (nếu cần) + Ảnh thumbnail (`48x48`, `rounded-md border border-border bg-surface-subtle`) + Tên sản phẩm + `#productId` + `Badge` trạng thái.
  - Body: Thương hiệu · Danh mục, Giá bán (`tabular-nums font-semibold`), số SKU / tồn kho.
  - Click card: mở `ProductInspectDrawer` (chặn `stopPropagation` trên checkbox/nút thao tác nếu có).
