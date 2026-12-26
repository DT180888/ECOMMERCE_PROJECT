import {
  ArrowsClockwise,
  CreditCard,
  Headset,
  SealCheck,
  Truck,
} from "@phosphor-icons/react";

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: "Miễn phí vận chuyển",
    mobileTitle: "Miễn phí vận chuyển từ 500k",
    subtitle: "Đơn từ 500k",
  },
  {
    icon: ArrowsClockwise,
    title: "Đổi trả dễ dàng",
    mobileTitle: "Đổi trả dễ dàng",
    subtitle: "Hỗ trợ trực tuyến",
  },
  {
    icon: CreditCard,
    title: "Thanh toán an toàn",
    mobileTitle: "Thanh toán an toàn",
    subtitle: "VietQR & COD",
  },
  {
    icon: SealCheck,
    title: "Sản phẩm chính hãng",
    mobileTitle: "Sản phẩm chính hãng",
    subtitle: "Cam kết 100%",
  },
  {
    icon: Headset,
    title: "Hỗ trợ 24/7",
    mobileTitle: "Hỗ trợ 24/7",
    subtitle: "1900 1234",
  },
] as const;

export function TrustStrip() {
  return (
    <section
      aria-label="Cam kết dịch vụ"
      className="bg-surface py-2 sm:rounded-lg sm:px-6 sm:py-3 sm:shadow-card lg:py-4"
    >
      {/* Mobile & Tablet (< lg): Slim auto-scrolling ribbon without subtitles */}
      <div className="overflow-hidden lg:hidden">
        <div className="animate-marquee flex w-max items-center">
          {[0, 1].map((copyIndex) => (
            <div
              key={copyIndex}
              aria-hidden={copyIndex === 1 ? "true" : undefined}
              className="flex shrink-0 items-center gap-5 pr-5"
            >
              {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`${copyIndex}-${item.title}`}
                    className="flex shrink-0 items-center gap-1.5"
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      weight="bold"
                      aria-hidden="true"
                    />
                    <span className="whitespace-nowrap text-xs font-medium text-foreground">
                      {item.mobileTitle}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Desktop (>= lg): Full 5-column trust strip with subtitles */}
      <div className="hidden lg:grid lg:grid-cols-5 lg:gap-2">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-center justify-center gap-3"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-primary">
                <Icon className="h-5 w-5" weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-snug">
                <p className="truncate text-[13px] font-bold text-foreground">
                  {item.title}
                </p>
                <p className="truncate text-[11px] text-foreground-muted">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
