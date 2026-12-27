import Link from "next/link";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md rounded-lg border border-border bg-surface p-8 text-center">
          <p className="font-mono text-3xl font-bold text-primary">404</p>
          <h1 className="mt-2 text-xl font-bold text-fg">Không tìm thấy trang</h1>
          <p className="mt-2 text-sm text-fg-muted">
            Đường dẫn bạn truy cập không tồn tại hoặc sản phẩm đã ngừng kinh doanh.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild>
              <Link href="/">Về trang chủ</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/catalog">Xem danh mục</Link>
            </Button>
          </div>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
