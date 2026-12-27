---
name: Konbini Transit Express
description: Quick-Commerce & Urban Convenience Retail design system (Next.js App Router, Daylight-committed Cobalt & Fresh Teal palette, Be Vietnam Pro + JetBrains Mono).
colors:
  bg: "#F7F8FA"
  surface: "#FFFFFF"
  surface-subtle: "#EEF1F5"
  surface-hover: "#E4E8F0"
  primary: "#0052CC"
  primary-hover: "#003E99"
  primary-soft: "#E8F0FE"
  on-primary: "#FFFFFF"
  fresh: "#0F766E"
  fresh-soft: "#CCFBF1"
  promo: "#E11D48"
  promo-soft: "#FFE4E6"
  warning: "#B45309"
  warning-soft: "#FEF3C7"
  danger: "#DC2626"
  danger-soft: "#FEE2E2"
  fg: "#0B1324"
  fg-muted: "#3B465C"
  fg-subtle: "#626F86"
  border: "#DCE2EC"
  border-strong: "#B4C2D6"
typography:
  sans: "Be Vietnam Pro"
  mono: "JetBrains Mono"
---

# Konbini Transit Express — Design System (`apps/web`)

1. **Thế giới thị giác:** Cửa hàng tiện lợi đô thị ban ngày (*Quick-Commerce*), ưu tiên tốc độ chọn món trong 30 giây, minh bạch hạn dùng **FEFO** và thanh toán **SePay VietQR** 1 chạm.
2. **Hai chế độ bề mặt (`impeccable`):**
   - `Persuade` (`/`, `/catalog`, `/product/[slugId]`, `/promotions`): Bento Quick-Order Stage, 1-tap `QuickStepper`, Floating Smart Cart Dock.
   - `Operate` (`/cart`, `/checkout`, `/payment-result`, `/account/*`, `/auth/*`): Tối giản ma sát, tập trung thao tác và trạng thái rõ ràng.
3. **Kỷ luật `craft-floor`:**
   - Cấm eyebrow/kicker trên heading, cấm chữ gradient, cấm kính mờ trang trí, cấm border 1 cạnh, cấm dùng emoji thay icon (dùng đồng nhất `@phosphor-icons/react`).
   - Chọn elevation 1 lần (`1px` border hoặc soft shadow cho floating dock/popover).
   - Đồng bộ `::selection`, `caret-color`, `focus-visible` ring, custom scrollbar và `tabular-nums` cho toàn bộ giá tiền & mã số.
