# E-Commerce & CRM Frontend Monorepo

Monorepo Frontend cho hệ thống Thương mại Điện tử kết hợp CRM, quản lý bằng **Turborepo** và **npm workspaces**, gồm 2 ứng dụng web độc lập:

- **`apps/ecommerce-client`** (`http://localhost:5173`): Storefront bán hàng và Cổng khách hàng (Customer Portal).
- **`apps/crm-admin`** (`http://localhost:5174`): Không gian quản trị Vận hành & CRM với phân quyền RBAC động.
- **Repository Backend:** [DT180888/Ecommerce_Server](https://github.com/DT180888/Ecommerce_Server)

---

## 1. Tính năng Chính

### Storefront Client (`apps/ecommerce-client`)
- **Khám phá & Danh mục:** Trang chủ editorial (Hero, danh mục nổi bật, sản phẩm mới về kèm mua nhanh có kiểm tra tồn kho, bộ sưu tập Lookbook), trang Catalog hỗ trợ lọc đa thuộc tính động, lọc khuyến mãi (`hasPromotion`), sắp xếp và phân trang vô hạn (`useInfiniteQuery`).
- **Sản phẩm & Đánh giá:** Chọn phân loại SKU (tự chọn biến thể còn hàng, khóa SKU hết hàng), thư viện ảnh, xem và gửi đánh giá sản phẩm đã mua.
- **Giỏ hàng & Thanh toán:** Giỏ hàng thông minh hỗ trợ khách vãng lai (`localStorage`) tự động hợp nhất vào tài khoản khi đăng nhập/kích hoạt email (`MergeCart`), đồng bộ trạng thái tích chọn (`isSelected`) trực tiếp với DB, xem trước đơn hàng (`CheckoutPreview`), chọn nhanh voucher khả dụng và thanh toán chuyển khoản **VietQR (SePay)** có polling cập nhật trạng thái tự động.
- **Tài khoản & CRM Portal:** Quản lý hồ sơ, sổ địa chỉ, lịch sử/chi tiết đơn hàng (vận đơn, thanh toán), ví Voucher, điểm thưởng & hạng thành viên Loyalty, gửi và theo dõi Ticket hỗ trợ / yêu cầu đổi trả (RMA).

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
| Styling & UI | TailwindCSS 3.4, Radix UI Primitives, CVA, Phosphor / Lucide / Heroicons |
| State & Data Fetching | TanStack Query 5, TanStack Table 8, Zustand 5, Axios |
| Form & Validation | React Hook Form 7, Zod 4 |
| Biểu đồ & Media | Recharts 3, Swiper 12 |

---

## 3. Cấu trúc Thư mục

```text
ECommerce_FE/
├── apps/
│   ├── ecommerce-client/         # Storefront Web & Customer Portal (port 5173)
│   │   ├── src/
│   │   │   ├── app/              # Router & app providers
│   │   │   ├── components/       # Home, Catalog, Product, Auth, Address, Layout
│   │   │   ├── hooks/            # React Query hooks (Auth, SmartCart, Order, Product, CRM Portal)
│   │   │   ├── pages/            # Home, Catalog, ProductDetail, Cart, Checkout, Account, Tickets
│   │   │   └── shared/           # API clients, UI primitives, Axios client & utils
│   │   ├── .env.example
│   │   └── vite.config.ts
│   └── crm-admin/                # CRM & Operations Admin Dashboard (port 5174)
│       ├── src/
│       │   ├── app/              # RBAC navigation config & router
│       │   ├── components/       # Shell, CommandPalette, DataTable, UI primitives
│       │   ├── lib/              # Auth store, HTTP client, formatters, URL filter hooks
│       │   ├── pages/            # Overview, Orders, Catalog, Customers, Marketing, System
│       │   └── services/         # Typed API services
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
