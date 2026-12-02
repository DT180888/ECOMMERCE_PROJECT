# 37: Orders, Abandoned Carts & Tickets `DataTable` + `FilterColumn` & URL Sync

**What to build:** Chuẩn hóa `OrdersListPage`, `AbandonedCartsPage` và `TicketsPage` sang dùng chung `DataTable` + `useTableUrlFilters` + `HeaderColumnFilterPopover`, nối đầy đủ filter cột từ BE và bảo toàn `?inspect=` / `?create=` đúng cách.

**Blocked by:** 33, 34

**Status:** ready-for-agent

- [ ] `OrdersListPage` hỗ trợ lọc cột cho Mã đơn (`orderNumber`), Khách hàng (`customerName`/`email`), Tổng tiền (`minTotal`–`maxTotal`), Trạng thái (`statuses` multi-select), Ngày tạo (`createdFrom`–`createdTo`) + Sort trên URL.
- [ ] `AbandonedCartsPage` hỗ trợ lọc cột cho Khách hàng (`customerName`/`customerEmail`), Giá trị giỏ (`minTotalMinor`–`maxTotalMinor`), Trạng thái (`isRecovered`), Hoạt động gần nhất (`from`–`to`) + Sort trên URL.
- [ ] `TicketsPage` hỗ trợ lọc cột cho Mã Ticket (`ticketCode`), Tiêu đề (`subject`), Đơn hàng (`orderNumber`), Mức độ (`priority`), Trạng thái (`statuses` multi-select), RMA (`hasRma`), Ngày tạo (`createdFrom`–`createdTo`) + Sort trên URL.
- [ ] `npm run lint` và `npm run build` pass.
