import { Link } from "react-router-dom";
import { Compass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="store-container py-10 sm:py-14 lg:py-20">
      <div className="mobile-bleed-surface mx-auto flex max-w-none flex-col items-center justify-center px-4 py-12 text-center sm:max-w-lg sm:px-6 sm:py-14">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <span className="price-text rounded-sm border border-primary/30 bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary">
          Lỗi 404
        </span>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Không tìm thấy trang
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-foreground-muted">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi trên hệ thống Mart24.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link to="/">Quay về trang chủ</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/catalog">Khám phá sản phẩm</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
