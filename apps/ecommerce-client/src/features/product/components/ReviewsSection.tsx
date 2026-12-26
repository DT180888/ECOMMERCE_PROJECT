import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChatText, Star } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useAuthStore } from "@/features/auth/store";
import { useCreateReview, useProductReviews } from "../hooks";

export interface ReviewsSectionProps {
  productId: number;
}

const PAGE_SIZE = 6;

function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const iconCls = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            iconCls,
            star <= rating ? "text-promo" : "text-border-strong"
          )}
          weight={star <= rating ? "fill" : "regular"}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function ReviewsSection({ productId }: ReviewsSectionProps) {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  const [page, setPage] = useState(1);
  const [ratingFilter, setRatingFilter] = useState<number | undefined>(
    undefined
  );

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const reviewsQuery = useProductReviews(productId, {
    page,
    size: PAGE_SIZE,
    rating: ratingFilter,
  });

  const createMutation = useCreateReview(productId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await createMutation.mutateAsync({
      rating,
      title: title.trim() || undefined,
      content: content.trim() || undefined,
    });
    setTitle("");
    setContent("");
    setRating(5);
    setShowForm(false);
  };

  const data = reviewsQuery.data;

  return (
    <section
      id="reviews"
      className="mobile-bleed-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Đánh giá từ khách hàng
          </h2>
          {data && (
            <div className="mt-2 flex items-center gap-3">
              <span className="price-text text-2xl font-bold text-foreground">
                {data.averageRating.toFixed(1)}
              </span>
              <StarRow rating={Math.round(data.averageRating)} size="md" />
              <span className="price-text text-sm text-foreground-muted">
                ({data.totalReviews} đánh giá)
              </span>
            </div>
          )}
        </div>

        <div>
          {user ? (
            <Button
              variant={showForm ? "outline" : "primary"}
              size="sm"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? "Đóng biểu mẫu" : "Viết đánh giá"}
            </Button>
          ) : (
            <Button asChild variant="outline" size="sm">
              <Link
                to={`/auth/login?redirect=${encodeURIComponent(location.pathname)}`}
              >
                Đăng nhập để đánh giá
              </Link>
            </Button>
          )}
        </div>
      </div>

      {showForm && user && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-md border border-border bg-surface-subtle p-4"
        >
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Mức độ hài lòng
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`Chọn ${value} sao`}
                  onClick={() => setRating(value)}
                  className="rounded-sm p-1 transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Star
                    className={cn(
                      "h-6 w-6",
                      value <= rating ? "text-promo" : "text-border-strong"
                    )}
                    weight={value <= rating ? "fill" : "regular"}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-title"
              className="text-sm font-medium text-foreground"
            >
              Tiêu đề (tùy chọn)
            </label>
            <Input
              id="review-title"
              maxLength={200}
              placeholder="Ví dụ: Sản phẩm chất lượng, đóng gói cẩn thận"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-content"
              className="text-sm font-medium text-foreground"
            >
              Nhận xét chi tiết
            </label>
            <textarea
              id="review-content"
              rows={3}
              placeholder="Chia sẻ trải nghiệm của bạn về chất lượng sản phẩm và dịch vụ giao hàng..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowForm(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "Đang gửi..." : "Gửi đánh giá"}
            </Button>
          </div>
        </form>
      )}

      {/* Rating Filter Pills */}
      {data && data.totalReviews > 0 && (
        <div className="no-scrollbar -mx-4 mt-5 flex flex-nowrap gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <button
            type="button"
            onClick={() => {
              setRatingFilter(undefined);
              setPage(1);
            }}
            className={cn(
              "price-text inline-flex min-h-[36px] shrink-0 items-center rounded-pill border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              ratingFilter === undefined
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
            )}
          >
            Tất cả ({data.totalReviews})
          </button>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = data.ratingCounts[String(star)] ?? 0;
            const active = ratingFilter === star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setRatingFilter(active ? undefined : star);
                  setPage(1);
                }}
                className={cn(
                  "price-text inline-flex min-h-[36px] shrink-0 items-center rounded-pill border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
                )}
              >
                {star} sao ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Reviews List */}
      <div className="mt-5 space-y-4">
        {reviewsQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </div>
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            icon={<ChatText className="h-5 w-5" />}
            title="Chưa có đánh giá nào"
            description={
              ratingFilter
                ? `Không có đánh giá ${ratingFilter} sao cho sản phẩm này.`
                : "Hãy là người đầu tiên chia sẻ cảm nhận sau khi nhận hàng."
            }
          />
        ) : (
          <>
            <div className="divide-y divide-border border-t border-border">
              {data.items.map((review) => (
                <article key={review.reviewId} className="space-y-2.5 py-4 first:pt-4 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-foreground">
                        {review.reviewerName}
                      </span>
                      <StarRow rating={review.rating} />
                    </div>
                    <time className="price-text text-xs text-foreground-subtle">
                      {formatDate(review.createdAt)}
                    </time>
                  </div>

                  {review.title && (
                    <h4 className="text-sm font-medium text-foreground">
                      {review.title}
                    </h4>
                  )}

                  {review.content && (
                    <p className="text-sm leading-relaxed text-foreground-muted">
                      {review.content}
                    </p>
                  )}

                  {review.replyMessage && (
                    <div className="mt-3 rounded-md border border-border bg-surface-subtle p-3.5 text-sm">
                      <p className="text-xs font-semibold text-foreground">
                        Phản hồi từ {review.repliedByName || "Mart24"}
                        {review.repliedAt && (
                          <span className="price-text ml-2 font-normal text-foreground-subtle">
                            • {formatDate(review.repliedAt)}
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-foreground-muted">
                        {review.replyMessage}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>

            <Pagination
              page={data.page}
              pageSize={data.size}
              total={data.totalFiltered}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </section>
  );
}
