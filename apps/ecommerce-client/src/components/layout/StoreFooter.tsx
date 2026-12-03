import { Link } from "react-router-dom";

const SHOP_LINKS = [
  { label: "Tất cả sản phẩm", to: "/catalog" },
  { label: "Thiết kế mới về", to: "/catalog?sort=newest" },
  { label: "Ưu đãi & Voucher", to: "/promotions" },
  { label: "Giỏ hàng", to: "/cart" },
] as const;

const ACCOUNT_LINKS = [
  { label: "Tổng quan tài khoản", to: "/account" },
  { label: "Theo dõi đơn hàng", to: "/account/orders" },
  { label: "Ví Voucher", to: "/account/vouchers" },
  { label: "Hạng & Điểm thưởng", to: "/account/loyalty" },
] as const;

const SUPPORT_LINKS = [
  { label: "Hỗ trợ & Đổi trả (RMA)", to: "/account/tickets" },
  { label: "Danh sách yêu thích", to: "/account/wishlist" },
  { label: "Sổ địa chỉ giao hàng", to: "/account/profile" },
] as const;

export function StoreFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface">
      <div className="store-container py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-3">
            <Link
              to="/"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Minimalism
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-foreground-muted">
              Trang phục thiết yếu với phom dáng chuẩn mực, chất liệu bền bỉ và
              trải nghiệm mua sắm minh bạch.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Mua sắm</h2>
              <ul className="mt-3.5 space-y-2.5">
                {SHOP_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-sm text-foreground-muted transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Khách hàng
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {ACCOUNT_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-sm text-foreground-muted transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-foreground">Dịch vụ</h2>
              <ul className="mt-3.5 space-y-2.5">
                {SUPPORT_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-sm text-foreground-muted transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-foreground-subtle sm:flex-row sm:items-center">
          <p>© {year} Minimalism Vietnam. Bảo lưu mọi quyền.</p>
          <p>Miễn phí vận chuyển cho đơn hàng từ 500.000₫</p>
        </div>
      </div>
    </footer>
  );
}
