# Spec: Entity Detail Pages (Product, Order, Customer, Ticket)

## 1. Mục tiêu
Thay thế 4 `Drawer` nặng (`Product`, `Order`, `Customer`, `Ticket`) bằng 4 trang Detail chuyên biệt có bố cục 2 cột rộng rãi (2/3 nội dung chính + 1/3 metadata/actions), hỗ trợ deep-link URL, mở nhiều tab, liên kết chéo giữa các thực thể và giữ nguyên state lọc khi quay lại danh sách.

---

## 2. Routes & Navigation
- `/catalog/products/:productId` (`PERMISSIONS.Products.View`)
- `/orders/list/:orderId` (`PERMISSIONS.Orders.View`)
- `/customers/list/:customerId` (`PERMISSIONS.Users.View`)
- `/orders/tickets/:ticketId` (`PERMISSIONS.Crm.ViewTickets`)
- Navigation matching trong `app/navigation.ts`: sử dụng `pathname === tab.to || pathname.startsWith(tab.to + "/")` để Sidebar & Top-Nav luôn highlight đúng mục khi đang ở trang Detail.

---

## 3. UI Structure chuẩn chung (2-Column Editorial Detail Layout)
- **Header bar:** Nút `Quay lại` (`navigate(-1)` nếu có history, fallback về route danh sách) + Tiêu đề + `#ID` + `Badge` trạng thái + Primary Actions.
- **Body (`grid grid-cols-1 lg:grid-cols-3 gap-6`):**
  - **Cột trái (`lg:col-span-2 space-y-6`):** Dữ liệu chính (thông tin chi tiết, bảng items/SKUs, gallery ảnh, hội thoại, lịch sử).
  - **Cột phải (`space-y-6`):** Sidebar metadata (trạng thái, phân loại, liên kết chéo Khách hàng/Đơn hàng, ghi chú, Danger zone).
- **Design Tokens:** 100% Solid Semantic Tokens (`Card`, `Badge`, `Button`, `Input`, `Select`, `Table`).

---

## 4. Phạm vi từng trang
1. **`ProductDetailPage` (`/catalog/products/:productId`):**
   - Tái sử dụng toàn bộ API & mutations từ `ProductInspectDrawer` (`catalogApi.getProduct`, `updateProduct`, `addSku`, `deleteProduct`, gallery images).
   - Loại bỏ `ProductInspectDrawer` & `?inspect=` khỏi `CatalogPages.tsx`.
2. **`OrderDetailPage` (`/orders/list/:orderId`):**
   - Tái sử dụng API từ `OrdersPages.tsx` (`ordersApi.getOrder`, cập nhật trạng thái đơn, thông tin giao hàng, thanh toán, line items).
   - Cross-link tới `/customers/list/:customerId` (nếu có `userId`).
3. **`CustomerDetailPage` (`/customers/list/:customerId`):**
   - Tái sử dụng API từ `CustomersPages.tsx` (`crmApi.getCustomer` / `ordersApi` liên quan nếu có), hiển thị hồ sơ, sổ địa chỉ, lịch sử đơn hàng (cross-link tới `/orders/list/:orderId`), ghi chú CSKH.
4. **`TicketDetailPage` (`/orders/tickets/:ticketId`):**
   - Tái sử dụng API từ `OrdersPages.tsx` (`crmApi` ticket detail, cập nhật trạng thái/trả lời), cross-link tới Khách hàng và Đơn hàng.
