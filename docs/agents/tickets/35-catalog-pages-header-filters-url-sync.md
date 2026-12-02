# 35: Catalog Pages In-Header `FilterColumn` & URL Sync (`Products`, `SKUs`, `Taxonomy`)

**What to build:** Chuyển `ProductsPage`, `SkusPage`, và `TaxonomyPage` (cả 3 tab Categories/Brands/Attributes) sang `useTableUrlFilters` + `HeaderColumnFilterPopover`, đồng thời sửa logic đóng Drawer/Dialog chỉ xóa `?inspect`/`?create` thay vì xóa toàn bộ URL và reset filter cũ khi chuyển `?tab=`.

**Blocked by:** 33, 34

**Status:** ready-for-agent

- [ ] `ProductsPage` hỗ trợ lọc cột trên header cho ID/Tên, Thương hiệu (`brandIds`), Danh mục (`categoryIds`), Khoảng giá (`minPrice`–`maxPrice`), Trạng thái (`statuses`), lưu trọn trên URL.
- [ ] `SkusPage` hỗ trợ lọc cột cho Mã SKU (`skuCode`), Sản phẩm (`productName`), Khoảng giá (`minPrice`–`maxPrice`), Khoảng tồn (`minStock`–`maxStock`), Trạng thái (`isActive`), lưu trên URL.
- [ ] `TaxonomyPage` dùng `?tab=categories|brands|attributes`, reset filter cũ khi đổi tab, và hỗ trợ lọc cột cho từng bảng con.
- [ ] `npm run lint` và `npm run build` pass.
