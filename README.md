# E-Commerce & CRM Frontend Monorepo

Monorepo Frontend cho hệ thống Thương mại Điện tử kết hợp CRM, quản lý bằng **Turborepo** và **npm workspaces**, gồm 2 ứng dụng web độc lập:

- **`apps/ecommerce-client`** (`http://localhost:5173`): Storefront bán hàng và Cổng khách hàng (Customer Portal).
- **`apps/crm-admin`** (`http://localhost:5174`): Không gian quản trị Vận hành & CRM với phân quyền RBAC động.
- **Repository Backend:** [DT180888/Ecommerce_Server](https://github.com/DT180888/Ecommerce_Server)

---

## 1. Tính năng Chính

### Storefront Client (`apps/ecommerce-client`)
- **Kiến trúc Hybrid Feature-light:** Tổ chức theo `app/`, `lib/`, `components/ui/`, `components/layout/`, `features/{auth,catalog,product,cart,checkout,promotions,wishlist,account}/` và `pages/` mỏng (quy tắc phụ thuộc 1 chiều, 1 alias `@/*`).
- **Khám phá & Danh mục:** Trang chủ 3 nhịp gọn (HeroSlides, Sản phẩm mới về kèm mua nhanh kiểm tra tồn kho thực, Danh mục & Bộ sưu tập nổi bật), trang Catalog lọc đa thuộc tính động đồng bộ URL và phân trang vô hạn (`useInfiniteQuery`), trang **Ưu đãi (`/promotions`)** cho phép sưu tầm Voucher 1-click.
- **Sản phẩm & Đánh giá:** Breadcrumb phân cấp thực, thư viện ảnh `3:4`, chọn phân loại SKU dạng pill (tự chọn biến thể còn hàng, khóa SKU hết hàng), xem lọc sao & gửi đánh giá sản phẩm đã mua.
- **Giỏ hàng & Thanh toán:** Slide-over **CartDrawer** kèm thanh tiến độ Freeship 500.000₫, giỏ hàng thông minh hỗ trợ khách vãng lai (`CART_V1`) tự động hợp nhất khi đăng nhập/kích hoạt email (`MergeCart`), đồng bộ trạng thái tích chọn (`isSelected`) trực tiếp xuống DB, `CheckoutLayout` tối giản với `VoucherPicker` và thanh toán **VietQR (SePay)** có polling tự dừng.
- **Tài khoản & CRM Portal:** Trang tổng quan, hồ sơ & đổi mật khẩu, sổ địa chỉ, lịch sử/chi tiết đơn hàng (thanh toán lại VietQR, tạo RMA nhanh), ví Voucher, hạng thành viên & điểm thưởng **Loyalty (`/account/loyalty`)**, yêu thích (`/account/wishlist`) và Ticket hỗ trợ / đổi trả **RMA** (`/account/tickets`).

### CRM Admin (`apps/crm-admin`)
- **Tổng quan & Báo cáo:** Dashboard KPI, biểu đồ doanh thu, cảnh báo sắp hết hàng, báo cáo chuyên sâu theo khách hàng/danh mục/thương hiệu/ROI khuyến mãi và xuất file CSV.
- **Đơn hàng & CSKH:** Quản lý danh sách/chi tiết đơn hàng, tạo đơn nháp, cập nhật trạng thái & mã vận đơn, giỏ hàng bỏ quên (gửi email khôi phục kèm mã ưu đãi), quản lý Ticket & duyệt yêu cầu RMA.
- **Danh mục & Kho:** Quản lý Sản phẩm (tạo/sửa, ma trận biến thể SKU), quản lý SKU & tồn kho (cập nhật giá/tồn/trạng thái hàng loạt), Danh mục, Thương hiệu và Thuộc tính.
- **Khách hàng & Marketing:** Hồ sơ **Customer 360°** (ghi chú ghim, nhãn khách hàng, lịch sử đơn, điều chỉnh điểm Loyalty), phân cụm RFM, hạng thành viên, Khuyến mãi & sinh mã Coupon, Kịch bản Automation (`DormantCustomer`, `Birthday`) và kiểm duyệt Đánh giá.
- **Hệ thống & Phân quyền:** Quản lý Vai trò (Roles) và Ma trận Quyền (`Permissions.*`) đồng bộ 1:1 với Backend, Command Palette (`Ctrl/Cmd + K`) và bộ lọc cột đồng bộ URL.

---

## 2. Công nghệ Sử dụng

| Thành phần | Công nghệ |
|---|---|
| Monorepo | npm Workspaces, Turborepo 2.x |
| Core | React 19, TypeScript 5.9, Vite 5.4 |
| Styling & UI | TailwindCSS 3.4 (Monochrome Retail Light/Dark), Radix UI Primitives, CVA, `@phosphor-icons/react` |
| State & Data Fetching | TanStack Query 5, TanStack Table 8, Zustand 5, Axios |
| Form & Validation | React Hook Form 7, Zod 4 |
| Biểu đồ (`crm-admin`) | Recharts 3 |

---

## 3. Cấu trúc Thư mục

```text
ECommerce_FE/
├── apps/
│   ├── ecommerce-client/         # Storefront Web & Customer Portal (port 5173)
│   │   ├── src/
│   │   │   ├── app/              # Router, RouteGuards, AppProviders & 4 Layouts
│   │   │   ├── components/       # UI Primitives tự chủ (ui/) & Shell (layout/)
│   │   │   ├── features/         # auth, catalog, product, cart, checkout, promotions, wishlist, account
│   │   │   ├── lib/              # Axios client, queryClient, queryKeys, formatters, media, theme, toast
│   │   │   └── pages/            # Route pages mỏng lắp ghép từ features/*
│   │   ├── .env.example
│   │   └── vite.config.ts
│   └── crm-admin/                # CRM & Operations Admin Dashboard (port 5174)
│       ├── src/
│       │   ├── app/              # Router, RouteGuards, AppProviders, layouts/ (AdminLayout) & RBAC navigation
│       │   ├── components/       # UI Primitives, DataView (ui/) & CommandPalette, ShellShared (layout/)
│       │   ├── features/         # auth, overview, orders, catalog, customers, marketing, system
│       │   ├── lib/              # HTTP client, queryClient, queryKeys, formatters, URL filter hooks
│       │   └── pages/            # Route pages mỏng theo 6 cụm nghiệp vụ
│       ├── .env.example
│       └── vite.config.ts
├── docs/                         # ADRs, specs & tài liệu kỹ thuật
├── package.json                  # Root workspaces & Turbo scripts
├── turbo.json
└── README.md
```

---

## 4. Hướng dẫn Chạy Cục bộ (Local Development)

### Yêu cầu
- **Node.js `>= 18`** (khuyến nghị Node 20+)
- **npm `>= 10`**
- **Backend API (`ECommerce_BE`)** đang chạy tại `http://localhost:5152`

### Bước 1: Cài đặt Dependencies
Tại thư mục gốc `ECommerce_FE/`:

```bash
npm install
```

### Bước 2: Cấu hình Biến Môi trường (`.env`)
Sao chép file mẫu `.env.example` thành `.env` trong từng ứng dụng:

```bash
cp apps/ecommerce-client/.env.example apps/ecommerce-client/.env
cp apps/crm-admin/.env.example apps/crm-admin/.env
```

Nội dung mặc định:
```env
VITE_API_BASE_URL=http://localhost:5152
```

> Lưu ý: Không thêm hậu tố `/api` vào `VITE_API_BASE_URL` vì toàn bộ API client đã khai báo đường dẫn `/api/v1/...`. Hai file `.env` đã nằm trong `.gitignore` và không bị đẩy lên Git.

### Bước 3: Khởi chạy Development Server

| Lệnh | Mô tả | Địa chỉ mặc định |
|---|---|---|
| `npm run dev` | Chạy song song cả **Storefront** và **CRM Admin** qua Turborepo | `5173` & `5174` |
| `npm run dev:client` | Chỉ chạy **Storefront Client** (`@my-project/ecommerce-client`) | `http://localhost:5173` |
| `npm run dev:admin` | Chỉ chạy **CRM Admin** (`@my-project/crm-admin`) | `http://localhost:5174` |
| `npm run build` | Kiểm tra TypeScript (`tsc -b`) và build production cả 2 app | — |
| `npm run build:client` | Build riêng **Storefront Client** | `apps/ecommerce-client/dist` |
| `npm run build:admin` | Build riêng **CRM Admin** | `apps/crm-admin/dist` |
| `npm run lint` | Chạy ESLint trên toàn bộ monorepo | — |
| `npm run preview` | Xem trước bản build production cục bộ | — |

---

## 5. Triển khai (Deployment)

Cả 2 ứng dụng đều build thành **Static SPA** (Vite). Khi triển khai lên Vercel, Netlify hoặc Nginx:

1. **Thiết lập biến môi trường build:** `VITE_API_BASE_URL=https://api.yourdomain.com`
2. **Cấu hình Build & Output:**
   - **Storefront Client:**
     - Build command: `npm run build:client`
     - Output directory: `apps/ecommerce-client/dist`
   - **CRM Admin:**
     - Build command: `npm run build:admin`
     - Output directory: `apps/crm-admin/dist`
3. **SPA Fallback:** Cấu hình rewrite mọi route chưa khớp file tĩnh về `/index.html` (hỗ trợ React Router BrowserRouter).
4. **CORS phía Backend:** Bổ sung domain production của cả 2 app vào `Cors:AllowedOrigins` và domain Storefront vào `Frontend:StorefrontUrl` trên `ECommerce_BE`.
