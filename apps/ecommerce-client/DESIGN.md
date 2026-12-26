---
name: Mart24 Storefront
description: Multi-category convenience retail storefront design system (Centered 1440px container, flat crisp surfaces with 1px hairline borders, Light-only).
colors:
  primary: "#00704a"
  primary-hover: "#005c3d"
  primary-soft: "#e6f4ef"
  on-primary: "#ffffff"
  action: "#16a34a"
  action-hover: "#15803d"
  promo: "#f37021"
  promo-bg: "#fff4ed"
  canvas-light: "#f6f7f8"
  surface-light: "#ffffff"
  surface-subtle-light: "#f1f3f5"
  surface-hover-light: "#e9ecef"
  fg-light: "#111827"
  fg-muted-light: "#4b5563"
  fg-subtle-light: "#6b7280"
  border-light: "#e5e7eb"
  border-subtle-light: "#f1f3f5"
  border-strong-light: "#d1d5db"
  success: "#15803d"
  warning: "#b45309"
  danger: "#dc2626"
typography:
  display:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem - 2.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  sectionHeading:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem - 1.25rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  cardTitle:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.38
    letterSpacing: "0em"
  price:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontVariantNumeric: "tabular-nums"
    fontWeight: 700
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  pill: "9999px"
---

# Mart24 Storefront Design System (`ecommerce-client`)

Tài liệu quy chuẩn thiết kế chính thức (Single Source of Truth) cho ứng dụng mua sắm đa ngành hàng `apps/ecommerce-client`.

---

## 1. Triết lý & Kiến trúc tổng thể
- **Centered Container (`max-width: 1440px`)**: Toàn bộ nội dung từ Top Utility Bar, Main Header, Khối Hero, Kệ sản phẩm đến Footer căn giữa trên một trục mép trái – phải thống nhất (`.store-container`), đặt trên nền trang `#F6F7F8`. Không dùng layout full-bleed cho nội dung sản phẩm.
- **Flat Surfaces + 1px Hairline Borders (Light-Only)**: Do đặc thù ảnh sản phẩm nền trắng đa dạng, mọi Card và khối giao diện dùng bề mặt `#FFFFFF` kết hợp viền mảnh `1px solid #E5E7EB` (`border-border`) để tách khối sắc nét. Hạn chế tối đa đổ bóng nặng; chỉ dùng `shadow-card` rất nhẹ và `shadow-popover` cho Drawer/Dialog/Dropdown.
- **Cấm tuyệt đối**: Không dùng màu tím/lavender, không dùng **kính mờ (`backdrop-blur`)**, không dùng gradient nền trên các khối nội dung/thẻ khuyến mãi, không đặt text/nhãn mô tả thừa dưới ảnh, và không chèn màu hex cứng ngoài hệ token CSS.

---

## 2. Hệ thống Màu sắc (Semantic Color Tokens)

| Vai trò | CSS Variable | Giá trị | Cách sử dụng |
| :--- | :--- | :--- | :--- |
| **Nền trang** | `--color-bg` | `#f6f7f8` | Nền tổng thể của toàn bộ ứng dụng |
| **Bề mặt chính** | `--color-surface` | `#ffffff` | Card sản phẩm, Sidebar danh mục, Header, Footer, Form |
| **Bề mặt phụ / Hover** | `--color-surface-subtle` / `-hover` | `#f1f3f5` / `#e9ecef` | Ô tìm kiếm, trạng thái hover hàng danh mục |
| **Thương hiệu chính** | `--color-primary` | `#00704a` | Header danh mục, nút CTA chính, giá nổi bật, khối Flash Sale |
| **Nền nhấn nhẹ** | `--color-primary-soft` | `#e6f4ef` | Pill danh mục active, stepper giỏ hàng, thẻ bộ sưu tập nổi bật |
| **Hành động nhanh** | `--color-action` | `#16a34a` | Trạng thái sẵn hàng / giao nhanh |
| **Khuyến mãi / Giảm giá** | `--color-danger` / `--color-promo` | `#dc2626` / `#f37021` | Badge `-XX%` trên ảnh sản phẩm, điểm nhấn khuyến mãi |
| **Chữ chính / Phụ / Mờ** | `--color-fg` / `-muted` / `-subtle` | `#111827` / `#4b5563` / `#6b7280` | Đảm bảo độ tương phản WCAG AA trở lên |

---

