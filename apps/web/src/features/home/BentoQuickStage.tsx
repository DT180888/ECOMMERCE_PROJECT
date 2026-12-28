import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Lightning,
  QrCode,
  Ticket,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import { formatVND } from "@/lib/format";
import { buildImgSrc } from "@/lib/media";
import { buildProductHref } from "@/features/catalog/filter-params";
import { QuickStepper } from "@/features/catalog/components/QuickStepper";
import type { HeroSlideDto, ProductListItemDto } from "@/features/catalog/types";
import type { PromotionDto } from "@/features/promotions/types";

export function BentoQuickStage({
  heroSlide,
  quickProducts,
  featuredPromo,
}: {
  heroSlide: HeroSlideDto | null;
  quickProducts: ProductListItemDto[];
  featuredPromo: PromotionDto | null;
}) {
  const heroBg =
    heroSlide?.assets?.bannerDesktop?.url ||
    heroSlide?.assets?.fullscreenDesktop?.url;

  return (
    <section className="overflow-hidden rounded-2xl bg-shell text-shell-fg lg:grid lg:grid-cols-12">
      {/* Left 7 Cols: Editorial Dispatch Poster */}
      <div className="relative flex flex-col justify-between gap-8 p-6 sm:p-10 lg:col-span-7 lg:p-12">
        {heroBg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={buildImgSrc(heroBg)}
            alt={heroSlide?.titleText || "SạpMới Thực phẩm tươi FEFO"}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
          />
        )}

        <div className="relative z-10 max-w-xl space-y-4">
          <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-shell-fg sm:text-[42px]">
            {heroSlide?.titleText ||
              "Thực phẩm tươi chuẩn lô FEFO, giao tận bàn trong 30 phút."}
          </h1>
          <p className="max-w-[54ch] text-sm leading-relaxed text-shell-muted sm:text-base">
            {heroSlide?.priceText ||
              "Mỗi đơn hàng đều tự động xuất từ lô nhập tươi nhất còn hạn dài, đóng gói lạnh tiêu chuẩn và đối soát thanh toán SePay VietQR tức thì."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              asChild
              variant="accent"
              size="lg"
              className="rounded-full px-6 font-bold"
            >
              <Link href={heroSlide?.actionUrl || "/catalog"}>
                Đi chợ ngay
                <ArrowRight size={16} weight="bold" />
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              size="lg"
              className="rounded-full bg-shell-elevated px-5 text-shell-fg hover:bg-white/15 hover:text-white"
            >
              <Link href="/promotions">
                <Ticket size={17} weight="bold" className="text-accent" />
                {featuredPromo
                  ? `Ưu đãi: ${featuredPromo.name}`
                  : "Trạm Voucher hôm nay"}
              </Link>
            </Button>
          </div>
        </div>

        {/* Bottom Concrete Operational Proofs */}
        <div className="relative z-10 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs text-shell-muted">
          <div className="flex items-center gap-2">
            <Lightning size={15} weight="fill" className="shrink-0 text-accent" />
            <span>Giao nội thành 30–60p</span>
          </div>
          <div className="flex items-center gap-2">
            <Leaf size={15} weight="fill" className="shrink-0 text-accent" />
            <span>Xuất kho chuẩn FEFO</span>
          </div>
          <div className="flex items-center gap-2">
            <QrCode size={15} weight="bold" className="shrink-0 text-accent" />
            <span>SePay VietQR 24/7</span>
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Live 1-Tap Pantry Counter */}
      <div className="flex flex-col justify-between border-t border-white/10 bg-shell-elevated p-6 sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
        <div className="flex items-baseline justify-between gap-3 pb-4">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-shell-fg">
            Quầy chọn nhanh 30 giây
          </h2>
          <Link
            href="/catalog"
            className="text-xs font-semibold text-accent hover:underline"
          >
            Toàn bộ kệ hàng
          </Link>
        </div>

        {quickProducts.length === 0 ? (
          <p className="py-10 text-center text-sm text-shell-muted">
            Đang xếp kệ hàng tươi trong ngày...
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {quickProducts.slice(0, 4).map((item) => {
              const href = buildProductHref(item.slug, item.productId);
              return (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3.5 py-3 first:pt-1 last:pb-0"
                >
                  <Link
                    href={href}
                    className="group flex min-w-0 flex-1 items-center gap-3.5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={buildImgSrc(item.thumbnailUrl)}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-xl bg-shell object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-shell-fg transition-colors group-hover:text-accent">
                        {item.name}
                      </p>
                      <p className="tabular-nums mt-0.5 text-xs font-bold text-accent">
                        {formatVND(item.minPriceMinor)}
                      </p>
                    </div>
                  </Link>

                  <QuickStepper
                    productId={item.productId}
                    productSlug={item.slug}
                    productName={item.name}
                    href={href}
                    skuCount={item.skuCount}
                    defaultSkuId={item.defaultSkuId}
                    defaultSkuCode={item.defaultSkuCode}
                    defaultSkuAvailable={item.defaultSkuAvailable ?? 0}
                    unitPriceMinor={item.minPriceMinor}
                    thumbnailUrl={item.thumbnailUrl}
                    tone="dark"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
