# Spec: In-Header `FilterColumn` Popover & URL `searchParams` Synchronization

## Problem Statement

1. `ECommerce_BE` đã hỗ trợ đầy đủ lọc theo từng cột (In-Header Column Filtering) và multi-sort trên tất cả các bảng chính (Products, SKUs, Categories, Brands, Attributes, Orders, Promotions, Reviews, Users, Tickets, Abandoned Carts), nhưng `apps/crm-admin` mới chỉ có bộ lọc rời rạc trên toolbar và chưa có UI lọc trên từng cột.
2. Trạng thái lọc/trang hiện tại ở các bảng (`CatalogPages`, `MarketingPages`, `OrdersPages`, `CustomersPages`) đang dùng `useState`, khiến tải lại trang (`F5`) hoặc chia sẻ URL làm mất toàn bộ bộ lọc. Một số chỗ gọi `setSearchParams({})` (xóa sạch URL) hoặc truyền object thay thế toàn bộ params (có nguy cơ ghi đè lẫn nhau).

## Solution

1. **Tập trung hóa URL state qua `useTableUrlFilters`:**
   - Dùng `useSearchParams` làm Single Source of Truth cho `page`, `size`, `sortBy`, `sortDir`, `search`/`keyword` và toàn bộ filter cột.
   - Luôn cập nhật qua functional updater `setSearchParams((prev) => ..., { replace: true })`, gộp batch nhiều khóa, tự reset `page = 1` khi điều kiện lọc hoặc `size` thay đổi, và bảo toàn các tham số không liên quan (`?inspect=`, `?create=`, `?tab=`).
   - Ô tìm kiếm nhanh dùng `useState` cục bộ cho phím gõ và debounce `300ms` trước khi ghi lên URL.
2. **Nâng cấp `DataTable` với `HeaderColumnFilterPopover` & `ActiveFilterChips`:**
   - Hỗ trợ 5 loại filter cột qua `column.meta.filter`: `text`, `number-range`, `date-range`, `multi-select`, `select`/`boolean`.
   - Bên trong Popover có nút **Áp dụng** (và phím `Enter`) để ghi lên URL / gọi API, cùng nút **Đặt lại** để xóa riêng cột đó (tránh spam request khi đang nhập min–max).
   - Hiển thị hàng `ActiveFilterChips` (`flex-wrap`, nút `×` từng chip + **Xóa tất cả**) ngay dưới Toolbar.
3. **Chuẩn hóa toàn bộ bảng chính theo Vertical Slices:**
   - Mở rộng service params khớp 100% BE và áp dụng cho Catalog, Marketing, Orders, Abandoned Carts, Tickets, Customers/Users; bảng phụ trong Drawer (Coupons, Customer 360° Notes/Ledger) giữ `useState` cục bộ.

## User Stories

1. As an admin operator, I want to filter directly on each column header (text, number range, date range, multi-select status/brand/category/rating), so that I can narrow down data without leaving the table context.
2. As an admin operator, I want my active filters, sort order, and page number stored in URL `searchParams`, so that refreshing the page or sharing a link preserves the exact view.
3. As an admin operator, I want to enter both min and max bounds in a column filter popover before clicking Apply, so that typing partial numbers doesn't fire unnecessary API requests.
4. As an admin operator, I want to see all active filters as wrappable chips under the toolbar even when a column is hidden, so that I always know why rows are filtered and can clear any chip in one click.
5. As an admin operator inspecting a row (`?inspect=`) or switching tabs (`?tab=`), I want unrelated URL parameters preserved while old tab-specific filters are cleared cleanly on tab switches.

## Implementation Decisions

- **Seam `useTableUrlFilters` (`src/lib/use-table-url-filters.ts`):**
  - Nhận khai báo các filter key (cùng kiểu `string` | `number` | `boolean` | `csv`) để parse từ `URLSearchParams` và cung cấp `applyPatch(patch)`, `resetKeys(keys)`, `setPage`, `setPageSize`, `setSorting`.
  - Mọi xóa `?inspect=` / `?create=` tại các Page khi đóng Drawer/Dialog phải xóa đúng key trên `prev` (`next.delete("inspect")`) thay vì `setSearchParams({})`.
- **Seam `DataTable` (`column.meta.filter`):**
  - Định nghĩa type `ColumnFilterConfig` cho `text`, `number-range`, `date-range`, `multi-select`, `select`.
  - Truyền `filterValues` + `onFilterChange` + `onResetFilters` vào `DataTable`; tự động render `HeaderColumnFilterPopover` ở `<TableHead>` và `ActiveFilterChips` dưới Toolbar.
- **API Services Alignment:**
  - `catalogApi.ts`: bổ sung `name`, `slug`, `brandIds`, `categoryIds`, `statuses`, `createdFrom`, `createdTo`, `productName`, `minStock`, `maxStock`, `parentId`, `isFeatured`, `dataType`, `unit`, `isFilterable`, `isVariant`.
  - `marketingApi.ts`: bổ sung `code`, `name`, `scope`, `startsFrom`, `startsTo`, `endsFrom`, `endsTo`, `ratings`, `title`, `content`, `createdFrom`, `createdTo`.
  - `ordersApi.ts` & `crmApi.ts`: bổ sung `orderNumber`, `email`, `customerName`, `statuses`, `minTotal`, `maxTotal`, `ticketCode`, `subject`, `priority`, `category`, `resolvedFrom`, `resolvedTo`, `customerEmail`, `customerPhone`, `minTotalMinor`, `maxTotalMinor`, `from`, `to`, `fullName`, `phone`, `createdFrom`, `createdTo`.

## Testing Decisions

- Kiểm tra external behavior thông qua TypeScript compile (`tsc -b`), `eslint .`, `vite build` và quét Solid Semantic Tokens.
- Đảm bảo không còn lời gọi `setSearchParams({})` xóa trắng URL ở các trang danh sách chính.

## Out of Scope

- Thêm backend filter mới cho `GetCouponsByPromotion` hoặc `GetRfmSegments` users (giữ theo năng lực hiện có của `ECommerce_BE`).
- Đưa filter của bảng phụ bên trong Drawer/Dialog lên URL.
