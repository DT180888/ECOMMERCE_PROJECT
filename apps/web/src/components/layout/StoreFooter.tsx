import Link from "next/link";
import { Storefront } from "@phosphor-icons/react/dist/ssr";

export function StoreFooter() {
  return (
    <footer className="border-t border-border bg-surface py-10 text-sm text-fg-muted">
      <div className="store-container grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-2 text-base font-bold text-fg">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-white">
              <Storefront size={16} weight="bold" />
            </span>
            <span>
              Konbini<span className="text-primary">Transit</span>
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-fg-subtle">
            Siêu thị tiện lợi đô thị — Giao hỏa tốc 30–60 phút, kiểm soát hạn dùng FEFO và thanh toán SePay VietQR tức thì.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-fg">Mua sắm nhanh</h3>
          <ul className="space-y-1.5 text-xs">
            <li><Link href="/catalog" className="hover:text-primary">Tất cả sản phẩm</Link></li>
            <li><Link href="/promotions" className="hover:text-primary">Ưu đãi &amp; Giờ vàng</Link></li>
            <li><Link href="/cart" className="hover:text-primary">Giỏ hàng của tôi</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-fg">Tài khoản &amp; Hậu mãi</h3>
          <ul className="space-y-1.5 text-xs">
            <li><Link href="/account/orders" className="hover:text-primary">Tra cứu đơn hàng</Link></li>
            <li><Link href="/account/loyalty" className="hover:text-primary">Điểm &amp; Hạng thành viên</Link></li>
            <li><Link href="/account/tickets" className="hover:text-primary">Hỗ trợ &amp; Đổi trả RMA</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-fg">Cam kết vận hành</h3>
          <p className="text-xs text-fg-subtle">
            Xuất kho theo lô hạn sử dụng gần nhất (FEFO), hóa đơn điện tử &amp; hoàn điểm minh bạch.
          </p>
        </div>
      </div>
    </footer>
  );
}
