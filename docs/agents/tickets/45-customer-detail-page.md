# Ticket 45: CustomerDetailPage & Remove Customer Drawer

**Spec:** [crm-entity-detail-pages.md](../specs/crm-entity-detail-pages.md)
**Depends on:** Ticket 42
**Scope:** Tạo `apps/crm-admin/src/pages/detail/CustomerDetailPage.tsx` (2 cột: tổng quan LTV/RFM/hồ sơ, lịch sử đơn hàng cross-link tới OrderDetail, sổ địa chỉ/tickets; sidebar: trạng thái/tags/ghi chú). Cập nhật `CustomersListPage` điều hướng sang `/customers/list/:customerId`, gỡ Drawer cũ.

## Acceptance Criteria
- Click khách hàng điều hướng sang `/customers/list/:customerId`.
- Có liên kết bấm sang chi tiết đơn hàng từ lịch sử đơn.
- `lint` & `build` pass 100%.
