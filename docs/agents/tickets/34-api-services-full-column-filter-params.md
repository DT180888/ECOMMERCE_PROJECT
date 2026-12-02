# 34: Align Frontend API Services with Full `ECommerce_BE` Column Filter Params

**What to build:** Bổ sung đầy đủ các query params lọc cột và sort của `ECommerce_BE` vào `catalogApi.ts`, `marketingApi.ts`, `ordersApi.ts` và `crmApi.ts` (Users, Tickets, Abandoned Carts).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `catalogApi.ts` hỗ trợ đầy đủ column filter params cho `listProducts`, `listSkus`, `listCategories`, `listBrands`, `listAttributes`.
- [ ] `marketingApi.ts` hỗ trợ đầy đủ column filter params cho `listPromotions` và `listReviews`.
- [ ] `ordersApi.ts` (`ordersApi.list`) và `crmApi.ts` (`usersApi.list`, `ticketsApi.list`, `abandonedCartsApi.list`) hỗ trợ đầy đủ column filter params khớp BE.
- [ ] `tsc -b` và `npm run lint` pass không lỗi type.
