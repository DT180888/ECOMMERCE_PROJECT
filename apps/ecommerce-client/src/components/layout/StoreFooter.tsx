import { Link } from "react-router-dom";
import { ShoppingBagOpen } from "@phosphor-icons/react";

const FOOTER_COLUMNS = [
  {
    title: "Mua sắm",
    links: [
      { label: "Tất cả sản phẩm", to: "/catalog" },
      { label: "Hàng mới về", to: "/catalog?sortBy=created_desc" },
      { label: "Khuyến mãi & Ưu đãi", to: "/promotions" },
      { label: "Giỏ hàng của tôi", to: "/cart" },
    ],
  },
  {
    title: "Tài khoản",
    links: [
      { label: "Tài khoản của tôi", to: "/account" },
      { label: "Theo dõi đơn hàng", to: "/account/orders" },
      { label: "Ví Voucher", to: "/account/vouchers" },
      { label: "Hạng & Điểm thưởng", to: "/account/loyalty" },
    ],
  },
  {
    title: "Hỗ trợ khách hàng",
    links: [
      { label: "Yêu cầu hỗ trợ & Đổi trả", to: "/account/tickets" },
      { label: "Sản phẩm yêu thích", to: "/account/wishlist" },
      { label: "Sổ địa chỉ giao hàng", to: "/account/profile" },
    ],
  },
  {
    title: "Tiện ích & Thanh toán",
    links: [
      { label: "Miễn phí vận chuyển ≥ 500k", to: "/catalog" },
      { label: "Thanh toán VietQR tự động", to: "/cart" },
      { label: "Tích & Tiêu điểm Loyalty", to: "/account/loyalty" },
    ],
  },
] as const;

export function StoreFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="store-chrome-container py-10 lg:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ShoppingBagOpen className="h-4 w-4" weight="bold" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight text-foreground">
                Mart<span className="text-promo">24</span>
              </span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-foreground-muted">
              Cửa hàng tiện lợi &amp; bán lẻ đa ngành hàng trực tuyến — đồ uống,
              thực phẩm, chăm sóc cá nhân và nhu yếu phẩm mỗi ngày.
            </p>
            <p className="text-xs text-foreground-subtle">
              Miễn phí vận chuyển đơn từ 500.000₫ · Thanh toán VietQR &amp; COD
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:col-span-8 lg:gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {col.title}
                </h2>
                <ul className="mt-3 space-y-2">
                  {col.links.map((item) => (
                    <li key={`${col.title}-${item.label}`}>
                      <Link
                        to={item.to}
                        className="text-xs text-foreground-muted transition-colors hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-border-subtle pt-5 text-xs text-foreground-subtle sm:flex-row">
          <p>© {year} Mart24 Retail Storefront. Bảo lưu mọi quyền.</p>
          <p>Hỗ trợ đổi trả trực tuyến · Tích điểm thành viên</p>
        </div>
      </div>
    </footer>
  );
}
