# Ticket 46: TicketDetailPage & Remove Ticket Drawer

**Spec:** [crm-entity-detail-pages.md](../specs/crm-entity-detail-pages.md)
**Depends on:** Ticket 42
**Scope:** Tạo `apps/crm-admin/src/pages/detail/TicketDetailPage.tsx` (2 cột: nội dung ticket, chuỗi hội thoại & form phản hồi; sidebar: trạng thái, độ ưu tiên, liên kết Khách hàng & Đơn hàng). Cập nhật `TicketsPage` điều hướng sang `/orders/tickets/:ticketId`, gỡ Drawer cũ.

## Acceptance Criteria
- Click ticket điều hướng sang `/orders/tickets/:ticketId`.
- Gửi phản hồi / đổi trạng thái hoạt động chuẩn, có cross-link Khách hàng & Đơn hàng.
- `lint` & `build` pass 100%.
