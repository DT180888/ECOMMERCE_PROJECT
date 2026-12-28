"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Copy, Ticket } from "@phosphor-icons/react";
import { api, useSession } from "@/lib/session";
import { queryKeys } from "@/lib/queryKeys";
import { formatDate, formatVND } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import type { CustomerVoucherDto } from "@/features/account/types";

export default function VouchersPage() {
  const { user } = useSession();

  const vouchersQuery = useQuery({
    queryKey: queryKeys.account.vouchers,
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await api.get<
        | CustomerVoucherDto[]
        | { items?: CustomerVoucherDto[]; data?: CustomerVoucherDto[] }
      >("/api/v1/me/vouchers");
      const raw = res;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.items)) return raw.items;
      if (Array.isArray(raw?.data)) return raw.data;
      return [] as CustomerVoucherDto[];
    },
  });

  const vouchers = vouchersQuery.data ?? [];

  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    toast.success(`Đã sao chép mã ${code}`);
  };

  return (
    <div className="rounded-2xl bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Ticket size={18} weight="bold" className="text-primary" />
          <h1 className="font-display text-xl font-extrabold tracking-[-0.02em] text-fg">Kho Voucher của tôi</h1>
        </div>
        <Button asChild size="sm" variant="soft">
          <Link href="/promotions">Săn thêm ưu đãi</Link>
        </Button>
      </div>

      {vouchersQuery.isLoading ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : vouchers.length === 0 ? (
        <EmptyState
          className="mt-4 border-0"
          icon={<Ticket size={22} />}
          title="Chưa có voucher nào"
          description="Các mã ưu đãi dành riêng cho bạn sẽ hiển thị tại đây."
          action={
            <Button asChild size="sm">
              <Link href="/promotions">Xem khuyến mãi</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-border">
          {vouchers.map((v) => (
            <li
              key={v.id ?? v.code}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-primary">
                    {v.code}
                  </span>
                  {v.isUsed ? (
                    <Badge tone="neutral">Đã dùng</Badge>
                  ) : (
                    <Badge tone="fresh">Khả dụng</Badge>
                  )}
                </div>
                <p className="mt-1 text-sm font-semibold text-fg">
                  {v.title ?? v.name ?? `Mã giảm ${v.code}`}
                </p>
                <p className="mt-0.5 text-xs text-fg-muted">
                  {v.minOrderMinor != null
                    ? `Đơn tối thiểu ${formatVND(v.minOrderMinor)}`
                    : "Áp dụng cho mọi đơn hàng"}
                  {v.expiresAt ? ` · HSD: ${formatDate(v.expiresAt)}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyCode(v.code)}
                >
                  <Copy size={14} />
                  Sao chép
                </Button>
                <Button asChild size="sm">
                  <Link href="/cart">Dùng ngay</Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
