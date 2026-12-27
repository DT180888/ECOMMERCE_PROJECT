import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <div className="store-container py-8">
      <section className="rounded-lg bg-primary p-7 text-white sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone="fresh" className="bg-white/15 text-white">
            <Clock size={13} weight="bold" />
            Giao hỏa tốc 30–60p
          </Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-blue-100">
            <ShieldCheck size={15} weight="fill" />
            Xuất kho FEFO tươi mới
          </span>
        </div>

        <div className="mt-6 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Bữa trưa tươi mới &amp; Đồ uống lạnh, đặt xong trong 30 giây.
          </h1>
          <p className="mt-3 text-sm text-blue-100 sm:text-base">
            Nền tảng Next.js Storefront (Chặng 2.1 Foundation đã sẵn sàng). Chặng 2.2 sẽ nối SSR Bento Quick-Order Stage, Catalog, Chi tiết SKU &amp; Khuyến mãi.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg" className="bg-white text-primary hover:bg-slate-100">
            <Link href="/auth/login">
              Đăng nhập tài khoản
              <ArrowRight size={16} weight="bold" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/30 bg-transparent text-white hover:bg-white/10"
          >
            <Link href="/auth/register">Tạo tài khoản mới</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
