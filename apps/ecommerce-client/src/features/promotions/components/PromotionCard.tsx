import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Ticket } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatVND } from "@/lib/format";
import { useAuthStore } from "@/features/auth/store";
import { useCollectPromotion } from "../hooks";
import type { PromotionDto } from "../types";

export interface PromotionCardProps {
  promotion: PromotionDto;
  isCollected?: boolean;
}

export function PromotionCard({
  promotion,
  isCollected = false,
}: PromotionCardProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const collectMutation = useCollectPromotion();

  const isPercent = promotion.type === 0;
  const discountDisplay = isPercent
    ? `Giảm ${promotion.value}%`
    : `Giảm ${formatVND(promotion.value)}`;

  const isExhausted =
    promotion.maxRedemptions !== null &&
    promotion.redemptionsCount >= promotion.maxRedemptions;

  const remaining =
    promotion.maxRedemptions !== null
      ? Math.max(0, promotion.maxRedemptions - promotion.redemptionsCount)
      : null;

  const handleCollect = () => {
    if (!user) {
      navigate("/auth/login?redirect=/promotions");
      return;
    }
    collectMutation.mutate(promotion.promotionId);
  };

  return (
    <article className="mobile-bleed-surface flex flex-col justify-between p-4 transition-colors hover:border-border-strong sm:p-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
              <Ticket className="h-4 w-4" weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <p className="price-text text-lg font-bold tracking-tight text-primary">
                {discountDisplay}
              </p>
              {promotion.code && (
                <p className="text-xs font-medium text-foreground-subtle">
                  Mã:{" "}
                  <span className="price-text font-semibold text-foreground">
                    {promotion.code}
                  </span>
                </p>
              )}
            </div>
          </div>

          {isCollected ? (
            <Badge variant="success">Đã lưu</Badge>
          ) : isExhausted ? (
            <Badge variant="neutral">Hết lượt</Badge>
          ) : null}
        </div>

        <h3 className="text-sm font-semibold text-foreground">
          {promotion.name}
        </h3>

        <dl className="space-y-1 text-xs text-foreground-muted">
          {promotion.minOrderAmount !== null && promotion.minOrderAmount > 0 && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-foreground-subtle">Đơn tối thiểu</dt>
              <dd className="price-text font-medium text-foreground">
                {formatVND(promotion.minOrderAmount)}
              </dd>
            </div>
          )}
          {isPercent &&
            promotion.maxDiscountAmount !== null &&
            promotion.maxDiscountAmount > 0 && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-foreground-subtle">Giảm tối đa</dt>
                <dd className="price-text font-medium text-foreground">
                  {formatVND(promotion.maxDiscountAmount)}
                </dd>
              </div>
            )}
          <div className="flex items-center justify-between gap-2">
            <dt className="text-foreground-subtle">Hiệu lực</dt>
            <dd className="price-text">
              {formatDate(promotion.startsAt)} – {formatDate(promotion.endsAt)}
            </dd>
          </div>
          {remaining !== null && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-foreground-subtle">Số lượng còn</dt>
              <dd className="price-text font-medium text-foreground">
                {remaining} lượt
              </dd>
            </div>
          )}
        </dl>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        {isCollected ? (
          <Button variant="outline" size="sm" disabled className="flex-1">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Đã lưu vào ví
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={isExhausted || collectMutation.isPending}
            onClick={handleCollect}
            className="flex-1"
          >
            {isExhausted
              ? "Đã hết lượt"
              : collectMutation.isPending
                ? "Đang lưu..."
                : "Lưu mã ngay"}
          </Button>
        )}

        <Button asChild variant="ghost" size="sm">
          <Link to={`/catalog?promotionId=${promotion.promotionId}`}>
            Xem sản phẩm
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
