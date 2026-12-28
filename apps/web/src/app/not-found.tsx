import Link from "next/link";
import { DesktopStoreHeader } from "@/components/layout/DesktopStoreHeader";
import { MobileDiscoveryHeader } from "@/components/layout/MobileDiscoveryHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <DesktopStoreHeader />
      <MobileDiscoveryHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-md text-center">
          <p className="tabular-nums font-mono text-5xl font-bold tracking-tight text-primary">
            404
          </p>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-fg sm:text-3xl">
            Kệ hàng này hiện không tồn tại
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">
            Đường dẫn đã thay đổi hoặc sản phẩm đã ngừng phục vụ trong đợt nhập
            kho hiện tại.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Button asChild>
              <Link href="/">Về trang chủ SạpMới</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/catalog">Xem kệ hàng</Link>
            </Button>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
