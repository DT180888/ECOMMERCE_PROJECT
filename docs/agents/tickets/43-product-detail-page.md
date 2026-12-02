# Ticket 43: ProductDetailPage & Remove ProductInspectDrawer

**Spec:** [crm-entity-detail-pages.md](../specs/crm-entity-detail-pages.md)
**Depends on:** Ticket 42
**Scope:** Tạo `apps/crm-admin/src/pages/detail/ProductDetailPage.tsx` (2 cột: thông tin, mô tả, gallery ảnh, bảng SKU & thêm SKU; sidebar: trạng thái, thương hiệu, danh mục, xóa). Cập nhật `ProductsPage` chuyển sang route `/catalog/products/:productId`, gỡ `ProductInspectDrawer` và `?inspect=`.

## Acceptance Criteria
- Click dòng/card sản phẩm điều hướng sang `/catalog/products/:productId`.
- Đầy đủ chức năng xem/sửa/thêm SKU/xóa giống drawer cũ, nút Quay lại giữ nguyên bộ lọc danh sách.
- `lint` & `build` pass 100%.
