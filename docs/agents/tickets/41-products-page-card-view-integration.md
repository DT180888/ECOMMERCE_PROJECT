# Ticket 41: Integrate CardView into ProductsPage

**Spec:** [data-view-card-view.md](../specs/data-view-card-view.md)
**Depends on:** Ticket 40
**Scope:** Vertical Slice 3 — Áp dụng `DataView` + `renderCard` vào `ProductsPage` (`apps/crm-admin/src/pages/CatalogPages.tsx`) để kiểm chứng thực tế end-to-end.

## Checklist công việc
1. Trong `ProductsPage` (`apps/crm-admin/src/pages/CatalogPages.tsx`):
   - Lấy `viewMode`, `onViewModeChange` từ `useTableUrlFilters`.
   - Chuyển `<DataTable ... />` sang `<DataView ... />` (hoặc truyền thêm `viewMode`, `onViewModeChange`, `renderCard` vào component).
   - Thiết kế card sản phẩm chuẩn Solid Semantic Tokens: ảnh thumbnail (fallback icon/placeholder), tên sản phẩm + `#productId`, `Badge` trạng thái, thương hiệu/danh mục, giá hiển thị (`tabular-nums`), số SKU / tồn kho.
   - Click card mở `ProductInspectDrawer` đồng bộ với click dòng ở bảng.

## Acceptance Criteria
- Trên trang Danh sách sản phẩm (`/catalog/products`), nút chuyển `Bảng | Thẻ` hoạt động trơn tru, URL cập nhật `?view=card`, F5 giữ nguyên chế độ xem thẻ.
- Tìm kiếm, lọc cột, sắp xếp, đổi `pageSize`, chuyển trang hoạt động đồng nhất trên cả 2 chế độ.
- `npm --prefix apps/crm-admin run lint` và `npm --prefix apps/crm-admin run build` pass 100%.
