# 36: Marketing Pages In-Header `FilterColumn` & URL Sync (`Promotions`, `Reviews`)

**What to build:** Chuyển `PromotionsPage` và `ReviewsPage` sang `useTableUrlFilters` + `HeaderColumnFilterPopover` khớp toàn bộ tham số lọc cột của `ECommerce_BE` (`code`, `name`, `type`, `isActive`, `startsAt`, `endsAt`; `ratings` multi-select, `isApproved`, `createdAt`, `title`/`content`).

**Blocked by:** 33, 34

**Status:** ready-for-agent

- [ ] `PromotionsPage` hỗ trợ lọc cột cho Mã Code, Tên chương trình, Loại, Trạng thái, Hạn dùng (`endsFrom`–`endsTo`) trên URL; giữ nguyên phân trang cục bộ cho danh sách Coupon trong Drawer.
- [ ] `ReviewsPage` hỗ trợ lọc cột cho Sản phẩm/Nội dung, Số sao (`ratings` multi-select 1–5★), Trạng thái duyệt (`isApproved`), Ngày gửi (`createdFrom`–`createdTo`) trên URL.
- [ ] Đóng modal tạo mới chỉ xóa `?create` khỏi `searchParams`, không làm mất filter.
- [ ] `npm run lint` và `npm run build` pass.