## 3. Typography & Thứ bậc nội dung
- **Font duy nhất**: `Inter` (`@fontsource/inter` với các weight `400`, `500`, `600`, `700`).
- **Không sử dụng `font-extrabold` (`800`)** hoặc font serif phụ để tránh trình duyệt giả lập độ đậm (*faux-bold*) và tăng tải bundle không cần thiết.
- **Số liệu & Giá tiền**: Luôn gắn class `.price-text` (`font-variant-numeric: tabular-nums`) cho giá sản phẩm, tổng tiền giỏ hàng, số lượng và đồng hồ đếm ngược.
- **Thứ bậc Heading (`h1 → h2 → h3`)**:
  - Mỗi trang **bắt buộc có đúng 1 `<h1>`** (tên chiến dịch Hero hoặc `sr-only` trên Trang chủ; tiêu đề trang trên PLP/PDP/Cart/Checkout).
  - Tiêu đề các kệ sản phẩm dùng `<h2>` (`text-lg sm:text-xl font-bold`).
  - Nhãn nút CTA viết theo cấu trúc **Động từ + Tân ngữ** dạng câu thường (*Sentence case*, ví dụ `"Khám phá sản phẩm"`, `"Xem ưu đãi Flash Sale"`, `"Xem thêm {Tên danh mục}"`).

---

## 4. Quy chuẩn Border, Rounded & Spacing

### 4.1. Thang Bo góc (Max Radius = `rounded-lg`)
Áp dụng nguyên tắc bo góc đồng tâm ($R_{\text{trong}} < R_{\text{ngoài}}$), giới hạn trần chữ nhật tại `8px`:

| Token | Giá trị | Class | Phạm vi áp dụng |
| :--- | :--- | :--- | :--- |
| **Large (Trần khối & Card)** | `8px` | `rounded-lg` | Hero Banner, Sidebar Danh mục, Trust Strip, Flash Sale Anchor, Promo Card, `ProductCard`, Ô tìm kiếm Header, Dialog |
| **Medium (Lồng trong & Control)** | `6px` | `rounded-md` | Khung ảnh bên trong `ProductCard`, Button, Input, Select, Ô số Countdown, Ảnh Bộ sưu tập |
| **Small (Nhãn nhỏ)** | `4px` | `rounded-sm` | Badge giảm giá (`-20%`), tag trạng thái, nút focus nhỏ |
| **Pill / Circle (Đặc thù)** | `9999px` | `rounded-full` / `rounded-pill` | Icon danh mục tròn, Chip lọc nhanh, Stepper `- qty +`, Badge đếm số lượng, nút `<` `>` carousel |

### 4.2. Hệ lưới Spacing (`4px / 8px`)
- **Container ngang**: `px-4` (`16px` mobile) → `sm:px-6` (`24px`) → `lg:px-8` (`32px`), tối đa `1440px`.
- **Khoảng cách giữa các Section (`HomePage`)**: `space-y-6` (`24px` mobile) → `lg:space-y-8` (`32px` desktop).
- **Grid Gap thẻ sản phẩm**: `gap-3` (`12px` mobile) → `lg:gap-4` (`16px` desktop).
- **Padding bên trong `ProductCard`**: `p-3` (`12px`), khoảng cách khối trên/dưới `mt-2.5` (`10px`).
- **Lồng hộp tối đa 2 lớp (`nesting <= 2`)**: Ảnh sản phẩm/bộ sưu tập đặt trực tiếp trong khung bo góc của Card, không bọc thêm lớp khung trắng lồng bên trong.

---

## 5. Quy chuẩn Layout & Component chính

### 5.1. Header 2 tầng (`StoreHeader`) & Thanh điều hướng đáy Mobile (`MobileBottomBar`)
1. **Top Utility Bar** (không sticky, ẩn trên `< sm`): Thông báo ngưỡng Freeship bên trái; link Ưu đãi thành viên, Hỗ trợ 24/7, Hotline và Email bên phải.
2. **Main Header** (sticky, nền đặc `bg-surface`, không kính mờ; `h-14` mobile / `h-[72px]` desktop):
   - Mobile (`< md`): Nút **Quay lại (`←`)** bên trái khi ở trang con (`pathname !== "/"`) + **Thanh tìm kiếm** mở rộng (`flex-1`) + **Giỏ hàng** (badge số lượng) + **Tin nhắn / Hỗ trợ** (`/account/tickets`).
   - Desktop (`md+`): Logo Mart24, Form tìm kiếm thống nhất (Input từ khóa + Select `Tất cả danh mục` + nút `Tìm kiếm`), Tài khoản 2 dòng, Yêu thích (chỉ hiện badge khi `> 0`), Giỏ hàng (icon + badge khi `> 0` + **tổng tiền tạm tính**).
