import { Leaf, Lightning, QrCode } from "@phosphor-icons/react/dist/ssr";
import { MinimalHeader } from "@/components/layout/MinimalHeader";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <MinimalHeader
        stepTitle="Thành viên SạpMới"
        backHref="/"
        backLabel="Quay lại cửa hàng"
      />

      <main className="grid flex-1 lg:grid-cols-12">
        {/* Left Drenched Nori Architectural Wall */}
        <aside className="hidden flex-col justify-between border-t border-white/10 bg-shell p-10 text-shell-fg lg:col-span-5 lg:flex xl:p-14">
          <div className="space-y-4">
            <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] xl:text-4xl">
              Đi chợ tươi mỗi ngày, đồng bộ giỏ hàng &amp; đặc quyền Loyalty.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-shell-muted">
              Đăng nhập để tự động gộp giỏ hàng hiện tại, áp dụng ví Voucher cá
              nhân và tích lũy điểm thưởng trên từng đơn giao nhanh.
            </p>
          </div>

          <ul className="space-y-3.5 border-t border-white/10 pt-6 text-sm text-shell-muted">
            <li className="flex items-center gap-3">
              <Lightning size={17} weight="fill" className="shrink-0 text-accent" />
              <span>Giao nội thành 30–60 phút hoặc nhận tại quầy 0₫</span>
            </li>
            <li className="flex items-center gap-3">
              <Leaf size={17} weight="fill" className="shrink-0 text-accent" />
              <span>Xuất kho tự động theo lô hạn sử dụng mới nhất (FEFO)</span>
            </li>
            <li className="flex items-center gap-3">
              <QrCode size={17} weight="bold" className="shrink-0 text-accent" />
              <span>Thanh toán SePay VietQR đối soát tự động 24/7</span>
            </li>
          </ul>
        </aside>

        {/* Right Open Mineral Form Canvas */}
        <section className="flex items-center justify-center px-4 py-12 sm:px-8 lg:col-span-7">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </main>
    </div>
  );
}
