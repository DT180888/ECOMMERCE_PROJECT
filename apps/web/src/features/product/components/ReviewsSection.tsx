"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatText, Star } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";
import { queryKeys } from "@/lib/queryKeys";
import { api, useSession } from "@/lib/session";
import type { ProductReviewsResponse } from "@/features/catalog/types";

export function ReviewsSection({
  productId,
  initialData,
}: {
  productId: number;
  initialData: ProductReviewsResponse;
}) {
  const user = useSession((s) => s.user);
  const queryClient = useQueryClient();

  const [rating, setRating] = React.useState(5);
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");

  const reviewsQuery = useQuery({
    queryKey: queryKeys.catalog.productDetail(productId),
    initialData,
    queryFn: async () => {
      const data = await api.get<ProductReviewsResponse>(
        `/api/v1/products/${productId}/reviews?page=1&size=10`,
      );
      return data ?? initialData;
    },
  });

  const createReview = useMutation({
    mutationFn: async () => {
      await api.post(`/api/v1/catalog/products/${productId}/reviews`, {
        rating,
        title: title.trim() || undefined,
        content: content.trim() || undefined,
      });
    },
    onSuccess: () => {
      toast.success("Cảm ơn bạn đã chia sẻ đánh giá");
      setTitle("");
      setContent("");
      setRating(5);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.catalog.productDetail(productId),
      });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể gửi đánh giá");
    },
  });

  const data = reviewsQuery.data;

  return (
    <section className="border-t border-border pt-10">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left 4 Cols: Rating Focal + Composer */}
        <div className="space-y-6 lg:col-span-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-fg">
                Nhận xét thực tế
              </h2>
              <p className="mt-1 text-xs text-fg-subtle">
                <strong className="tabular-nums text-fg">
                  {data.totalReviews}
                </strong>{" "}
                lượt đánh giá đã xác thực
              </p>
            </div>

            <div className="text-right">
              <p className="tabular-nums font-display text-4xl font-extrabold leading-none text-fg">
                {data.averageRating.toFixed(1)}
              </p>
              <div className="mt-1.5 flex items-center justify-end gap-0.5 text-warning">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={15}
                    weight={
                      idx < Math.round(data.averageRating) ? "fill" : "regular"
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-subtle p-5">
            {user ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createReview.mutate();
                }}
                className="space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-fg">
                    Gửi nhận xét của bạn
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} sao`}
                        className="p-0.5 text-warning"
                      >
                        <Star
                          size={18}
                          weight={star <= rating ? "fill" : "regular"}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tóm tắt ngắn (không bắt buộc)"
                />
                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Độ tươi sản phẩm, quy cách đóng gói, thời gian giao..."
                  className="w-full rounded-md border border-border-strong/75 bg-surface p-3 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={createReview.isPending}
                >
                  {createReview.isPending ? "Đang gửi..." : "Đăng đánh giá"}
                </Button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs leading-relaxed text-fg-muted">
                  Đăng nhập để đánh giá chất lượng lô hàng đã mua.
                </p>
                <Button asChild size="sm" variant="outline">
                  <Link href="/auth/login">Đăng nhập</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right 7 Cols: Open Review Ledger */}
        <div className="lg:col-span-7">
          {data.items.length === 0 ? (
            <div className="rounded-2xl bg-surface-subtle/60 px-6 py-12 text-center text-sm text-fg-subtle">
              Sản phẩm này chưa có nhận xét nào. Hãy là người đầu tiên chia sẻ!
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {data.items.map((review) => (
                <li
                  key={review.reviewId}
                  className="space-y-2 py-5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold text-fg">
                        {review.reviewerName}
                      </span>
                      <span className="flex items-center gap-0.5 text-warning">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} size={13} weight="fill" />
                        ))}
                      </span>
                    </div>
                    <span className="tabular-nums text-xs text-fg-subtle">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  {review.title && (
                    <p className="text-sm font-semibold text-fg">
                      {review.title}
                    </p>
                  )}
                  {review.content && (
                    <p className="text-sm leading-relaxed text-fg-muted">
                      {review.content}
                    </p>
                  )}

                  {review.replyMessage && (
                    <div className="mt-2.5 flex items-start gap-2.5 rounded-xl bg-surface-subtle px-3.5 py-2.5 text-xs text-fg-muted">
                      <ChatText
                        size={15}
                        weight="fill"
                        className="mt-0.5 shrink-0 text-primary"
                      />
                      <div>
                        <span className="font-bold text-fg">
                          {review.repliedByName || "CSKH SạpMới"}:{" "}
                        </span>
                        <span>{review.replyMessage}</span>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
