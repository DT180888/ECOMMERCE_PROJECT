# Ticket 42: Detail Routes & Navigation Active Matching

**Spec:** [crm-entity-detail-pages.md](../specs/crm-entity-detail-pages.md)
**Scope:** Cập nhật `useShellNavigation` trong `navigation.ts` để highlight đúng tab/module khi vào route con (`/:id`), và chuẩn bị cấu trúc thư mục `pages/detail/` + đăng ký routes trong `router.tsx`.

## Acceptance Criteria
- Khi ở `/catalog/products/102`, tab **Sản phẩm** và module **Catalog** vẫn sáng active.
- Tương tự cho `/orders/list/:orderId`, `/customers/list/:customerId`, `/orders/tickets/:ticketId`.
- `lint` & `build` pass 100%.
