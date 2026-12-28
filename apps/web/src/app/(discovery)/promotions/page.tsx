import Link from "next/link";
import { Ticket } from "@phosphor-icons/react/dist/ssr";
import { serverFetch } from "@/lib/server-api";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";
import { Button } from "@/components/ui/button";
import { PromotionsGrid } from "@/features/promotions/PromotionsGrid";
import type { PromotionDto } from "@/features/promotions/types";

export const revalidate = 30;

export default async function PromotionsPage() {
  const rawPromotions = await serverFetch<
    PromotionDto[] | { items?: PromotionDto[] }
  >("/api/v1/promotions/active", {
    revalidate: 30,
  });
  const promotions = Array.isArray(rawPromotions)
    ? rawPromotions
    : Array.isArray(rawPromotions?.items)
      ? rawPromotions.items
      : [];

  return (
    <div className="store-container flex flex-col gap-6 py-5 pb-16 sm:py-7">
      <PageBreadcrumb items={[{ label: "Trạm Voucher & Giờ vàng" }]} />

      {/* Drenched Nori Voucher Banner */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl bg-shell p-6 text-shell-fg sm:flex-row sm:items-end sm:p-9">
        <div className="max-w-xl space-y-2">
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            Trạm Voucher &amp; Deal Giờ vàng
          </h1>
          <p className="text-sm leading-relaxed text-shell-muted">
            Lưu mã trực tiếp vào ví thành viên để tự động gợi ý ở bước thanh
            toán hoặc mua ngay các kệ hàng BOGO đang mở.
          </p>
        </div>

        <Button
          asChild
          variant="accent"
          size="md"
          className="shrink-0 rounded-full px-5 font-bold"
        >
          <Link href="/account/vouchers">
            <Ticket size={17} weight="bold" />
            Mở ví Voucher của tôi
          </Link>
        </Button>
      </section>

      <PromotionsGrid initialPromotions={promotions} />
    </div>
  );
}