3. **Mobile Bottom Tab Bar (`MobileBottomBar`, `md:hidden`)**:
   - Thanh dính đáy nền trắng đặc (`fixed bottom-0 inset-x-0 h-16 border-t border-border bg-surface`), hỗ trợ `env(safe-area-inset-bottom)`.
   - 5 tab đúng tầm ngón cái: **Trang chủ** (`/`) · **Danh mục** (mở Drawer cây danh mục) · **Ưu đãi** (`/promotions`) · **Yêu thích** (`/account/wishlist` + badge số lượng) · **Tài khoản** (`/account`).
   - Tự ẩn trên `/checkout` và `/auth/*`; `StoreLayout` tự chừa `pb-16 md:pb-0` để không che nội dung cuối trang.

### 5.2. Cấu trúc Trang chủ (`HomePage`) & Các trang con đồng bộ
1. **Equal-Height Hero Block (`HomeHeroBlock`)**: Desktop chia 2 cột `256px + 1fr` cao bằng nhau (`lg:h-[420px]`), không dùng Sub-Nav ngang dư thừa. Trái là danh sách danh mục cha kèm **Flyout danh mục con** khi hover/focus (chỉ hiện mũi tên `>` khi có danh mục con); Phải là Hero Banner Carousel lớn.
2. **Trust Strip (`TrustStrip`)**: 5 cột cam kết dịch vụ đặt ngay dưới Hero.
3. **Category Index (`CategoryIndexSection`)**: Hàng icon danh mục hình tròn (`64px`/`80px`) + nút `Xem thêm`.
4. **Flash Sale (`FlashSaleSection`)**: Chỉ hiển thị khi thực sự có sản phẩm khuyến mãi (không lấy trùng sản phẩm mới). Cột trái là thẻ neo `bg-primary` kèm đồng hồ đếm ngược; cột phải là hàng 5 `ProductCard`.
5. **Collections Promo (`CollectionsSection`)**: Tối đa 3 thẻ ngang giới thiệu bộ sưu tập (xen kẽ `bg-primary-soft` và `bg-surface`).
6. **New Arrivals & Category Shelves**: Lưới `ProductCard` 5 cột (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5`) kèm chip lọc danh mục con.
7. **Trang con (`/catalog`, `/product/*`, `/promotions`)**: Dùng chung `.store-container` (`1440px`), mở đầu bằng `PageBreadcrumb` theo slug/danh mục (hiển thị trên `md+`, ẩn trên mobile để ưu tiên không gian giống app Shopee vì Top Bar đã có nút `←`); `/catalog` chỉ sử dụng **duy nhất 1 cột `FilterSidebar`** bên trái (trên `lg+`), không lặp `CategorySidebar` từ Layout.

### 5.3. Thẻ sản phẩm (`ProductCard`)
- Ảnh tỷ lệ cố định **1:1 (`aspect-square`)**, hiệu ứng `.photo-zoom` (`scale-[1.03]`) khi hover, thẻ nhấc nhẹ `.card-lift` (`-translate-y-0.5`).
- Tiêu đề tối đa 2 dòng (`line-clamp-2 min-h-[36px]`), giá tô màu chính `text-primary font-bold`.
- Nút thêm nhanh góc dưới phải kích thước tối thiểu `40×40px` trên mobile (`h-10 w-10 sm:h-9 sm:w-10`), khi đã có trong giỏ chuyển sang stepper `- qty +` (không chặn bằng popup địa chỉ).

---

## 6. Micro-interactions & Accessibility (A11y)
- **Touch Target (`tap-size`)**: Mọi nút bấm, chip lọc và control điều hướng đảm bảo chiều cao chạm tối thiểu `34px–44px` và khoảng cách giữa các chip tối thiểu `8px` (`gap-2`).
- **Focus Ring (`focus-visible`)**: Toàn bộ link, button, tab và control bàn phím phải có `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`.
- **Reduced Motion**: Tôn trọng `@media (prefers-reduced-motion: reduce)` trong CSS và tắt vòng lặp `setInterval` của đồng hồ Flash Sale trong JS khi người dùng bật chế độ giảm chuyển động.
