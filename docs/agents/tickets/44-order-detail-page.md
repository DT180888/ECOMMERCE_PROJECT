# Ticket 44: OrderDetailPage & Remove Order Drawer

**Spec:** [crm-entity-detail-pages.md](../specs/crm-entity-detail-pages.md)
**Depends on:** Ticket 42
**Scope:** Tạo `apps/crm-admin/src/pages/detail/OrderDetailPage.tsx` (2 cột: line items, tổng tiền, thanh toán/giao hàng; sidebar: trạng thái, khách hàng cross-link, địa chỉ nhận hàng). Cập nhật `OrdersListPage` điều hướng sang `/orders/list/:orderId`, gỡ Drawer cũ.

## Acceptance Criteria
- Click đơn hàng điều hướng sang `/orders/list/:orderId`.
- Cập nhật trạng thái đơn hoạt động chuẩn, có link sang CustomerDetailPage.
- `lint` & `build` pass 100%.
