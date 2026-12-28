"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Clock } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatVND } from "@/lib/format";
import { useSession } from "@/lib/session";
import type { PromotionDto } from "./types";

function formatPromoValue(promotion: PromotionDto): string {
  switch (promotion.type) {
    case 0:
      return `-${promotion.value}%`;
    case 1:
      return `-${formatVND(promotion.value)}`;
    case 2:
      return `Mua ${promotion.buyQuantity ?? 1}+${promotion.getQuantity ?? 1}`;
    case 3:
      return "COMBO";
    default:
      return formatVND(promotion.value);
  }
}

export function PromotionCard({
  promotion,
  isCollected,
  isCollecting,
  onCollect,
}: {
  promotion: PromotionDto;
  isCollected: boolean;
  isCollecting: boolean;
  onCollect: (promotionId: number) => void;
}) {
  const router = useRouter();
  const user = useSession((s) => s.user);

  const isPercent = promotion.type === 0;
  const isExhausted =
    promotion.maxRedemptions !== null &&
    promotion.redemptionsCount >= promotion.maxRedemptions;

  const remaining =
    promotion.maxRedemptions !== null
      ? Math.max(0, promotion.maxRedemptions - promotion.redemptionsCount)
      : null;

  const handleCollectClick = () => {
    if (!user) {
      router.push("/auth/login?redirect=/promotions");
      return;
    }
    onCollect(promotion.promotionId);
  };

  return (
    <article className="relative grid grid-cols-[120px_1fr] overflow-hidden rounded-2xl bg-surface">
      {/* Left Perforated Ticket Stub */}
      <div className="relative flex flex-col items-center justify-center gap-1.5 border-r border-dashed border-border-strong bg-primary-soft px-3 py-5 text-center">
        <span className="pointer-events-none absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full bg-bg" />
        <span className="pointer-events-none absolute -bottom-2.5 -right-2.5 h-5 w-5 rounded-full bg-bg" />

        <span className="tabular-nums font-display text-xl font-extrabold tracking-tight text-primary">
          {formatPromoValue(promotion)}
        </span>
        {promotion.code && (
          <span className="rounded bg-surface px-1.5 py-0.5 font-mono text-[11px] font-bold text-fg">
            {promotion.code}
          </span>
        )}
      </div>

      {/* Right Ledger & Action */}
      <div className="flex flex-col justify-between gap-4 p-4 sm:p-5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold leading-snug text-fg">
              {promotion.name}
            </h3>
            {isCollected ? (
              <Badge tone="fresh">Đã lưu</Badge>
            ) : isExhausted ? (
              <Badge tone="neutral">Hết lượt</Badge>
            ) : null}
          </div>

          {promotion.dailyStartTime && promotion.dailyEndTime && (
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-promo">
              <Clock size={13} weight="bold" />
              <span className="tabular-nums">
                Khung giờ vàng: {promotion.dailyStartTime.slice(0, 5)} –{" "}
                {promotion.dailyEndTime.slice(0, 5)}
              </span>
            </p>
          )}

          <div className="space-y-0.5 text-xs text-fg-muted">
            {promotion.minOrderAmount !== null &&
              promotion.minOrderAmount > 0 && (
                <p>
                  Đơn tối thiểu:{" "}
                  <strong className="tabular-nums text-fg">
                    {formatVND(promotion.minOrderAmount)}
                  </strong>
                </p>
              )}
            {isPercent &&
              promotion.maxDiscountAmount !== null &&
              promotion.maxDiscountAmount > 0 && (
                <p>
                  Giảm tối đa:{" "}
                  <strong className="tabular-nums text-fg">
                    {formatVND(promotion.maxDiscountAmount)}
                  </strong>
                </p>
              )}
            <p className="tabular-nums text-fg-subtle">
              HSD: {formatDate(promotion.startsAt)} –{" "}
              {formatDate(promotion.endsAt)}
              {remaining !== null ? ` · Còn ${remaining} mã` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isCollected ? (
            <Button variant="soft" size="sm" disabled className="flex-1">
              <Check size={14} weight="bold" />
              Đã lưu vào ví
            </Button>
          ) : promotion.code ? (
            <Button
              size="sm"
              disabled={isExhausted || isCollecting}
              onClick={handleCollectClick}
              className="flex-1"
            >
              {isCollecting
                ? "Đang lưu..."
                : isExhausted
                  ? "Đã hết lượt"
                  : "Lưu mã ngay"}
            </Button>
          ) : (
            <Button asChild size="sm" className="flex-1">
              <Link href={`/catalog?promotionId=${promotion.promotionId}`}>
                Xem kệ áp dụng
              </Link>
            </Button>
          )}

          <Button asChild variant="ghost" size="sm" className="px-2.5">
            <Link
              href={`/catalog?promotionId=${promotion.promotionId}`}
              aria-label="Xem sản phẩm áp dụng"
            >
              <ArrowRight size={16} weight="bold" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
