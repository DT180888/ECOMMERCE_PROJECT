"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Basket,
  Check,
  Minus,
  Plus,
  Trash,
  Truck,
} from "@phosphor-icons/react";
import { useCart } from "@/features/cart";
import { useSession } from "@/lib/session";
import { formatVND } from "@/lib/format";
import { buildImgSrc } from "@/lib/media";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PageBreadcrumb } from "@/components/layout/PageBreadcrumb";

export function CartWorkspace() {
  const router = useRouter();
  const { user } = useSession();
  const {
    items,
    summary,
    freeship,
    isLoading,
    isMutating,
    setQty,
    removeItem,
    toggleSelect,
    toggleSelectAll,
  } = useCart();

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const allSelected =
    items.length > 0 && items.every((item) => item.isSelected);

  const handleCheckout = () => {
    if (summary.selectedItemsCount === 0) return;
    if (!user) {
      router.push("/auth/login?redirect=/checkout");
      return;
    }
    router.push("/checkout");
  };

  if (!mounted || isLoading) {
    return (
      <div className="store-container py-6">
        <Skeleton className="h-8 w-52" />
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="store-container py-8">
        <PageBreadcrumb items={[{ label: "Giỏ hàng" }]} />
        <EmptyState
          className="mt-5"
          icon={<Basket size={26} weight="bold" />}
          title="Giỏ hàng hiện chưa có món nào"
          description="Chọn thực phẩm tươi, đồ uống lạnh và nhu yếu phẩm trên kệ để giao nhanh trong 30–60 phút."
          action={
            <Button asChild>
              <Link href="/catalog">Dạo kệ hàng SạpMới</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="store-container py-5 md:py-7">
      <div className="hidden md:block">
        <PageBreadcrumb items={[{ label: "Giỏ hàng" }]} />
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-fg md:text-3xl">
          Giỏ hàng{" "}
          <span className="tabular-nums font-sans text-base font-medium text-fg-subtle">
            ({summary.totalItems} món)
          </span>
        </h1>
        <Link
          href="/catalog"
          className="text-xs font-semibold text-primary hover:underline sm:text-sm"
        >
          Chọn thêm món khác
        </Link>
      </div>

      <div className="mt-7 grid gap-10 lg:grid-cols-[1fr_370px] lg:items-start">
        {/* Left: Freeship Meter + Open Hairline Ledger (Zero Outer Card Box) */}
        <div className="min-w-0 space-y-6">
          {/* Signature Freeship Meter */}
          <div className="rounded-2xl bg-surface-subtle p-4 sm:px-5">
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2.5 font-medium text-fg">
                <Truck
                  size={19}
                  weight="fill"
                  className={freeship.unlocked ? "text-fresh" : "text-primary"}
                />
                {freeship.unlocked ? (
                  <span className="font-semibold text-fresh">
                    Đơn hàng đã mở khóa đặc quyền Freeship 0₫
                  </span>
                ) : (
                  <span>
                    Thêm{" "}
                    <strong className="tabular-nums font-bold text-primary">
                      {formatVND(freeship.remainingMinor)}
                    </strong>{" "}
                    để được Freeship (từ {formatVND(freeship.thresholdMinor)})
                  </span>
                )}
              </div>
              <span className="tabular-nums font-mono text-xs font-bold text-fg-muted">
                {Math.round(freeship.progressPercent)}%
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  freeship.unlocked ? "bg-fresh" : "bg-primary"
                }`}
                style={{ width: `${Math.min(100, freeship.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* Open Ledger Header */}
          <div>
            <div className="flex items-center justify-between border-b border-border pb-3 text-xs font-semibold text-fg-subtle">
              <button
                type="button"
                onClick={() => toggleSelectAll(!allSelected)}
                disabled={isMutating}
                className="inline-flex items-center gap-2.5 text-sm font-semibold text-fg"
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-md border transition-colors ${
                    allSelected
                      ? "border-primary bg-primary text-white"
                      : "border-border-strong bg-surface"
                  }`}
                >
                  {allSelected && <Check size={13} weight="bold" />}
                </span>
                Chọn tất cả ({items.length})
              </button>
              <span className="hidden sm:inline">Tạm tính dòng</span>
            </div>

            <ul className="divide-y divide-border">
              {items.map((item) => {
                const lineTotal = item.unitPrice * item.quantity;
                const productHref = `/product/${item.productSlug}-${item.productId}`;
                return (
                  <li
                    key={item.skuId}
                    className="flex gap-3.5 py-5 sm:items-center sm:gap-4"
                  >
                    <button
                      type="button"
                      aria-label={`Chọn ${item.productName}`}
                      onClick={() => toggleSelect(item.skuId, !item.isSelected)}
                      disabled={isMutating}
                      className="mt-1 shrink-0 sm:mt-0"
                    >
                      <span
                        className={`grid h-5 w-5 place-items-center rounded-md border transition-colors ${
                          item.isSelected
                            ? "border-primary bg-primary text-white"
                            : "border-border-strong bg-surface"
                        }`}
                      >
                        {item.isSelected && <Check size={13} weight="bold" />}
                      </span>
                    </button>

                    <Link
                      href={productHref}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-subtle"
                    >
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={buildImgSrc(item.imageUrl)}
                          alt={item.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-fg-subtle">
                          <Basket size={22} />
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <Link
                          href={productHref}
                          className="line-clamp-2 text-sm font-semibold text-fg transition-colors hover:text-primary"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-xs text-fg-subtle">
                          Quy cách: {item.skuLabel}
                        </p>
                        <p className="tabular-nums mt-1 text-sm font-bold text-fg sm:hidden">
                          {formatVND(item.unitPrice)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="inline-flex h-9 items-center rounded-full bg-surface-subtle px-1">
                          <button
                            type="button"
                            aria-label="Giảm số lượng"
                            disabled={isMutating || item.quantity <= 1}
                            onClick={() => setQty(item.skuId, item.quantity - 1)}
                            className="grid h-7 w-7 place-items-center rounded-full text-fg hover:bg-surface disabled:opacity-40"
                          >
                            <Minus size={13} weight="bold" />
                          </button>
                          <span className="tabular-nums w-8 text-center text-xs font-bold text-fg">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Tăng số lượng"
                            disabled={
                              isMutating || item.quantity >= item.availableStock
                            }
                            onClick={() => setQty(item.skuId, item.quantity + 1)}
                            className="grid h-7 w-7 place-items-center rounded-full text-fg hover:bg-surface disabled:opacity-40"
                          >
                            <Plus size={13} weight="bold" />
                          </button>
                        </div>

                        <div className="hidden w-28 text-right sm:block">
                          <p className="tabular-nums text-sm font-bold text-fg">
                            {formatVND(lineTotal)}
                          </p>
                          {item.quantity > 1 && (
                            <p className="tabular-nums text-[11px] text-fg-subtle">
                              {formatVND(item.unitPrice)} / món
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          aria-label={`Xóa ${item.productName}`}
                          disabled={isMutating}
                          onClick={() => removeItem(item.skuId)}
                          className="grid h-8 w-8 place-items-center rounded-full text-fg-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Right: Architectural Receipt Ledger (Desktop) */}
        <aside className="hidden overflow-hidden rounded-2xl bg-surface lg:sticky lg:top-24 lg:block">
          <div className="bg-shell px-6 py-4 text-shell-fg">
            <h2 className="font-display text-base font-bold tracking-[-0.01em]">
              Phiếu tạm tính
            </h2>
          </div>

          <div className="p-6">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-fg-muted">
                <dt>Món đã chọn</dt>
                <dd className="tabular-nums font-semibold text-fg">
                  {summary.selectedItemsCount}
                </dd>
              </div>
              <div className="flex items-center justify-between text-fg-muted">
                <dt>Tiền hàng tạm tính</dt>
                <dd className="tabular-nums font-semibold text-fg">
                  {formatVND(summary.selectedSubtotalMinor)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-fg-muted">
                <dt>Vận chuyển dự kiến</dt>
                <dd className="text-xs font-medium text-fg-subtle">
                  {freeship.unlocked ? (
                    <span className="font-semibold text-fresh">Miễn phí 0₫</span>
                  ) : (
                    "Tính theo địa chỉ nhận"
                  )}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-dashed border-border-strong pt-4">
                <dt className="font-bold text-fg">Tổng tạm tính</dt>
                <dd className="tabular-nums font-display text-2xl font-extrabold text-primary">
                  {formatVND(summary.selectedSubtotalMinor)}
                </dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="mt-6 w-full"
              disabled={summary.selectedItemsCount === 0 || isMutating}
              onClick={handleCheckout}
            >
              {user ? "Sang bàn thanh toán" : "Đăng nhập để thanh toán"}
              <ArrowRight size={16} weight="bold" />
            </Button>
            {!user && (
              <p className="mt-3 text-center text-xs leading-relaxed text-fg-subtle">
                Giỏ hàng hiện tại sẽ tự động gộp vào tài khoản ngay sau khi đăng
                nhập.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Checkout Dock */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-dock lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-fg-muted">
              Đã chọn{" "}
              <span className="tabular-nums font-bold text-fg">
                {summary.selectedItemsCount}
              </span>{" "}
              món
            </p>
            <p className="tabular-nums font-display text-lg font-extrabold text-primary">
              {formatVND(summary.selectedSubtotalMinor)}
            </p>
          </div>
          <Button
            size="md"
            disabled={summary.selectedItemsCount === 0 || isMutating}
            onClick={handleCheckout}
          >
            Thanh toán ({summary.selectedItemsCount})
            <ArrowRight size={15} weight="bold" />
          </Button>
        </div>
      </div>
    </div>
  );
}
