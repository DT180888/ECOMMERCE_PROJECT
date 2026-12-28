import Link from "next/link";
import { Leaf } from "@phosphor-icons/react/dist/ssr";

export function StoreFooter() {
  return (
    <footer className="mt-8 bg-shell text-shell-muted">
      <div className="store-container py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-3.5 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-shell-fg"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-fg">
                <Leaf size={17} weight="fill" />
              </span>
              <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Sạp<span className="text-accent">Mới</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-shell-muted">
              Cửa hàng thực phẩm tươi &amp; nhu yếu phẩm đô thị. Xuất kho minh
              bạch theo lô hạn dùng FEFO, giao nội thành 30–60 phút, đối soát
              thanh toán SePay VietQR tự động 24/7.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-shell-fg">Kệ hàng</h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/catalog"
                    className="transition-colors hover:text-accent"
                  >
                    Tất cả sản phẩm
                  </Link>
                </li>
                <li>
                  <Link
                    href="/catalog?hasPromotion=true"
                    className="transition-colors hover:text-accent"
                  >
                    Kệ hàng đang giảm giá
                  </Link>
                </li>
                <li>
                  <Link
                    href="/promotions"
                    className="transition-colors hover:text-accent"
                  >
                    Trạm Voucher &amp; Giờ vàng
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cart"
                    className="transition-colors hover:text-accent"
                  >
                    Giỏ hàng hiện tại
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-shell-fg">
                Thành viên &amp; Hậu mãi
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/account/orders"
                    className="transition-colors hover:text-accent"
                  >
                    Tra cứu đơn hàng
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/loyalty"
                    className="transition-colors hover:text-accent"
                  >
                    Hạng &amp; Điểm thưởng Loyalty
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/vouchers"
                    className="transition-colors hover:text-accent"
                  >
                    Ví Voucher cá nhân
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/tickets"
                    className="transition-colors hover:text-accent"
                  >
                    Hỗ trợ &amp; Đổi trả RMA
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 space-y-2.5 sm:col-span-1">
              <h3 className="text-xs font-bold text-shell-fg">
                Tiêu chuẩn vận hành
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                <li>Khung giờ giao nhanh: 06:30 – 22:30</li>
                <li>Kiểm soát tồn kho theo lô FEFO</li>
                <li>Thanh toán: VietQR SePay, COD, VNPay</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs">
          <span>© 2026 SạpMới Fresh Provisioner.</span>
          <span className="font-mono text-[11px] text-shell-muted">
            FEFO · SEPAY VIETQR · CRM LOYALTY
          </span>
        </div>
      </div>
    </footer>
  );
}
